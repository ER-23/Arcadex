import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    return (
        <nav className="navbar">
            <Link to="/" className="logo">ARCADEX</Link>
            
            <div className="nav-enlaces">
                <Link to="/">Inicio</Link>
                <Link to="/productos">Productos</Link>
                <Link to="/login">Usuario</Link>
                <Link to="/cerrar-sesion">Cerrar sesión</Link>
            </div>
        </nav>
    )
}

export default Navbar