const productsService = require("../services/products.service");

// ======================================================
// OBTENER TODOS LOS PRODUCTOS
// ======================================================

function getAll(req, res) {

    const { category, query, order } = req.query;

    const products = productsService.list(
        category,
        query,
        order
    );

    return res.status(200).json({

        success: true,

        data: products

    });

}
// ======================================================
// OBTENER PRODUCTO POR ID
// ======================================================

function getById(req, res) {

    // Se normaliza y valida el identificador recibido mediante los parametros de la ruta.

    const productId = productsService.normalizeId(
        req.params.id
    );

    if (productId === null) {

        return res.status(400).json({

            success: false,

            error: {

                code: "INVALID_ID",

                message: "Identificador de producto invalido"

            }

        });

    }


    // Se consulta el producto mediante el servicio.

    const product = productsService.getProductById(
        productId
    );


    // Se verifica si existe el producto solicitado.

    if (!product) {

        return res.status(404).json({

            success: false,

            error: {

                code: "PRODUCT_NOT_FOUND",

                message: "Producto no encontrado"

            }

        });

    }


    return res.status(200).json({

        success: true,

        data: product

    });

}

//queda pendiente implementar las funciones de create, update y remove
function create(req, res) {
    
    if (req.body) {
        const newProduct = productsService.create(req.body);
        res.status(201).json({
            message: "Producto creado exitosamente",
            data: newProduct
        });
    } else {
        res.status(400).json({ error: "Datos del producto inválidos" });
    }
}

function update(req, res) {
    const productId = parseInt(req.params.id);
    
    if (productId) {
        const updatedProduct = productsService.update(productId, req.body);
        if (updatedProduct) {
            res.status(200).json({
                message: "Producto actualizado exitosamente",
                data: updatedProduct
            });
        } else {
            res.status(404).json({ error: "Producto no encontrado" });
        }
    }
}

function remove(req, res) {
    const productId = parseInt(req.params.id);
    
    if (productId) {
        const deletedProduct = productsService.remove(productId);
        if (deletedProduct) {
            res.status(200).json({
                message: "Producto eliminado exitosamente",
                data: deletedProduct
            });
        } else {
            res.status(204).json({ error: "Producto no encontrado" });
        }
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
