import API_URL from "./api.js";
import { obtenerToken } from "./authService.js";

const PAGO_URL = `${API_URL}/api/pagos`;

export async function crearOrden(productos) {
    const respuesta = await fetch(`${PAGO_URL}/crear-order`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${obtenerToken()}`
        },
        body: JSON.stringify({ productos })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo crear la orden.");
    }

    return datos;
}