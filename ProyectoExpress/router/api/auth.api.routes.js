const express =
    require(
        "express"
    );

const router =
    express.Router();

const authApiController =
    require(
        "../../controller/auth.api.controller.js"
    );

const {
    verifyToken
} = require(
    "../../middleware/verifyToken.middleware.js"
);

const { verifyOrigin } = require(
    "../../middleware/verifyOrigin.middleware"
);

// ======================================================
// RUTAS DE AUTENTICACION
// ======================================================

router.post(
    "/login",
    verifyOrigin,
    authApiController.login
);

// REGISTRO DE USUARIOS

router.post(
    "/register",
    verifyOrigin,
    authApiController.register
);

// RENOVACION DE REFRESH TOKEN

router.post(
    "/refresh",
    verifyOrigin,
    authApiController.refresh
);

// INFORMACION DEL USUARIO AUTENTICADO

router.get(
    "/me",
    verifyToken,
    authApiController.me
);

// CERRAR SESION

router.post(
    "/logout",
    verifyOrigin,
    authApiController.logout
);

module.exports =
    router;