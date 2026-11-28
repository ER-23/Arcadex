import { useState } from "react";
import "./ProductoCard.css";

function ProductoCard({ id, nombre, precio, cantidad, tipo, esAdmin, onEditar, onEliminar, onAgregar }) {

    const [mensaje, setMensaje] = useState("");

    function manejarAgregar() {
        const resultado = onAgregar({
            id, nombre, precio, cantidad, tipo
        });

        setMensaje(resultado.mensaje);
    }

    return (
        <article className="tarjeta">
            <div className="producto-datos">
                <h3>{nombre}</h3>
                <p>Precio: ${precio}</p>
                <p>Existencias: {cantidad}</p>
                <p>Categoría: {tipo}</p>
            </div>

            {esAdmin && (
                <div className="botones-opuestos admin">
                    <button className="boton-negativo" onClick={() => onEliminar(id)}>Eliminar</button>
                    <button className="boton-primario" onClick={onEditar}>Editar</button>
                </div>
            )}

            <button 
                className="boton-primario todo-ancho" 
                onClick={manejarAgregar} 
                disabled={cantidad <= 0}
            >
                {cantidad > 0 ? "Agregar al carrito" : "Agotado"}
            </button>

            {mensaje && <p role="status" className="mensaje">{mensaje}</p>}
        </article>
    );
}

export default ProductoCard