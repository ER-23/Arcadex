import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {

    const { usuario } = useAuth();

    return (
        <nav className="navbar">
            <Link to="/" className="logo">ARCADEX</Link>
            
            <div className="nav-enlaces">
                <Link to="/">Inicio</Link>
                <Link to="/productos">Productos</Link>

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