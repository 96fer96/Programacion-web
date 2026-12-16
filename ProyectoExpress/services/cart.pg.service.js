// ======================================================
// SERVICIO DEL CARRITO PERSISTENTE - POSTGRESQL
// ======================================================

const cartModel = require("../model/cart.pg.model");
const websocketService = require("./websocket.service");


// GENERAR ERRORES

function createError(message, statusCode = 400) {

    const error = new Error(message);

    error.statusCode = statusCode;

    return error;

}


// NORMALIZAR IDENTIFICADORES

function normalizeId(id) {

    if (
        !["string", "number"].includes(typeof id) ||
        !/^\d+$/.test(String(id))
    ) {
        return null;
    }

    const normalizedId = Number(id);

    if (
        !Number.isSafeInteger(normalizedId) ||
        normalizedId <= 0 ||
        normalizedId > 2147483647
    ) {
        return null;
    }

    return normalizedId;

}


// VALIDAR CANTIDAD

function validateQuantity(quantity) {

    const parsed = Number(quantity);

    if (
        !Number.isInteger(parsed) ||
        parsed <= 0 ||
        parsed > 999
    ) {
        throw createError("Cantidad invalida", 400);
    }

    return parsed;

}


// CALCULAR RESUMEN DEL CARRITO Y NOTIFICAR POR WEBSOCKET

async function buildCartResponseAndNotify(userId, shouldNotify = true) {

    const items = await cartModel.getItemsByUserId(userId);

    const cartCount = items.reduce(
        (acc, item) => acc + Number(item.quantity),
        0
    );

    const totalAmount = items.reduce(
        (acc, item) => acc + Number(item.price) * Number(item.quantity),
        0
    );

    if (shouldNotify) {

        websocketService.sendToUser(
            Number(userId),
            "CART_UPDATED",
            {
                cartCount,
                totalAmount
            }
        );

    }

    return {

        items,
        cartCount,
        totalAmount

    };

}


// OBTENER CARRITO DEL USUARIO

async function getCart(userId) {

    return await buildCartResponseAndNotify(userId, false);

}


// AGREGAR PRODUCTO AL CARRITO (SUMA SI YA EXISTE)

async function addItem(userId, productId, quantity = 1) {

    const validQuantity = validateQuantity(quantity);

    const product = await cartModel.getProductStock(productId);

    if (!product) {
        throw createError("Producto no encontrado", 404);
    }

    const existingItem = await cartModel.getItem(userId, productId);

    const currentQuantity = existingItem ? Number(existingItem.quantity) : 0;

    const newQuantity = currentQuantity + validQuantity;

    if (newQuantity > Number(product.stock)) {
        throw createError(
            `Stock insuficiente. Disponible: ${product.stock}`,
            409
        );
    }

    await cartModel.upsertItem(userId, productId, newQuantity);

    return await buildCartResponseAndNotify(userId, true);

}


// ACTUALIZAR CANTIDAD EXACTA DE UN PRODUCTO

async function updateItemQuantity(userId, productId, quantity) {

    const validQuantity = validateQuantity(quantity);

    const product = await cartModel.getProductStock(productId);

    if (!product) {
        throw createError("Producto no encontrado", 404);
    }

    if (validQuantity > Number(product.stock)) {
        throw createError(
            `Stock insuficiente. Disponible: ${product.stock}`,
            409
        );
    }

    const updated = await cartModel.updateItemQuantity(
        userId,
        productId,
        validQuantity
    );

    if (!updated) {
        throw createError("El producto no se encuentra en el carrito", 404);
    }

    return await buildCartResponseAndNotify(userId, true);

}


// ELIMINAR PRODUCTO DEL CARRITO

async function removeItem(userId, productId) {

    const deleted = await cartModel.removeItem(userId, productId);

    if (!deleted) {
        throw createError("El producto no se encuentra en el carrito", 404);
    }

    return await buildCartResponseAndNotify(userId, true);

}


// VACIAR CARRITO

async function clearCart(userId) {

    await cartModel.clearCart(userId);

    return await buildCartResponseAndNotify(userId, true);

}


// EXPORTACIONES

module.exports = {

    normalizeId,
    getCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart

};
