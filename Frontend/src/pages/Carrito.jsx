
import { Link } from "react-router-dom";
import { useCarrito } from "../context/useCarrito";
import { useState } from "react";
import { crearOrden } from "../services/pagoService";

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
    
    async function manejarPago() {
        try {
            setCargando(true);
            setError("");

            // Convertir los productos al formato que espera el backend
            const productos = carrito.map(item => ({
                productoId: item.id,
                cantidad: item.cantidad
            }));

            // Solicitar la creación de la orden
            const resultado = await crearOrden(productos);

            // Verificar que recibimos una URL de checkout
            if (!resultado.checkoutUrl) {
                throw new Error("No se recibió el enlace de pago.");
            }

            // Redirigir a Mercado Pago
            window.location.href = resultado.checkoutUrl;

        } catch (error) {
            setError(error.message);
            setCargando(false);
        }
    }

    return (
        <main className="contenedor-carrito">
            <header>
                <h1>Mi carrito</h1>
                <p>Revisa los productos que deseas comprar.</p>
            </header>

            {carrito.length === 0 ? (
                <section>
                    <h2>Tu carrito está vacío</h2>
                    <p>¡Explora nuestro catálogo y encuentra algo que te guste!</p>

                    <Link to="/productos" className="boton-primario">
                        Ver productos
                    </Link>
                </section>
            ) : (
                <>
                    <section className="lista-carrito">
                        {carrito.map(item => (
                            <article key={item.id} className="tarjeta">
                                <h3>{item.nombre}</h3>

                                <p>Precio unitario: ${item.precio.toFixed(2)}</p>

                                <p>
                                    Subtotal: $
                                    {(item.precio * item.cantidad).toFixed(2)}
                                </p>

                                <label>
                                    Cantidad:

                                    <input
                                        type="number"
                                        min="1"
                                        max={item.stock}
                                        value={item.cantidad}
                                        onChange={e => {
                                            const cantidad = Number(e.target.value);

                                            if (cantidad >= 1) {
                                                actualizarCantidad(item.id, cantidad);
                                            }
                                        }}
                                    />
                                </label>

                                <button
                                    className="boton-negativo"
                                    disabled={cargando}
                                    onClick={() => eliminarProducto(item.id)}
                                >
                                    Eliminar
                                </button>
                            </article>
                        ))}
                    </section>

                    <section className="resumen-carrito">
                        <h2>Resumen de compra</h2>

                        <p>
                            Total: <strong>${total.toFixed(2)} MXN</strong>
                        </p>

                        {error && (
                            <p role="alert">{error}</p>
                        )}

                        <button
                            className="boton-negativo"
                            disabled={cargando}
                            onClick={vaciarCarrito}
                        >
                            Vaciar carrito
                        </button>

                        <button
                            className="boton-primario"
                            disabled={cargando || carrito.length === 0}
                            onClick={manejarPago}
                        >
                            {cargando ? "Preparando pago..." : "Continuar al pago"}
                        </button>
                    </section>
                </>
            )}
        </main>
    );
}

export default Carrito;
