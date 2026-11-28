import express from "express";
import verificarToken from "../middleware/verificarToken.js";
import verificarAdmin from "../middleware/verificarAdmin.js";

import {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from "../controllers/productoController.js";

const router = express.Router();

router.get("/", obtenerProductos);

router.get("/:id", obtenerProducto);

router.post(
    "/", 
    verificarToken, 
    verificarAdmin, 
    crearProducto
);

router.put(
    "/:id", 
    verificarToken, 
    verificarAdmin, 
    actualizarProducto
);

router.delete(
    "/:id", 
    verificarToken, 
    verificarAdmin, 
    eliminarProducto
);

export default router;