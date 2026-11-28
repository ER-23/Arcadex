import express from "express";

import verificarToken from "../middleware/verificarToken.js";
import {
    crearOrden,
    procesarWebhook
} from "../controllers/pagoController.js";

const router = express.Router();

router.post("/crear-order", verificarToken, crearOrden);

// Mercado Pago utiliza esta ruta para notificar cambios
router.post("/webhook", procesarWebhook);

export default router;
