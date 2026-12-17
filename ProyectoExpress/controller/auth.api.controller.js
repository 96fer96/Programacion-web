// ======================================================
// CONTROLADOR REST DE AUTENTICACION
// ======================================================

const authService = require(
    "../services/auth.service.js"
);

const refreshTokensService = require(
    "../services/refreshTokens.service"
);

// ======================================================
// CONFIGURACION DE COOKIE
// ======================================================

const cookieOptions = {

    httpOnly: true,

    secure: process.env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/api/auth"

};


// ======================================================
// ENVIAR REFRESH TOKEN MEDIANTE COOKIE
// ======================================================

function setRefreshCookie(res, refreshToken, expiresAt) {

    res.cookie(

        "refreshToken",

        refreshToken,

        {
            ...cookieOptions,

            expires: new Date(expiresAt)
        }

    );

}

// ======================================================
// ELIMINAR COOKIE
// ======================================================

function clearRefreshCookie(res) {

    res.clearCookie(

        "refreshToken",

        cookieOptions

    );

}

// ======================================================
// LOGIN
// ======================================================

async function login(req, res) {

    const result = await authService.login(
        req.body
    );


    // CREDENCIALES INVALIDAS

    if (!result.success) {

        return res.status(401).json({

            success: false,

            error: {

                code: result.error,

                message: "Email o contraseña incorrectos"

            }

        });

    }


    // REVOCAR SESION ANTERIOR, SI EXISTE

    await refreshTokensService.revokeRefreshToken(
        req.cookies.refreshToken
    );


    // GENERAR REFRESH TOKEN

    const refresh = await refreshTokensService
        .createRefreshToken(result.userId);


    // ENVIAR REFRESH TOKEN MEDIANTE COOKIE

    setRefreshCookie(

        res,

        refresh.refreshToken,

        refresh.expiresAt

    );


    // EVITAR ALMACENAMIENTO DE LA RESPUESTA EN CACHE

    res.set("Cache-Control", "no-store");


    // DEVOLVER ACCESS TOKEN

    return res.status(200).json({

        success: true,

        token: result.token

    });

}

// ======================================================
// RENOVAR ACCESS TOKEN
// ======================================================

async function refresh(req, res) {

    res.set("Cache-Control", "no-store");


    // RECUPERAR REFRESH TOKEN DESDE LA COOKIE

    const refreshToken = req.cookies.refreshToken;


    // VALIDAR Y ROTAR REFRESH TOKEN

    const result = await refreshTokensService
        .rotateRefreshToken(refreshToken);


    if (!result) {

        clearRefreshCookie(res);

        return res.status(401).json({

            success: false,

            error: {

                code: "REFRESH_TOKEN_INVALIDO",

                message: "La sesión ha expirado o no es válida"

            }

        });

    }


    // RECUPERAR INFORMACION ACTUALIZADA DEL USUARIO

    const user = await authService.getAuthenticatedUser(
        result.userId
    );


    // GENERAR NUEVO ACCESS TOKEN

    const accessToken =
        authService.generateAccessToken(user);


    // ENVIAR NUEVO REFRESH TOKEN

    setRefreshCookie(

        res,

        result.refreshToken,

        result.expiresAt

    );


    // DEVOLVER NUEVO ACCESS TOKEN

    return res.status(200).json({

        success: true,

        token: accessToken

    });

}

// ======================================================
// REGISTRAR USUARIO
// ======================================================

async function register(req, res) {

    const user = await authService.register(
        req.body
    );

    return res.status(201).json({

        success: true,

        message: "Usuario registrado exitosamente",

        data: user

    });

}

// ======================================================
// OBTENER USUARIO AUTENTICADO
// ======================================================

async function me(req, res) {

    const userId = req.user.sub;

    const user = await authService.getAuthenticatedUser(
        userId
    );

    return res.status(200).json({

        success: true,

        data: user

    });

}

// ======================================================
// CERRAR SESION
// ======================================================

async function logout(req, res) {

    const refreshToken = req.cookies.refreshToken;


    // REVOCAR SESION EN POSTGRESQL

    await refreshTokensService.revokeRefreshToken(
        refreshToken
    );


    // ELIMINAR COOKIE DEL NAVEGADOR

    clearRefreshCookie(res);


    res.set("Cache-Control", "no-store");


    return res.status(200).json({

        success: true,

        message: "Sesion cerrada correctamente"

    });

}

// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    login,

    register,

    me,

    refresh,

    logout

};