const pool = require("../database/postgres.database");


// ======================================================
// EJECUTAR TRANSACCION
// ======================================================

async function withTransaction(operation) {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const result = await operation(client);

        await client.query("COMMIT");

        return result;

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

}


// ======================================================
// REGISTRAR REFRESH TOKEN
// ======================================================

async function create(
    userId,
    familyId,
    tokenHash,
    expiresAt,
    db = pool
) {

    const result = await db.query(
        `
        INSERT INTO refresh_tokens (
            user_id,
            family_id,
            token_hash,
            expires_at
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [
            userId,
            familyId,
            tokenHash,
            expiresAt
        ]
    );

    return result.rows[0];

}


// ======================================================
// BUSCAR REFRESH TOKEN
// ======================================================

async function findByHash(tokenHash, db = pool) {

    const result = await db.query(
        `
        SELECT *
        FROM refresh_tokens
        WHERE token_hash = $1
        `,
        [tokenHash]
    );

    return result.rows[0] || null;

}


// ======================================================
// BLOQUEAR FAMILIA DURANTE UNA TRANSACCION
// ======================================================

async function lockFamily(familyId, client) {

    await client.query(
        `
        SELECT pg_advisory_xact_lock(
            hashtextextended($1::text, 0)
        )
        `,
        [familyId]
    );

}


// ======================================================
// MARCAR TOKEN COMO UTILIZADO
// ======================================================

async function markAsUsed(id, client) {

    await client.query(
        `
        UPDATE refresh_tokens
        SET used_at = NOW()
        WHERE id = $1
        `,
        [id]
    );

}


// ======================================================
// REVOCAR FAMILIA DE TOKENS
// ======================================================

async function revokeFamily(familyId, client) {

    await client.query(
        `
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE family_id = $1
        AND revoked_at IS NULL
        `,
        [familyId]
    );

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    withTransaction,

    create,

    findByHash,

    lockFamily,

    markAsUsed,

    revokeFamily

};