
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
