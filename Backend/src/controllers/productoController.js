import Producto from "../models/Producto.js";

//Obtener productos con paginación
export const obtenerProductos = async (req, res, next) => {
    try {
        const pagina = Math.max(1, parseInt(req.query.page) || 1);
        const limite = Math.min(50, Math.max(1, parseInt(req.query.limit) || 9));

        const saltar = (pagina - 1) * limite;

        const productos = await Producto.find()
            .skip(saltar)
            .limit(limite);

        const totalProductos = await Producto.countDocuments();

        const totalPaginas = Math.ceil(totalProductos / limite);

        res.status(200).json({
            productos,
            paginaActual: pagina,
            totalPaginas,
            totalProductos
        });

    } catch (error) {
        next(error);
    }
};

//Obtiene un solo producto
export const obtenerProducto = async (req, res, next) => {
    try {
        const producto = await Producto.findById(req.params.id);

        if (!producto) {
            const error = new Error('Producto no encontrado');
            error.status = 404;
            throw error;
        }

        res.status(200).json(producto);
    } catch (error) {
        next(error);
    }
};

//Crea un nuevo producto
export const crearProducto = async (req, res, next) => {
    try {
        const nuevoProducto = await Producto.create(req.body);

        res.status(201).json(nuevoProducto);

    } catch (error) {
        next(error);
    }
};

//Actualiza los valores de un producto
export const actualizarProducto = async (req, res, next) => {
    try {
        const producto = await Producto.findByIdAndUpdate(
        
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if(!producto) {
            const error = new Error('Producto no encontrado');
            error.status = 404;
            throw error;
        }

        res.status(200).json(producto);

    } catch (error) {
        next(error);
    }
};

//Elimina un producto
export const eliminarProducto = async (req, res, next) => {
    try {
        const producto = await Producto.findByIdAndDelete(req.params.id);

        if (!producto) {
            const error = new Error('Producto no encontrado');
            error.status = 404;
            throw error;
        }

        res.status(200).json({
            mensaje: "Producto eliminado correctamente"
        });

    } catch (error) {
        next(error);
    }
};