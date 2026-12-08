// ======================================================
// MODELO DE PRODUCTOS - POSTGRESQL
// ======================================================

const pool = require("../database/postgres.database");


// ======================================================
// CONSULTA BASE
// ======================================================

// Recupera los productos junto con el nombre
// de su categoria mediante una operacion JOIN.

const SELECT_PRODUCTS = `

    SELECT
        p.id,
        p.category_id,
        c.name AS category,
        p.name,
        p.description,
        p.price,
        p.stock,
        p.image,
        p.pedidos,
        p.created_at,
        p.updated_at

    FROM products p

    JOIN categories c
        ON p.category_id = c.id

`;


// ======================================================
// OBTENER TODOS LOS PRODUCTOS
// ======================================================

async function getAll() {

    const result = await pool.query(
        SELECT_PRODUCTS + " ORDER BY p.id"
    );

    return result.rows;

}


// ======================================================
// OBTENER PRODUCTO POR ID
// ======================================================

async function getById(id) {

    const result = await pool.query(

        SELECT_PRODUCTS + " WHERE p.id = $1",

        [id]

    );

    return result.rows[0] || null;

}


// ======================================================
// OBTENER PRODUCTOS POR CATEGORIA
// ======================================================

async function getByCategory(categoryId) {

    const result = await pool.query(

        SELECT_PRODUCTS +
        " WHERE p.category_id = $1 ORDER BY p.id",

        [categoryId]

    );

    return result.rows;

}


// ======================================================
// BUSCAR PRODUCTOS
// ======================================================

async function search(query) {

    const searchValue = `%${query}%`;

    const result = await pool.query(

        SELECT_PRODUCTS + `

            WHERE p.name ILIKE $1

            OR c.name ILIKE $1

            OR p.description ILIKE $1

            ORDER BY p.id

        `,

        [searchValue]

    );

    return result.rows;

}

// ======================================================
// CREAR PRODUCTO
// ======================================================

async function create(product) {

    const result = await pool.query(`

        INSERT INTO products (
            category_id,
            name,
            description,
            price,
            stock,
            image
        )

        VALUES ($1, $2, $3, $4, $5, $6)

        RETURNING *

    `, [

        product.category_id,
        product.name,
        product.description,
        product.price,
        product.stock,
        product.image

    ]);

    return result.rows[0];

}

// ======================================================
// ACTUALIZAR PRODUCTO
// ======================================================

async function update(id, product) {

    const result = await pool.query(`

        UPDATE products

        SET
            category_id = $1,
            name = $2,
            description = $3,
            price = $4,
            stock = $5,
            image = $6,
            updated_at = CURRENT_TIMESTAMP

        WHERE id = $7

        RETURNING *

    `, [

        product.category_id,
        product.name,
        product.description,
        product.price,
        product.stock,
        product.image,
        id

    ]);

    return result.rows[0] || null;

}

// ======================================================
// ELIMINAR PRODUCTO
// ======================================================

async function remove(id) {

    const result = await pool.query(`

        DELETE FROM products

        WHERE id = $1

        RETURNING *

    `, [id]);

    return result.rows[0] || null;

}


module.exports = {

    getAll,

    getById,

    getByCategory,

    search,

    create,

    update,

    remove

};