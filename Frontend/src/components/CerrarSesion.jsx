import { useNavigate } from "react-router-dom";
import { cerrarSesion } from "../services/authService.js";
import "./CerrarSesion.css";

function CerrarSesion() {
    const navigate = useNavigate();

    const confirmarCierre = () => {
        cerrarSesion();
        navigate("/login");
    };

    const cancelarCierre = () => {
        navigate("/productos");
    };

    return (
        <main className="cerrar-sesion">
            <div className="cerrar-sesion-contenido">
                <div className="cerrar-sesion-icono">
                    <span>↪</span>
                </div>

                <h1>¿Quieres cerrar sesión?</h1>

                <p>
                    Tu sesión actual está activa. 
                    Si decides salir, tendrás que iniciar 
                    sesión nuevamente para acceder a tu cuenta.
                </p>

                <div className="cerrar-sesion-botones">
                    <button 
                        className="btn-cerrar"
                        onClick={confirmarCierre}
                    >

                        Cerrar sesión
                    </button>

                    <button
                        className="btn-cancelar"
                        onClick={cancelarCierre}
                    >

                        Cancelar
                    </button>
                </div>
            </div>

        </main>
    );
}

export default CerrarSesion;