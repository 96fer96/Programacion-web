// ======================================================
// MODELO DE CATEGORIAS - POSTGRESQL
// ======================================================

const pool = require("../database/postgres.database");


// OBTENER TODAS LAS CATEGORIAS

async function getAll() {

    const result = await pool.query(`

        SELECT *
        FROM categories
        ORDER BY name

    `);

    return result.rows;

}


// OBTENER CATEGORIA POR ID

async function getById(id) {

    const result = await pool.query(`

        SELECT *
        FROM categories
        WHERE id = $1

    `, [id]);

    return result.rows[0] || null;

}


// CREAR CATEGORIA

async function create(category) {

    const result = await pool.query(`

        INSERT INTO categories (
            name,
            description
        )

        VALUES ($1, $2)

        RETURNING *

    `, [

        category.name,
        category.description

    ]);

    return result.rows[0];

}


// ACTUALIZAR CATEGORIA

async function update(id, category) {

    const result = await pool.query(`

        UPDATE categories

        SET
            name = $1,
            description = $2

        WHERE id = $3

        RETURNING *

    `, [

        category.name,
        category.description,
        id

    ]);

    return result.rows[0] || null;

}


// ELIMINAR CATEGORIA

async function remove(id) {

    const result = await pool.query(`

        DELETE FROM categories
        WHERE id = $1

        RETURNING *

    `, [id]);

    return result.rows[0] || null;

}


// EXPORTACIONES

module.exports = {

    getAll,
    getById,
    create,
    update,
    remove

};