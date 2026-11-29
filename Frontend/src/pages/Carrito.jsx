
import { Link } from "react-router-dom";
import { useCarrito } from "../context/useCarrito";
import { useState } from "react";
import { crearOrden } from "../services/pagoService";

import "./Carrito.css";

function Carrito() {

    const {
        carrito,
        total,
        actualizarCantidad,
        eliminarProducto,
        vaciarCarrito
    } = useCarrito();

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    const cantidadProductos = carrito.reduce(
        (acumulado, item) => acumulado + item.cantidad,
        0
    );

    async function manejarPago() {
        try {
            setCargando(true);
            setError("");

            const productos = carrito.map(item => ({
                productoId: item.id,
                cantidad: item.cantidad
            }));

            const resultado = await crearOrden(productos);

            if (!resultado.checkoutUrl) {
                throw new Error("No se recibió el enlace de pago.");
            }

            window.location.href = resultado.checkoutUrl;

        } catch (error) {
            const err = error.message === "jwt malformed"
                ? "Inicia sesión para realizar la compra."
                : error.message;

            setError(err);
            setCargando(false);
        }
    }

    return (
        <main className="contenedor-carrito">

            <div className="encabezado-carrito">
                <span className="etiqueta-carrito">ARCADEX STORE</span>
                <h1>Mi carrito</h1>
                <p>Tu próxima aventura está a solo unos pasos.</p>
            </div>

            {carrito.length === 0 ? (

                <div className="carrito-vacio">
                    <div className="icono-carrito-vacio">🎮</div>

                    <h2>¡Tu carrito está vacío!</h2>

                    <p>
                        Parece que todavía no has elegido tu próxima aventura.
                        Explora nuestro catálogo y encuentra algo que te guste.
                    </p>

                    <Link to="/productos" className="boton-primario">
                        Explorar productos
                    </Link>
                </div>

            ) : (

                <div className="contenido-carrito">

                    <section className="lista-carrito">

                        <div className="titulo-lista-carrito">
                            <h2>Productos seleccionados</h2>
                            <span>{cantidadProductos} artículos</span>
                        </div>

                        {carrito.map(item => (

                            <article key={item.id} className="producto-carrito">

                                <div className="producto-carrito-icono">
                                    {item.tipo === "juegos" ? "🎮" :
                                     item.tipo === "consola" ? "🕹️" : "🎧"}
                                </div>

                                <div className="producto-carrito-info">

                                    <h3>{item.nombre}</h3>

                                    <p className="precio-unitario">
                                        ${item.precio.toFixed(2)} MXN por unidad
                                    </p>

                                    <div className="controles-cantidad">

                                        <button
                                            type="button"
                                            disabled={cargando || item.cantidad <= 1}
                                            onClick={() => actualizarCantidad(
                                                item.id,
                                                item.cantidad - 1
                                            )}
                                            aria-label={`Reducir cantidad de ${item.nombre}`}
                                        >
                                            −
                                        </button>

                                        <span>{item.cantidad}</span>

                                        <button
                                            type="button"
                                            disabled={cargando || item.cantidad >= item.stock}
                                            onClick={() => actualizarCantidad(
                                                item.id,
                                                item.cantidad + 1
                                            )}
                                            aria-label={`Aumentar cantidad de ${item.nombre}`}
                                        >
                                            +
                                        </button>

                                    </div>

                                </div>

                                <div className="producto-carrito-final">

                                    <strong>
                                        ${(item.precio * item.cantidad).toFixed(2)}
                                    </strong>

                                    <button
                                        type="button"
                                        className="eliminar-producto"
                                        disabled={cargando}
                                        onClick={() => eliminarProducto(item.id)}
                                    >
                                        <span>Eliminar</span>
                                        <span>✕</span>
                                    </button>

                                </div>

                            </article>

                        ))}

                        <div className="acciones-carrito">
                            <Link to="/productos">
                                ← Seguir explorando
                            </Link>

                            <button
                                type="button"
                                className="vaciar-carrito"
                                disabled={cargando}
                                onClick={vaciarCarrito}
                            >
                                Vaciar carrito
                            </button>
                        </div>

                    </section>

                    <aside className="resumen-carrito">

                        <h2>Resumen de compra</h2>

                        <div className="resumen-detalle">
                            <span>Productos</span>
                            <span>{cantidadProductos}</span>
                        </div>

                        <div className="resumen-detalle">
                            <span>Subtotal</span>
                            <span>${total.toFixed(2)} MXN</span>
                        </div>

                        <div className="resumen-total">
                            <span>Total a pagar</span>
                            <strong>${total.toFixed(2)} MXN</strong>
                        </div>

                        {error && (
                            <p className="error-carrito" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            type="button"
                            className="boton-primario boton-pago"
                            disabled={cargando || carrito.length === 0}
                            onClick={manejarPago}
                        >
                            {cargando
                                ? "Preparando pago..."
                                : "Continuar al pago →"}
                        </button>

                        <div className="seguridad-pago">
                            <span>🔒</span>
                            <p>Pago procesado de forma segura por Mercado Pago.</p>
                        </div>

                    </aside>

                </div>

            )}

        </main>
    );
}

export default Carrito;
