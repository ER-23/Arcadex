
import express from "express";

import verificarToken from "../middleware/verificarToken.js";
import { crearOrden } from "../controllers/pagoController.js";

const router = express.Router();

router.post("/crear-order", verificarToken, crearOrden);

export default router;
