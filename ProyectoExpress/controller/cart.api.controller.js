// ======================================================
// CONTROLADOR REST DEL CARRITO
// ======================================================

const cartService = require("../services/cart.pg.service");


// VALIDAR IDENTIFICADOR DE PRODUCTO

function validateProductId(id) {

    const productId = cartService.normalizeId(id);

    if (productId === null) {

        const error = new Error("Identificador de producto invalido");

        error.statusCode = 400;

        throw error;

    }

    return productId;

}


// OBTENER CARRITO DEL USUARIO AUTENTICADO

async function getCart(req, res) {

    const userId = Number(req.user.sub);

    const cart = await cartService.getCart(userId);

    return res.status(200).json({

        success: true,

        data: cart

    });

}


// AGREGAR PRODUCTO AL CARRITO

async function addItem(req, res) {

    const userId = Number(req.user.sub);

    const productId = validateProductId(req.body.productId);

    const quantity = req.body.quantity ?? 1;

    const cart = await cartService.addItem(
        userId,
        productId,
        quantity
    );

    return res.status(200).json({

        success: true,

        message: "Producto agregado al carrito",

        data: cart

    });

}


// ACTUALIZAR CANTIDAD DE UN PRODUCTO

async function updateItem(req, res) {

    const userId = Number(req.user.sub);

    const productId = validateProductId(req.params.productId);

    const cart = await cartService.updateItemQuantity(
        userId,
        productId,
        req.body.quantity
    );

    return res.status(200).json({

        success: true,

        message: "Cantidad actualizada",

        data: cart

    });

}


// ELIMINAR UN PRODUCTO DEL CARRITO

async function removeItem(req, res) {

    const userId = Number(req.user.sub);

    const productId = validateProductId(req.params.productId);

    const cart = await cartService.removeItem(
        userId,
        productId
    );

    return res.status(200).json({

        success: true,

        message: "Producto eliminado del carrito",

        data: cart

    });

}


// VACIAR CARRITO

async function clearCart(req, res) {

    const userId = Number(req.user.sub);

    const cart = await cartService.clearCart(userId);

    return res.status(200).json({

        success: true,

        message: "Carrito vaciado",

        data: cart

    });

}


// EXPORTACIONES

module.exports = {

    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCart

};
