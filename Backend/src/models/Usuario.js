import mongoose from "mongoose";

const usuariosSchema = new mongoose.Schema({
    nombre: {
        type:String,
        required: true
    },
    correo: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }
});

const Usuario = mongoose.model("Usuario", usuariosSchema);

export default Usuario;