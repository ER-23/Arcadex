import mongoose from "mongoose";

const ordenSchema = new mongoose.Schema({

    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },

    productos: [{
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Producto",
            required: true
        },
        nombre: {
            type: String,
            required: true
        },
        precio: {
            type: Number,
            required: true
        },
        cantidad: {
            type: Number,
            required: true,
            min: 1
        }
    }],

    total: {
        type: Number,
        required: true,
        min: 0
    },

    mercadoPagoOrderId: {
        type: String,
        unique: true,
        sparse: true
    },

    referenciaExterna: {
        type: String,
        required: true,
        unique: true
    },

    estado: {
        type: String,
        enum: ["pendiente", "pagado", "rechazado", "cancelado"],
        default: "pendiente"
    },

    inventarioDescontado: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

const Orden = mongoose.model("Orden", ordenSchema);

export default Orden;
