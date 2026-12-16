// ======================================================
// MODELO DEL CARRITO - POSTGRESQL
// ======================================================

const pool = require("../database/postgres.database");


// OBTENER ITEMS DEL CARRITO DE UN USUARIO (CON DATOS DEL PRODUCTO)

async function getItemsByUserId(userId) {

    const result = await pool.query(`

        SELECT
            ci.user_id,
            ci.product_id,
            ci.quantity,
            ci.updated_at,
            p.name,
            p.price,
            p.image,
            p.stock
        FROM cart_items ci
        INNER JOIN products p
            ON p.id = ci.product_id
        WHERE ci.user_id = $1
        ORDER BY ci.updated_at DESC

    `, [userId]);

    return result.rows;

}


// OBTENER UN ITEM ESPECIFICO DEL CARRITO

async function getItem(userId, productId) {

    const result = await pool.query(`

        SELECT
            user_id,
            product_id,
            quantity,
            updated_at
        FROM cart_items
        WHERE user_id = $1
          AND product_id = $2

    `, [userId, productId]);

    return result.rows[0] || null;

}


// OBTENER DATOS BASICOS DEL PRODUCTO (PARA VALIDAR STOCK)

async function getProductStock(productId) {

    const result = await pool.query(`

        SELECT
            id,
            name,
            stock
        FROM products
        WHERE id = $1

    `, [productId]);

    return result.rows[0] || null;

}


// INSERTAR O SUMAR CANTIDAD DE UN PRODUCTO EN EL CARRITO

async function upsertItem(userId, productId, quantity) {

    const existingItem = await getItem(userId, productId);

    if (existingItem) {

        const result = await pool.query(`

            UPDATE cart_items
            SET
                quantity = $3,
                updated_at = NOW()
            WHERE user_id = $1
              AND product_id = $2
            RETURNING *

        `, [userId, productId, quantity]);

        return result.rows[0];

    }

    const result = await pool.query(`

        INSERT INTO cart_items (
            user_id,
            product_id,
            quantity,
            updated_at
        )
        VALUES ($1, $2, $3, NOW())
        RETURNING *

    `, [userId, productId, quantity]);

    return result.rows[0];

}


// ACTUALIZAR CANTIDAD EXACTA DE UN ITEM

async function updateItemQuantity(userId, productId, quantity) {

    const result = await pool.query(`

        UPDATE cart_items
        SET
            quantity = $3,
            updated_at = NOW()
        WHERE user_id = $1
          AND product_id = $2
        RETURNING *

    `, [userId, productId, quantity]);

    return result.rows[0] || null;

}


// ELIMINAR UN PRODUCTO DEL CARRITO

async function removeItem(userId, productId) {

    const result = await pool.query(`

        DELETE FROM cart_items
        WHERE user_id = $1
          AND product_id = $2
        RETURNING *

    `, [userId, productId]);

    return result.rows[0] || null;

}


// VACIAR CARRITO COMPLETO DEL USUARIO

async function clearCart(userId) {

    await pool.query(`

        DELETE FROM cart_items
        WHERE user_id = $1

    `, [userId]);

}


// EXPORTACIONES

module.exports = {

    getItemsByUserId,
    getItem,
    getProductStock,
    upsertItem,
    updateItemQuantity,
    removeItem,
    clearCart

};
