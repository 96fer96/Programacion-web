// ======================================================
// MODELO DE USUARIOS - POSTGRESQL
// ======================================================

const pool = require("../database/postgres.database");


// ======================================================
// BUSCAR USUARIO POR USERNAME
// ======================================================

async function findByUsername(username) {

    const result = await pool.query(`

        SELECT
            id,
            username,
            password,
            role

        FROM users

        WHERE username = $1

    `, [username]);

    return result.rows[0] || null;

}


// ======================================================
// BUSCAR USUARIO POR EMAIL
// ======================================================

async function findByEmail(email) {

    const result = await pool.query(`

        SELECT
            id,
            username,
            name,
            email,
            password,
            role

        FROM users

        WHERE email = $1

    `, [email]);

    return result.rows[0] || null;

}


// ======================================================
// OBTENER USUARIO POR ID
// ======================================================

async function getById(id) {

    const result = await pool.query(`

        SELECT
            id,
            username,
            name,
            email,
            role,
            created_at

        FROM users

        WHERE id = $1

    `, [id]);

    return result.rows[0] || null;

}


// ======================================================
// CREAR USUARIO
// ======================================================

async function create(
    username,
    name,
    email,
    hashedPassword,
    role = "consumer"
) {

    const result = await pool.query(`

        INSERT INTO users (
            username,
            name,
            email,
            password,
            role
        )

        VALUES ($1, $2, $3, $4, $5)

        RETURNING
            id,
            username,
            name,
            email,
            role,
            created_at

    `, [

        username,
        name,
        email,
        hashedPassword,
        role

    ]);

    return result.rows[0];

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    findByUsername,
    findByEmail,
    getById,
    create

};