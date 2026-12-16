const express = require("express");

const router = express.Router();


// ROUTERS

const authApiRoutes = require(
    "./api/auth.api.routes"
);

const productsApiRoutes = require(
    "./api/products.api.routes"
);

const categoriesApiRoutes = require(
    "./api/categories.api.routes"
);

const cartApiRoutes = require("./api/cart.api.routes");

// MIDDLEWARES

const {
    apiNotFound,
    apiErrorHandler
} = require("../middleware/apiError.middleware");


// REGISTRO DE ROUTERS

router.use("/auth", authApiRoutes);

router.use("/products", productsApiRoutes);

router.use("/categories", categoriesApiRoutes);

router.use("/cart", cartApiRoutes);

// MANEJO DE ERRORES

router.use(apiNotFound);

router.use(apiErrorHandler);


module.exports = router;