
import { useState, useEffect } from "react";
import ProductoCard from "../components/ProductoCard";
import {
    obtenerProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from "../services/productoService";
import FormularioProducto from "../components/FormularioProducto";
import { obtenerUsuario } from "../services/authService";
import { useCarrito } from "../context/useCarrito";

import "./Productos.css";

function Productos() {
    const { agregarProducto } = useCarrito();
    const usuario = obtenerUsuario();

    const esAdmin = usuario?.rol === "admin";

    const limite = 9;

    const [popupAbierto, setPopupAbierto] = useState(false);
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [editandoProducto, setEditandoProducto] = useState(null);

    // Estados de paginación
    const [paginaActual, setPaginaActual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalProductos, setTotalProductos] = useState(0);
    const [actualizarLista, setActualizarLista] = useState(0);

    // Cargar productos según la página seleccionada
    useEffect(() => {
        async function cargarProductos() {
            setCargando(true);
            setError("");

            try {
                const datos = await obtenerProductos(paginaActual, limite);

                setProductos(datos.productos);
                setPaginaActual(datos.paginaActual);
                setTotalPaginas(datos.totalPaginas);
                setTotalProductos(datos.totalProductos);

            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }

        cargarProductos();

    }, [paginaActual, actualizarLista]);

    async function manejarGuardar(producto) {
        try {
            if (editandoProducto) {
                await actualizarProducto(
                    editandoProducto._id,
                    producto
                );

                setActualizarLista(prev => prev + 1);

            } else {
                await crearProducto(producto);

                const nuevaPagina = Math.ceil(
                    (totalProductos + 1) / limite
                );

                if (nuevaPagina === paginaActual) {
                    setActualizarLista(prev => prev + 1);
                } else {
                    setPaginaActual(nuevaPagina);
                }
            }

            cerrarPopup();

        } catch (error) {
            console.error("Error al guardar:", error);
            setError(error.message);
        }
    }

    function abrirEdicion(producto) {
        setEditandoProducto(producto);
        setPopupAbierto(true);
    }

    function cerrarPopup() {
        setPopupAbierto(false);
        setEditandoProducto(null);
    }

    async function manejarEliminar(id) {
        if (!window.confirm("¿Estás seguro de eliminar este producto?")) {
            return;
        }

        try {
            await eliminarProducto(id);

            if (productos.length === 1 && paginaActual > 1) {
                setPaginaActual(prev => prev - 1);
            } else {
                setActualizarLista(prev => prev + 1);
            }

        } catch (error) {
            console.log("Error al eliminar:", error);
            setError(error.message);
        }
    }

    return (
        <>
            <header>
                <h1>Productos</h1>

                <article>
                    <p>
                        Desde este espacio puede ver una lista de todos los
                        productos que Ofrecemos. Esperamos que encuentre algo
                        de su agrado.
                    </p>
                </article>

                {esAdmin && (
                    <article>
                        <button
                            className="boton-primario"
                            onClick={() => {
                                setEditandoProducto(null);
                                setPopupAbierto(true);
                            }}
                        >
                            Añadir producto
                        </button>
                    </article>
                )}
            </header>

            <main>
                {popupAbierto && (
                    <FormularioProducto
                        key={editandoProducto?._id ?? "nuevo"}
                        onGuardar={manejarGuardar}
                        onCerrar={cerrarPopup}
                        productoEditar={editandoProducto}
                    />
                )}

                <article id="lista-elementos" className="grid-elementos">
                    {cargando && <p>Cargando productos...</p>}

                    {error && <p>{error}</p>}

                    {!cargando && !error && productos.length === 0 && (
                        <p>No hay productos registrados.</p>
                    )}

                    {!cargando && !error && productos.map((producto) => (
                        <ProductoCard
                            key={producto._id}
                            id={producto._id}
                            nombre={producto.nombre}
                            precio={producto.precio}
                            cantidad={producto.cantidad}
                            tipo={producto.tipo}
                            esAdmin={esAdmin}
                            onEditar={() => abrirEdicion(producto)}
                            onEliminar={manejarEliminar}
                            onAgregar={agregarProducto}
                        />
                    ))}
                </article>

                {/* Controles de paginación */}
                {!cargando && !error && totalPaginas > 1 && (
                    <nav className="paginacion">
                        <button
                            onClick={() => setPaginaActual(prev => prev - 1)}
                            disabled={paginaActual === 1}
                        >
                            Anterior
                        </button>

                        <span>
                            Página {paginaActual} de {totalPaginas}
                        </span>

                        <button
                            onClick={() => setPaginaActual(prev => prev + 1)}
                            disabled={paginaActual === totalPaginas}
                        >
                            Siguiente
                        </button>
                    </nav>
                )}

                {!cargando && !error && (
                    <p className="total-productos">
                        Total de productos: {totalProductos}
                    </p>
                )}
            </main>
        </>
    );
}

export default Productos;
