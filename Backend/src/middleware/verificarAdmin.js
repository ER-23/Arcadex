import Usuario from "../models/Usuario.js";

const verificarAdmin = async (req, res, next) => {
    try {
        const usuario = await Usuario.findById(req.usuarioId);

        if (!usuario) {
            const error = new Error("Usuario no encontrado");
            error.status = 401;
            throw error;
        }

        if (usuario.rol !== "admin") {
            const error = new Error(
                "No tienes permisos para realizar esta operación"
            );
            error.status = 403;
            throw error;
        }

        next();

    } catch (error) {
        next(error);
    }
};

export default verificarAdmin;