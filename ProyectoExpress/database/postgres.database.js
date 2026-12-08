// ======================================================
// CONEXION A POSTGRESQL
// ======================================================

const { Pool } = require("pg");


// Verificar que exista la variable de entorno necesaria.

if (!process.env.DATABASE_URL) {

    throw new Error(
        "No se encuentra configurada DATABASE_URL"
    );

}


// ======================================================
// CONNECTION POOL
// ======================================================

const pool = new Pool({

    // Cadena de conexion proporcionada por Neon.

    connectionString: process.env.DATABASE_URL,

    // Cantidad maxima de conexiones del pool.

    max: 5,

    // Tiempo maximo de espera para obtener una conexion.

    connectionTimeoutMillis: 15000,

    // Tiempo maximo de inactividad de una conexion.

    idleTimeoutMillis: 30000

});


// ======================================================
// MANEJO DE ERRORES
// ======================================================

pool.on("error", (error) => {

    console.error(
        "[PostgreSQL] Error en una conexion inactiva:",
        error.message
    );

});


module.exports = pool;