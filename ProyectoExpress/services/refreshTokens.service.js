// ======================================================
// DEPENDENCIAS
// ======================================================

const crypto = require("node:crypto");

const refreshTokensModel =
    require("../model/refreshTokens.pg.model");


// ======================================================
// CONFIGURACION
// ======================================================

const REFRESH_TOKEN_DAYS =
    Number(process.env.REFRESH_TOKEN_DAYS || 7);

if (
    !Number.isInteger(REFRESH_TOKEN_DAYS) ||
    REFRESH_TOKEN_DAYS <= 0
) {

    throw new Error("REFRESH_TOKEN_DAYS invalido");

}

const TOKEN_DURATION =
    REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000;


// ======================================================
// GENERAR TOKEN ALEATORIO
// ======================================================

function generateToken() {

    return crypto
        .randomBytes(32)
        .toString("hex");

}


// ======================================================
// GENERAR HASH DEL TOKEN
// ======================================================

function hashToken(token) {

    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

}


// ======================================================
// VALIDAR FORMATO
// ======================================================

function isValidToken(token) {

    return (

        typeof token === "string" &&

        /^[a-f0-9]{64}$/.test(token)

    );

}


// ======================================================
// CREAR NUEVA SESION DE REFRESH
// ======================================================

async function createRefreshToken(userId) {

    const refreshToken = generateToken();

    const tokenHash = hashToken(refreshToken);

    const familyId = crypto.randomUUID();

    const expiresAt = new Date(
        Date.now() + TOKEN_DURATION
    );


    await refreshTokensModel.create(

        userId,
        familyId,
        tokenHash,
        expiresAt

    );


    return {

        refreshToken,
        expiresAt

    };

}


// ======================================================
// ROTAR REFRESH TOKEN
// ======================================================

async function rotateRefreshToken(refreshToken) {

    if (!isValidToken(refreshToken)) {

        return null;

    }

    const tokenHash = hashToken(refreshToken);


    return await refreshTokensModel.withTransaction(

        async (client) => {

            let storedToken =
                await refreshTokensModel.findByHash(
                    tokenHash,
                    client
                );


            if (!storedToken) {

                return null;

            }


            // SERIALIZAR OPERACIONES DE LA MISMA FAMILIA

            await refreshTokensModel.lockFamily(
                storedToken.family_id,
                client
            );


            // VOLVER A CONSULTAR DESPUES DEL BLOQUEO

            storedToken =
                await refreshTokensModel.findByHash(
                    tokenHash,
                    client
                );


            if (
                !storedToken ||
                storedToken.revoked_at ||
                new Date(storedToken.expires_at) <= new Date()
            ) {

                return null;

            }


            // DETECTAR REUTILIZACION DE UN TOKEN ANTERIOR

            if (storedToken.used_at) {

                await refreshTokensModel.revokeFamily(
                    storedToken.family_id,
                    client
                );

                return null;

            }


            // GENERAR NUEVO TOKEN

            const newRefreshToken = generateToken();

            const newTokenHash = hashToken(
                newRefreshToken
            );


            // INVALIDAR TOKEN ANTERIOR

            await refreshTokensModel.markAsUsed(
                storedToken.id,
                client
            );


            // REGISTRAR NUEVO TOKEN

            await refreshTokensModel.create(

                storedToken.user_id,
                storedToken.family_id,
                newTokenHash,
                storedToken.expires_at,
                client

            );


            return {

                userId: storedToken.user_id,

                refreshToken: newRefreshToken,

                expiresAt: storedToken.expires_at

            };

        }

    );

}


// ======================================================
// REVOCAR SESION
// ======================================================

async function revokeRefreshToken(refreshToken) {

    if (!isValidToken(refreshToken)) {

        return;

    }

    const tokenHash = hashToken(refreshToken);


    await refreshTokensModel.withTransaction(

        async (client) => {

            const storedToken =
                await refreshTokensModel.findByHash(
                    tokenHash,
                    client
                );

            if (!storedToken) {

                return;

            }

            await refreshTokensModel.lockFamily(
                storedToken.family_id,
                client
            );

            await refreshTokensModel.revokeFamily(
                storedToken.family_id,
                client
            );

        }

    );

}


module.exports = {

    createRefreshToken,
    rotateRefreshToken,
    revokeRefreshToken

};
