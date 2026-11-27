import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Perfil.css";

function Perfil() {
    const { usuario } = useAuth();

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    return (
        <main className="perfil">
            <div className="perfil-contenido">

                <div className="perfil-avatar">
                    <span>👤</span>
                </div>

                <h1>¡Hola, {usuario.nombre}!</h1>

                <p className="perfil-descripcion">
                    Bienvenido a tu cuenta de Arcadex.
                </p>

                <section className="perfil-informacion">
                    <h2>Informacion de usuario</h2>

                    <dl className="perfil-lista">
                        <div className="perfil-dato">
                            <dt>Nombre</dt>
                            <dd>{usuario.nombre}</dd>
                        </div>

                        <div className="perfil-dato">
                            <dt>Correo electrónico</dt>
                            <dd>{usuario.correo}</dd>
                        </div>
                    </dl>
                </section>

                <section className="perfil-sesion">
                    <h2>Administrar sesión</h2>

                    <p>
                        ¿Terminaste de utilizar Arcadex?
                    </p>

                    <Link to="/cerrar-sesion" className="perfil-cerrar boton-primario">Cerrar sesion</Link>
                </section>
            </div>
        </main>
    );
}

export default Perfil;