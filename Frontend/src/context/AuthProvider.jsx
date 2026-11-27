import { useState } from "react";
import { AuthContext } from "./AuthContext.jsx";
import { cerrarSesion as eliminarSesion } from "../services/authService";

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const usuarioGuardado = sessionStorage.getItem("usuario");

        return usuarioGuardado
            ? JSON.parse(usuarioGuardado)
            : null;
    });

    function actualizarUsuario() {
        const usuarioGuardado = sessionStorage.getItem("usuario");

        setUsuario(
            usuarioGuardado
                ? JSON.parse(usuarioGuardado)
                : null
        );
    }

    function cerrarSesion() {
        eliminarSesion();
        setUsuario(null);
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                actualizarUsuario,
                cerrarSesion
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}