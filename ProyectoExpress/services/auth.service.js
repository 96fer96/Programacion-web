// ======================================================
// SERVICIO DE AUTENTICACION JWT
// ======================================================

const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

const usersModel = require(
    "../model/users.pg.model.js"
);

// ======================================================
// GENERAR ACCESS TOKEN
// ======================================================

function generateAccessToken(user) {

    return jwt.sign(

        {
            sub: user.id,

            role: user.role
        },

        process.env.JWT_SECRET,

        {
            algorithm: "HS256",

            expiresIn: process.env.JWT_EXPIRES_IN || "15m"
        }

    );

}


// ======================================================
// LOGIN
// ======================================================

// ======================================================
// LOGIN
// ======================================================

async function login(credentials) {

    // VALIDAR CREDENCIALES

    if (

        !credentials ||

        typeof credentials.email !== "string" ||

        typeof credentials.password !== "string" ||

        credentials.email.trim().length === 0 ||

        credentials.password.length === 0 ||

        Buffer.byteLength(
            credentials.password,
            "utf8"
        ) > 72

    ) {

        return {

            success: false,

            error: "CREDENCIALES_INVALIDAS"

        };

    }


    // BUSCAR USUARIO EN POSTGRESQL

    const user = await usersModel.findByEmail(

        credentials.email.trim().toLowerCase()

    );


    // VERIFICAR EXISTENCIA

    if (!user) {

        return {

            success: false,

            error: "CREDENCIALES_INVALIDAS"

        };

    }


    // VERIFICAR CONTRASEÑA

    const validPassword = await bcrypt.compare(

        credentials.password,

        user.password

    );


    if (!validPassword) {

        return {

            success: false,

            error: "CREDENCIALES_INVALIDAS"

        };

    }


    // GENERAR ACCESS TOKEN

    const token = generateAccessToken(user);


    // RETORNAR RESULTADO

    return {

        success: true,

        userId: user.id,

        token: token

    };

}

// ======================================================
// GENERAR ERRORES DE AUTENTICACION
// ======================================================

function createError(message, statusCode = 400) {

    const error = new Error(message);

    error.statusCode = statusCode;

    return error;

}

// ======================================================
// VALIDAR DATOS DE REGISTRO
// ======================================================

function validateRegistration(data) {

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {

        throw createError("Datos de registro invalidos");

    }

    const { username, name, email, password } = data;


    // VALIDAR USERNAME

    if (
        typeof username !== "string" ||
        !/^[a-zA-Z0-9_.-]{3,50}$/.test(username.trim())
    ) {

        throw createError("Nombre de usuario invalido");

    }


    // VALIDAR NOMBRE

    if (
        typeof name !== "string" ||
        name.trim().length === 0 ||
        name.trim().length > 100
    ) {

        throw createError("Nombre invalido");

    }


    // VALIDAR EMAIL

    if (
        typeof email !== "string" ||
        email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {

        throw createError("Correo electronico invalido");

    }


    // VALIDAR CONTRASEÑA

    if (
        typeof password !== "string" ||
        password.length < 12 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {

        throw createError(
            "La contraseña debe tener al menos 12 caracteres y no superar 72 bytes"
        );

    }


    // RETORNAR DATOS NORMALIZADOS

    return {

        username: username.trim(),

        name: name.trim(),

        email: email.trim().toLowerCase(),

        password: password

    };

}

// ======================================================
// REGISTRAR USUARIO
// ======================================================

async function register(data) {

    const user = validateRegistration(data);


    // GENERAR HASH DE CONTRASEÑA

    const passwordHash = await bcrypt.hash(

        user.password,

        Number(process.env.BCRYPT_SALT_ROUNDS || 10)

    );


    // CREAR USUARIO EN POSTGRESQL

    try {

        return await usersModel.create(

            user.username,

            user.name,

            user.email,

            passwordHash,

            "consumer"

        );

    } catch (error) {

        // Violacion de restriccion UNIQUE

        if (error.code === "23505") {

            throw createError(

                "El nombre de usuario o correo ya esta registrado",

                409

            );

        }

        throw error;

    }

}

// ======================================================
// OBTENER USUARIO AUTENTICADO
// ======================================================

async function getAuthenticatedUser(userId) {

    const user = await usersModel.getById(userId);

    if (!user) {

        throw createError(

            "Usuario no encontrado",

            401

        );

    }

    return user;

}

// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    login,

    register,

    getAuthenticatedUser,

    generateAccessToken

};