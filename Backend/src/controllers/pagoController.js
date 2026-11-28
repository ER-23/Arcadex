
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import Usuario from "../models/Usuario.js";
import Producto from "../models/Producto.js";
import Orden from "../models/Orden.js";

import { crearOrdenMercadoPago,
         consultarOrdenMercadoPago,
         verificarFirmaWebhook
 } from "../config/mercadoPago.js";

export const crearOrden = async (req, res, next) => {
    try {

        const { productos } = req.body;

        // Validar los productos recibidos
        if (!Array.isArray(productos) || productos.length === 0) {
            const error = new Error("Debes agregar productos a la compra");
            error.status = 400;
            throw error;
        }

        // Validar identificadores y cantidades
        const cantidades = new Map();

        for (const item of productos) {

            if (
                !item.productoId ||
                !mongoose.isValidObjectId(item.productoId) ||
                !Number.isInteger(item.cantidad) ||
                item.cantidad < 1
            ) {
                const error = new Error("Los productos o cantidades no son válidos");
                error.status = 400;
                throw error;
            }

            const id = item.productoId.toString();

            cantidades.set(
                id,
                (cantidades.get(id) || 0) + item.cantidad
            );
        }

        // Obtener al comprador autenticado
        const usuario = await Usuario.findById(req.usuarioId);

        if (!usuario) {
            const error = new Error("Usuario no encontrado");
            error.status = 404;
            throw error;
        }

        // Consultar los productos reales en MongoDB
        const productosBD = await Producto.find({
            _id: { $in: [...cantidades.keys()] }
        });

        if (productosBD.length !== cantidades.size) {
            const error = new Error("Uno o más productos no existen");
            error.status = 404;
            throw error;
        }

        let total = 0;

        const productosOrden = [];

        const itemsMercadoPago = productosBD.map(producto => {

            const cantidad = cantidades.get(producto._id.toString());

            if (producto.cantidad < cantidad) {
                const error = new Error(
                    `No hay existencias suficientes de ${producto.nombre}`
                );

                error.status = 409;
                throw error;
            }

            total += producto.precio * cantidad;

            productosOrden.push({
                producto: producto._id,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad
            });

            return {
                title: producto.nombre,
                unit_price: producto.precio.toFixed(2),
                quantity: cantidad
            };
        });

        // Generar referencia e identificador de idempotencia
        const referenciaExterna = `arcadex_${randomUUID()}`;
        const idempotencyKey = randomUUID();

        // Crear la orden en Mercado Pago
        const resultado = await crearOrdenMercadoPago(
            {
                type: "online",
                processing_mode: "manual",
                total_amount: total.toFixed(2),
                external_reference: referenciaExterna,
                description: "Compra en Arcadex",
                payer: {
                    email: usuario.correo
                },
                items: itemsMercadoPago,

                config: {
                    online: {
                        success_url: `${process.env.FRONTEND_URL}/pago/exito`,
                        failure_url: `${process.env.FRONTEND_URL}/pago/fallo`,
                        pending_url: `${process.env.FRONTEND_URL}/pago/pendiente`,
                        auto_return: "all"
                    }
                }
            },
            idempotencyKey
        );

        // Guardar la orden en nuestra base de datos
        const nuevaOrden = await Orden.create({
            usuario: usuario._id,
            productos: productosOrden,
            total,
            mercadoPagoOrderId: resultado.id,
            referenciaExterna
        });

        res.status(201).json({
            mensaje: "Orden creada correctamente",
            orden: {
                id: nuevaOrden._id,
                mercadoPagoOrderId: resultado.id,
                total: nuevaOrden.total,
                estado: nuevaOrden.estado
            },
            checkoutUrl: resultado.checkout_url
        });

    } catch (error) {
        next(error);
    }
};

export const procesarWebhook = async (req, res, next) => {
    try {

        // 1. Verificar que la notificación sea auténtica
        if (!verificarFirmaWebhook(req)) {
            return res.status(401).json({
                mensaje: "Firma de webhook no válida"
            });
        }

        // 2. Obtener el ID de la orden notificada
        const orderId = req.query["data.id"];

        if (!orderId) {
            return res.status(400).json({
                mensaje: "No se recibió el ID de la orden"
            });
        }

        // 3. Consultar la orden directamente en Mercado Pago
        const ordenMP = await consultarOrdenMercadoPago(orderId);

        // 4. Buscar nuestra orden en MongoDB
        const ordenLocal = await Orden.findOne({
            mercadoPagoOrderId: orderId
        });

        if (!ordenLocal) {
            const error = new Error(
                "No se encontró la orden correspondiente en Arcadex"
            );
            error.status = 404;
            throw error;
        }

        // 5. Comprobar que los datos coincidan
        const totalMP = Math.round(Number(ordenMP.total_amount) * 100);
        const totalLocal = Math.round(ordenLocal.total * 100);

        if (
            ordenMP.id !== orderId ||
            ordenMP.external_reference !== ordenLocal.referenciaExterna ||
            ordenMP.country_code !== "MEX" ||
            !Number.isFinite(totalMP) ||
            totalMP !== totalLocal
        ) {
            const error = new Error(
                "Los datos de la orden no coinciden"
            );
            error.status = 400;
            throw error;
        }

        // 6. Determinar el estado confirmado por Mercado Pago
        let nuevoEstado = null;

        if (
            ordenMP.status === "processed" &&
            ordenMP.status_detail === "accredited"
        ) {
            nuevoEstado = "pagado";
        } else if (ordenMP.status === "failed") {
            nuevoEstado = "rechazado";
        } else if (ordenMP.status === "canceled") {
            nuevoEstado = "cancelado";
        }

        // Los estados intermedios no requieren cambios
        if (!nuevoEstado) {
            return res.status(200).json({
                mensaje: "Notificación recibida",
                estado: ordenMP.status
            });
        }

        // 7. Actualizar la orden y el inventario
        const session = await mongoose.startSession();

        try {

            await session.withTransaction(async () => {

                const orden = await Orden.findById(
                    ordenLocal._id
                ).session(session);

                if (!orden) {
                    throw new Error("La orden ya no existe");
                }

                // Evitar que una notificación repetida
                // vuelva a modificar una orden ya procesada
                if (orden.estado === "pagado") {
                    return;
                }

                if (
                    nuevoEstado !== "pagado" &&
                    orden.estado !== "pendiente"
                ) {
                    return;
                }

                if (nuevoEstado === "pagado") {

                    // Descontar cada producto de forma segura
                    for (const item of orden.productos) {

                        const resultado = await Producto.updateOne(
                            {
                                _id: item.producto,
                                cantidad: { $gte: item.cantidad }
                            },
                            {
                                $inc: {
                                    cantidad: -item.cantidad
                                }
                            },
                            { session }
                        );

                        if (resultado.modifiedCount !== 1) {
                            throw new Error(
                                `No hay inventario suficiente para ${item.nombre}`
                            );
                        }
                    }

                    orden.inventarioDescontado = true;
                }

                orden.estado = nuevoEstado;

                await orden.save({ session });
            });

        } finally {
            await session.endSession();
        }

        return res.status(200).json({
            mensaje: "Notificación procesada correctamente",
            estado: nuevoEstado
        });

    } catch (error) {
        next(error);
    }
};