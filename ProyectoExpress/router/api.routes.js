const express =
    require("express");

const router =
    express.Router();

const authApiRoutes =
    require(
        "./api/auth.api.routes.js"
    );

const productsApiRoutes =
    require(
        "./api/products.api.routes.js"
    );

// Middlewares especializados en el manejo de errores REST.

const {
    apiNotFound,
    apiErrorHandler
} = require("../middleware/apiError.middleware");

router.use(
    "/auth",
    authApiRoutes
);

router.use(
    "/products",
    productsApiRoutes
);

// ======================================================
// MANEJO DE ERRORES DE LA API REST
// ======================================================

// Si ninguna ruta anterior procesó la solicitud, se retorna un error 404 mediante JSON.

router.use(apiNotFound);

// Procesamiento centralizado de excepciones producidas dentro de la API REST.

router.use(apiErrorHandler);

module.exports =
    router;