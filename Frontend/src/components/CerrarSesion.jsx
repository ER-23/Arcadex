import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./CerrarSesion.css";

function CerrarSesion() {

    const navigate = useNavigate();
    const { cerrarSesion } = useAuth();

    const confirmarCierre = () => {
        cerrarSesion();
        navigate("/", { replace: true });
    };

    return (
        <main className="cerrar-sesion">
            <div className="cerrar-sesion-contenido">

                <h2>¿Quieres cerrar sesión?</h2>

                <p>
                    Tu sesión está activa. 
                    ¿Estás seguro de que deseas salir de tu cuenta?
                </p>

                <div className="botones-columna">
                    <button 
                        className="boton-primario"
                        onClick={confirmarCierre}
                    >
                        Cerrar sesión
                    </button>

                    <button
                        className="boton-secundario"
                        onClick={() => navigate("/perfil")}
                    >
                        Cancelar
                    </button>
                </div>
            </div>

        </main>
    );
}

export default CerrarSesion;