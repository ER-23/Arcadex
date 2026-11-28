
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import Usuario from "../models/Usuario.js";
import Producto from "../models/Producto.js";
import Orden from "../models/Orden.js";

import { crearOrdenMercadoPago } from "../config/mercadopPago.js";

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
                items: itemsMercadoPago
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
