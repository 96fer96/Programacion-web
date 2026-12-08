const productsPgService = require("../services/products.pg.service");

// ======================================================
// OBTENER TODOS LOS PRODUCTOS
// ======================================================

// ======================================================
// OBTENER TODOS LOS PRODUCTOS
// ======================================================

async function getAll(req, res) {

    const { category, query, order } = req.query;


    // Validar los parametros de busqueda y ordenamiento.

    if (

        (query !== undefined && typeof query !== "string")

        ||

        (order !== undefined && typeof order !== "string")

    ) {

        return res.status(400).json({

            success: false,

            error: {

                code: "INVALID_QUERY",

                message: "Parametros de consulta invalidos"

            }

        });

    }


    // Normalizar la categoria cuando fue proporcionada.

    let categoryId = null;

    if (category !== undefined) {

        categoryId = productsPgService.normalizeId(
            category
        );

        if (categoryId === null) {

            return res.status(400).json({

                success: false,

                error: {

                    code: "INVALID_CATEGORY",

                    message: "Identificador de categoria invalido"

                }

            });

        }

    }


    // Consultar los productos en PostgreSQL.

    const products = await productsPgService.list(

        categoryId,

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

// ======================================================
// OBTENER PRODUCTO POR ID
// ======================================================

async function getById(req, res) {

    const productId = productsPgService.normalizeId(
        req.params.id
    );


    // Verificar el identificador.

    if (productId === null) {

        return res.status(400).json({

            success: false,

            error: {

                code: "INVALID_ID",

                message: "Identificador de producto invalido"

            }

        });

    }


    // Consultar PostgreSQL.

    const product = await productsPgService.getProductById(
        productId
    );


    // Verificar que exista el producto.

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

// ======================================================
// CREAR PRODUCTO
// ======================================================

async function create(req, res) {

    const newProduct = await productsPgService.create(
        req.body
    );

    return res.status(201).json({

        success: true,

        message: "Producto creado exitosamente",

        data: newProduct

    });

}

// ======================================================
// ACTUALIZAR PRODUCTO
// ======================================================

async function update(req, res) {

    const productId = productsPgService.normalizeId(
        req.params.id
    );


    // VALIDAR IDENTIFICADOR

    if (productId === null) {

        return res.status(400).json({

            success: false,

            error: {

                code: "INVALID_ID",

                message: "Identificador de producto invalido"

            }

        });

    }


    // ACTUALIZAR PRODUCTO

    const updatedProduct = await productsPgService.update(

        productId,

        req.body

    );


    // VERIFICAR EXISTENCIA

    if (!updatedProduct) {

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

        message: "Producto actualizado exitosamente",

        data: updatedProduct

    });

}

// ======================================================
// ELIMINAR PRODUCTO
// ======================================================

async function remove(req, res) {

    const productId = productsPgService.normalizeId(
        req.params.id
    );


    // VALIDAR IDENTIFICADOR

    if (productId === null) {

        return res.status(400).json({

            success: false,

            error: {

                code: "INVALID_ID",

                message: "Identificador de producto invalido"

            }

        });

    }


    // ELIMINAR PRODUCTO

    const deletedProduct = await productsPgService.remove(
        productId
    );


    // VERIFICAR EXISTENCIA

    if (!deletedProduct) {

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

        message: "Producto eliminado exitosamente",

        data: deletedProduct

    });

}

module.exports = {

    getAll,

    getById,

    create,

    update,

    remove

};
