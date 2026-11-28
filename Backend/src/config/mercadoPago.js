
import crypto from "node:crypto";

const MERCADO_PAGO_URL = "https://api.mercadopago.com/v1/orders";

export const crearOrdenMercadoPago = async (datos, idempotencyKey) => {

    const respuesta = await fetch(MERCADO_PAGO_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
            "X-Idempotency-Key": idempotencyKey
        },
        body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        const error = new Error(
            "No fue posible crear la orden en Mercado Pago"
        );

        error.status = 502;
        error.detalles = resultado;

        throw error;
    }

    return resultado;
};

// Consultar una orden directamente en Mercado Pago
export const consultarOrdenMercadoPago = async (orderId) => {

    const respuesta = await fetch(`${MERCADO_PAGO_URL}/${orderId}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`
        }
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        const error = new Error(
            "No fue posible consultar la orden en Mercado Pago"
        );

        error.status = 502;
        error.detalles = resultado;

        throw error;
    }

    return resultado;
};

// Verificar la firma del webhook
export const verificarFirmaWebhook = (req) => {

    const firma = req.headers["x-signature"];
    const requestId = req.headers["x-request-id"];
    const dataId = req.query["data.id"];
    const secreto = process.env.MERCADO_PAGO_WEBHOOK_SECRET;

    if (!firma || !requestId || !dataId || !secreto) {
        return false;
    }

    const partes = Object.fromEntries(
        firma.split(",").map(parte => {
            const [clave, valor] = parte.split("=");
            return [clave.trim(), valor.trim()];
        })
    );

    const timestamp = partes.ts;
    const firmaRecibida = partes.v1;

    if (!timestamp || !firmaRecibida) {
        return false;
    }

    const manifest =
        `id:${dataId.toLowerCase()};request-id:${requestId};ts:${timestamp};`;

    const firmaCalculada = crypto
        .createHmac("sha256", secreto)
        .update(manifest)
        .digest("hex");

    const firmaBuffer = Buffer.from(firmaRecibida, "hex");
    const calculadaBuffer = Buffer.from(firmaCalculada, "hex");

    if (
        firmaBuffer.length !== calculadaBuffer.length ||
        firmaBuffer.length === 0
    ) {
        return false;
    }

    return crypto.timingSafeEqual(firmaBuffer, calculadaBuffer);
};