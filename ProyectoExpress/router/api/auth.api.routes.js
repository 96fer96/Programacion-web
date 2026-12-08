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

router.post(
    "/login",
    authApiController.login
);

// REGISTRO DE USUARIOS

router.post(
    "/register",
    authApiController.register
);

// INFORMACION DEL USUARIO AUTENTICADO

router.get(
    "/me",
    verifyToken,
    authApiController.me
);

module.exports =
    router;