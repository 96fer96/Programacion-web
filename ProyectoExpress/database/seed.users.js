// ======================================================
// CREACION DE USUARIOS INICIALES
// ======================================================

require("dotenv").config();

const bcrypt = require("bcrypt");

const pool = require("./postgres.database");


// Configuracion del costo computacional de bcrypt.

const SALT_ROUNDS =
    Number(process.env.BCRYPT_SALT_ROUNDS || 10);


// ======================================================
// USUARIOS INICIALES
// ======================================================

const users = [

    {

        username: "admin",

        name: "Administrador",

        email: "admin@proyectoexpress.test",

        password: process.env.SEED_ADMIN_PASSWORD,

        role: "admin"

    },

    {

        username: "consumer",

        name: "Consumidor",

        email: "consumer@proyectoexpress.test",

        password: process.env.SEED_CONSUMER_PASSWORD,

        role: "consumer"

    }

];


// ======================================================
// CREACION DE USUARIOS
// ======================================================

async function seedUsers() {

    try {

        // Validar las contraseñas antes de insertar.

        for (const user of users) {

            if (
                !user.password ||
                user.password.length < 12 ||
                Buffer.byteLength(user.password, "utf8") > 72
            ) {

                throw new Error(
                    `Contraseña inicial invalida para ${user.username}`
                );

            }

        }


        // Procesar los usuarios iniciales.

        for (const user of users) {

            // Generar el hash de la contraseña.

            const passwordHash = await bcrypt.hash(
                user.password,
                SALT_ROUNDS
            );


            // Insertar el usuario mediante una consulta
            // parametrizada.

            const result = await pool.query(`

                INSERT INTO users (
                    username,
                    name,
                    email,
                    password,
                    role
                )

                VALUES ($1, $2, $3, $4, $5)

                ON CONFLICT (email) DO NOTHING

                RETURNING id, username, email, role

            `, [

                user.username,

                user.name,

                user.email,

                passwordHash,

                user.role

            ]);


            if (result.rowCount > 0) {

                console.log(
                    "Usuario creado:",
                    result.rows[0]
                );

            } else {

                console.log(
                    "El correo ya existe:",
                    user.email
                );

            }

        }


    } catch (error) {

        console.error(
            "Error al crear usuarios:",
            error.message
        );

        process.exitCode = 1;


    } finally {

        await pool.end();

    }

}


seedUsers();