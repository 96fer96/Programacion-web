// ======================================================
// PRUEBA DE CONEXION A POSTGRESQL
// ======================================================

require("dotenv").config();

const pool = require("./postgres.database");


// ======================================================
// FUNCION DE PRUEBA
// ======================================================

async function testConnection() {

    try {

        const result = await pool.query(`

            SELECT
                current_database() AS database,
                current_user AS username,
                NOW() AS server_time

        `);


        console.log(
            "Conexion a PostgreSQL exitosa"
        );

        console.table(result.rows);


        // Consultar la cantidad de registros existentes.

        const products = await pool.query(`

            SELECT COUNT(*) AS total
            FROM products

        `);


        console.log(
            "Productos registrados:",
            products.rows[0].total
        );


    } catch (error) {

        console.error(
            "Error de conexion o consulta:",
            error.message
        );

        process.exitCode = 1;


    } finally {

        // Liberar las conexiones utilizadas por el script.

        await pool.end();

    }

}


testConnection();