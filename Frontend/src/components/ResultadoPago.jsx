
import { useSearchParams, Link } from "react-router-dom";
import "./ResultadoPago.css";

function ResultadoPago() {
    const [searchParams] = useSearchParams();

    const estado = searchParams.get("status");

    let titulo = "Pago pendiente";
    let mensaje = "Tu pago todavía se encuentra en proceso.";
    let icono = "⌛";
    let clase = "pendiente";

    if (estado === "approved") {
        titulo = "¡Pago exitoso!";
        mensaje = "Tu pago fue aprobado. Gracias por comprar en Arcadex.";
        icono = "✓";
        clase = "exitoso";
    } else if (estado === "rejected") {
        titulo = "Pago rechazado";
        mensaje = "No fue posible completar tu pago. Puedes intentarlo nuevamente desde tu carrito.";
        icono = "✕";
        clase = "fallido";
    } else if (estado === "cancelled" || estado === "canceled") {
        titulo = "Pago cancelado";
        mensaje = "Has cancelado el proceso de pago. Puedes regresar a tu carrito cuando quieras.";
        icono = "✕";
        clase = "fallido";
    }

    return (
        <main className="resultado-pago">
            <div className={`resultado-contenido ${clase}`}>
                <div className="resultado-icono">
                    {icono}
                </div>

                <h2>{titulo}</h2>

                <p>{mensaje}</p>

                <div className="botones-columna">
                    <Link to="/productos" className="boton-primario">
                    Seguir comprando
                </Link>

                {clase !== "exitoso" && (
                    <Link to="/carrito" className="boton-secundario">
                        Volver al carrito
                    </Link>
                )}
                </div>
            </div>
        </main>
    );
}

export default ResultadoPago;
