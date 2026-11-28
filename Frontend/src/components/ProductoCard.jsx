import "./ProductoCard.css";

function ProductoCard({ id, nombre, precio, cantidad, tipo, esAdmin, onEditar, onEliminar }) {

    return (
        <article className="tarjeta">
            <div className="producto-datos">
                <h3>{nombre}</h3>
                <p>Precio: ${precio}</p>
                <p>Existencias: {cantidad}</p>
                <p>Categoría: {tipo}</p>
            </div>

            {esAdmin && (
                <div className="botones-opuestos">
                    <button className="boton-negativo" onClick={() => onEliminar(id)}>Eliminar</button>
                    <button className="boton-primario" onClick={onEditar}>Editar</button>
                </div>
            )}
            
        </article>
    )
}

export default ProductoCard