
import { useEffect, useState } from "react";
import CarritoContext from "./CarritoContext";

function CarritoProvider({ children }) {
    const [carrito, setCarrito] = useState(() => {
        try {
            const guardado = localStorage.getItem("arcadex-carrito");
            return guardado ? JSON.parse(guardado) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem("arcadex-carrito", JSON.stringify(carrito));
    }, [carrito]);

    function agregarProducto(producto) {
        if (producto.cantidad <= 0) {
            return { exito: false, mensaje: "Este producto no tiene existencias." };
        }

        const existente = carrito.find(item => item.id === producto.id);

        if (existente && existente.cantidad >= existente.stock) {
            return { exito: false, mensaje: "No hay más existencias disponibles." };
        }

        if (existente) {
            setCarrito(carrito.map(item =>
                item.id === producto.id
                    ? { ...item, cantidad: item.cantidad + 1 }
                    : item
            ));
        } else {
            setCarrito([
                ...carrito,
                {
                    id: producto.id,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    stock: producto.cantidad,
                    tipo: producto.tipo,
                    cantidad: 1
                }
            ]);
        }

        return { exito: true, mensaje: "Producto agregado al carrito." };
    }

    function actualizarCantidad(id, cantidad) {
        const producto = carrito.find(item => item.id === id);

        if (!producto || !Number.isInteger(cantidad) || cantidad < 1) {
            return false;
        }

        if (cantidad > producto.stock) {
            return false;
        }

        setCarrito(carrito.map(item =>
            item.id === id ? { ...item, cantidad } : item
        ));

        return true;
    }

    function eliminarProducto(id) {
        setCarrito(carrito.filter(item => item.id !== id));
    }

    function vaciarCarrito() {
        setCarrito([]);
    }

    const total = carrito.reduce(
        (acumulado, item) => acumulado + item.precio * item.cantidad,
        0
    );

    const cantidadProductos = carrito.reduce(
        (acumulado, item) => acumulado + item.cantidad,
        0
    );

    return (
        <CarritoContext.Provider value={{
            carrito,
            total,
            cantidadProductos,
            agregarProducto,
            actualizarCantidad,
            eliminarProducto,
            vaciarCarrito
        }}>
            {children}
        </CarritoContext.Provider>
    );
}

export default CarritoProvider;