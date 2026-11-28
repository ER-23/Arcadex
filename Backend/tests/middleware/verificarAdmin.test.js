import { jest, describe, test, expect, afterEach } from "@jest/globals";
import Usuario from "../../src/models/Usuario.js";
import verificarAdmin from "../../src/middleware/verificarAdmin.js";

afterEach(() => {
    jest.restoreAllMocks();
});

describe("Middleware verificarAdmin", () => {

    test("Debe permitir el acceso a un administrador", async () => {
        const usuarioSimulado = {
            _id: "123",
            nombre: "Admin",
            rol: "admin"
        };

        jest.spyOn(Usuario, "findById").mockResolvedValue(usuarioSimulado);

        const req = {
            usuarioId: "123"
        };

        const res = {};
        const next = jest.fn();

        await verificarAdmin(req, res, next);

        expect(Usuario.findById).toHaveBeenCalledWith("123");
        expect(next).toHaveBeenCalledWith();
    });

    test("Debe rechazar el acceso a un usuario normal", async () => {
        const usuarioSimulado = {
            _id: "456",
            nombre: "Usuario",
            rol: "user"
        };

        jest.spyOn(Usuario, "findById")
            .mockResolvedValue(usuarioSimulado);

        const req = {
            usuarioId: "456"
        };

        const res = {};
        const next = jest.fn();

        await verificarAdmin(req, res, next);

        expect(Usuario.findById).toHaveBeenCalledWith("456");

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: "No tienes permisos para realizar esta operación",
                status: 403
            })
        );
    });

    test("Debe rechazar el acceso cuando el usuario no existe", async () => {
        jest.spyOn(Usuario, "findById").mockResolvedValue(null);

        const req = {
            usuarioId: "789"
        };

        const res = {};
        const next = jest.fn();

        await verificarAdmin(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: "Usuario no encontrado",
                status: 401
            })
        );
    });

    test("Debe manejar errores al consultar el usuario", async () => {
        const errorDB = new Error("Error de conexión con MongoDB");

        jest.spyOn(Usuario, "findById").mockRejectedValue(errorDB);

        const req = {
            usuarioId: "123"
        };

        const res = {};
        const next = jest.fn();

        await verificarAdmin(req, res, next);

        expect(next).toHaveBeenCalledWith(errorDB);
    });
});