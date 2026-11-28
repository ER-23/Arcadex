import { jest, describe, test, expect, afterEach } from "@jest/globals";
import request from "supertest";

import app from "../../src/app.js";
import Producto from "../../src/models/Producto.js";
import Usuario from "../../src/models/Usuario.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

afterEach(() => {
    jest.restoreAllMocks();
});

function crearToken() {
    return jwt.sign(
        { id: "usuario123" },
        process.env.JWT_SECRET
    );
}

function simularAdministrador() {
    jest.spyOn(Usuario, "findById").mockResolvedValue({
        _id: "usuario123",
        nombre: "Administrador",
        rol: "admin"
    });
}

describe("Rutas de productos", () => {
    test("GET /api/productos debe devolver los productos con paginación predeterminada", async () => {

        const productosSimulados = [
            {
                _id: "123",
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            },
            {
                _id: "456",
                nombre: "PlayStation 5",
                precio: 9999,
                cantidad: 5,
                tipo: "consola"
            }
        ];

        const consulta = {
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockResolvedValue(productosSimulados)
        };

        jest.spyOn(Producto, "find").mockReturnValue(consulta);
        jest.spyOn(Producto, "countDocuments").mockResolvedValue(2);

        const respuesta = await request(app)
            .get("/api/productos");

        expect(respuesta.status).toBe(200);

        expect(consulta.skip).toHaveBeenCalledWith(0);
        expect(consulta.limit).toHaveBeenCalledWith(9);

        expect(respuesta.body).toEqual({
            productos: productosSimulados,
            paginaActual: 1,
            totalPaginas: 1,
            totalProductos: 2
        });
    });

    test("GET /api/productos debe devolver los productos de la página solicitada", async () => {

        const productosSimulados = [
            {
                _id: "789",
                nombre: "Mario Kart 8 Deluxe",
                precio: 1000,
                cantidad: 15,
                tipo: "juegos"
            }
        ];

        const consulta = {
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockResolvedValue(productosSimulados)
        };

        jest.spyOn(Producto, "find").mockReturnValue(consulta);
        jest.spyOn(Producto, "countDocuments").mockResolvedValue(20);

        const respuesta = await request(app)
            .get("/api/productos?page=2&limit=5");

        expect(respuesta.status).toBe(200);

        expect(consulta.skip).toHaveBeenCalledWith(5);
        expect(consulta.limit).toHaveBeenCalledWith(5);

        expect(respuesta.body).toEqual({
            productos: productosSimulados,
            paginaActual: 2,
            totalPaginas: 4,
            totalProductos: 20
        });
    });


    test("GET /api/productos/:id debe devolver un producto", async () => {
        const productoSimulado = {
            _id: "123",
            nombre: "Elden Ring",
            precio: 899,
            cantidad: 10,
            tipo: "juegos"
        };

        jest.spyOn(Producto, "findById").mockResolvedValue(productoSimulado);

        const respuesta = await request(app).get("/api/productos/123");

        expect(respuesta.status).toBe(200);

        expect(respuesta.body).toEqual(productoSimulado);
    });

    test("GET /api/productos/:id debe responder si el producto no existe", async () => {

        jest.spyOn(Producto, "findById").mockResolvedValue(null);

        const respuesta = await request(app).get("/api/productos/999");

        expect(respuesta.status).toBe(404);
    });

    test("POST /api/productos debe rechazar peticiones sin token", async () => {
        const respuesta = await request(app)
            .post("/api/productos")
            .send({
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            });
        
        expect(respuesta.status).toBe(401);
        
        expect(respuesta.body).toEqual({
            mensaje: "Acceso no autorizado"
        });
    });

    test("POST /api/productos debe rechazar un token inválido", async () => {

        const respuesta = await request(app)
            .post("/api/productos")
            .set("Authorization", "Bearer token_falso")
            .send({
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            });

        expect(respuesta.status).toBe(401);
        
        expect(respuesta.body).toEqual({
            mensaje: "jwt malformed"
        });
    });

    test("POST /api/productos debe permitir el acceso con un token válido de administrador", async () => {
        const token = crearToken();

        simularAdministrador();

        const productoSimulado = {
            _id: "789",
            nombre: "Elden Ring",
            precio: 899,
            cantidad: 10,
            tipo: "juegos"
        };

        jest.spyOn(Producto, "create").mockResolvedValue(productoSimulado);

        const respuesta = await request(app)
            .post("/api/productos")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            });

        expect(respuesta.status).toBe(201);

        expect(respuesta.body).toEqual(productoSimulado);
    });

    test("POST /api/productos debe rechazar a un usuario normal", async () => {
        const token = crearToken();

        jest.spyOn(Usuario, "findById").mockResolvedValue({
            _id: "usuario123",
            nombre: "Usuario",
            rol: "user"
        });

        const crearProducto = jest.spyOn(Producto, "create");

        const respuesta = await request(app)
            .post("/api/productos")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            });

        expect(respuesta.status).toBe(403);

        expect(respuesta.body).toEqual({
            mensaje: "No tienes permisos para realizar esta operación"
        });

        expect(crearProducto).not.toHaveBeenCalled();
    });

    test("PUT /api/productos/:id debe actualizar un producto", async () => {

        const token = crearToken();

        simularAdministrador();

        const productoActualizado = {
            _id: "123",
            nombre: "Elden Ring Shadow of the Erdtree",
            precio: 1099,
            cantidad: 8,
            tipo: "juegos"
        };

        jest.spyOn(Producto, "findByIdAndUpdate").mockResolvedValue(productoActualizado);

        const respuesta = await request(app)
            .put("/api/productos/123")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Elden Ring Shadow of the Erdtree",
                precio: 1099,
                cantidad: 8,
                tipo: "juegos"
            });

        expect(respuesta.status).toBe(200);

        expect(respuesta.body).toEqual(productoActualizado);

    });

    test("PUT /api/productos/:id debe responder 404 si el producto no existe", async () => {

        const token = crearToken();

        simularAdministrador();

        jest.spyOn(Producto, "findByIdAndUpdate").mockResolvedValue(null);

        const respuesta = await request(app)
            .put("/api/productos/999")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Producto inexistente",
                precio: 500,
                cantidad: 5,
                tipo: "juegos"
            });

        expect(respuesta.status).toBe(404);

        expect(respuesta.body).toEqual({
            mensaje: "Producto no encontrado"
        });
    });

    test("PUT /api/productos/:id debe rechazar a un usuario normal", async () => {

        const token = crearToken();

        jest.spyOn(Usuario, "findById").mockResolvedValue({
            _id: "usuario123",
            nombre: "Usuario",
            rol: "user"
        });

        const actualizarProducto = jest.spyOn(Producto, "findByIdAndUpdate");

        const respuesta = await request(app)
            .put("/api/productos/123")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            });

        expect(respuesta.status).toBe(403);

        expect(respuesta.body.mensaje).toBe(
            "No tienes permisos para realizar esta operación"
        );

        expect(actualizarProducto).not.toHaveBeenCalled();
    });

    test("DELETE /api/productos/:id debe eliminar un producto", async () => {

        const token = crearToken();

        simularAdministrador();

        jest.spyOn(Producto, "findByIdAndDelete").mockResolvedValue({
                _id: "123",
                nombre: "Elden Ring",
                precio: 899,
                cantidad: 10,
                tipo: "juegos"
            });

        const respuesta = await request(app)
            .delete("/api/productos/123")
            .set("Authorization", `Bearer ${token}`);

        expect(respuesta.status).toBe(200);

        expect(respuesta.body).toEqual({
            mensaje: "Producto eliminado correctamente"
        });
    });

    test("DELETE /api/productos/:id debe responder 404 si el producto no existe", async () => {

        const token = crearToken();

        simularAdministrador();

        jest.spyOn(Producto, "findByIdAndDelete").mockResolvedValue(null);

        const respuesta = await request(app)
            .delete("/api/productos/999")
            .set("Authorization", `Bearer ${token}`);

        expect(respuesta.status).toBe(404);

        expect(respuesta.body).toEqual({
            mensaje: "Producto no encontrado"
        });
    });

    test("DELETE /api/productos/:id debe rechazar a un usuario normal", async () => {

        const token = crearToken();

        jest.spyOn(Usuario, "findById").mockResolvedValue({
            _id: "usuario123",
            nombre: "Usuario",
            rol: "user"
        });

        const eliminarProducto = jest.spyOn(Producto, "findByIdAndDelete");

        const respuesta = await request(app)
            .delete("/api/productos/123")
            .set("Authorization", `Bearer ${token}`);

        expect(respuesta.status).toBe(403);

        expect(respuesta.body.mensaje).toBe(
            "No tienes permisos para realizar esta operación"
        );

        expect(eliminarProducto).not.toHaveBeenCalled();
    });
});