import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCarrito } from "../context/useCarrito";
import "./Navbar.css";

function Navbar() {

    const { usuario } = useAuth();
    const { cantidadProductos } = useCarrito();

    return (
        <nav className="navbar">
            <Link to="/" className="logo">ARCADEX</Link>
            
            <div className="nav-enlaces">
                <Link to="/">Inicio</Link>
                <Link to="/productos">Productos</Link>

                <Link to="/carrito">Carrito ({cantidadProductos})</Link>

                {usuario ? (
                    <Link to="/perfil">{usuario.nombre}</Link>
                ) : (
                    <Link to="/login">Usuario</Link>
                )}
                
            </div>
        </nav>
    )
}

export default Navbar