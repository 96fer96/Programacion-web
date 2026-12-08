// ======================================================
// RUTAS REST DE CATEGORIAS
// ======================================================

const express = require("express");

const router = express.Router();

const categoriesApiController = require(
    "../../controller/categories.api.controller"
);


// IMPORTAR MIDDLEWARES DE AUTENTICACION
// Y AUTORIZACION
const {
    requireAdmin
} = require(
    "../../middleware/requireAdmin.middleware.js"
);

const {
    verifyToken
} = require(
    "../../middleware/verifyToken.middleware.js"
);


// ======================================================
// RUTAS PUBLICAS
// ======================================================

router.get(
    "/",
    categoriesApiController.getAll
);

router.get(
    "/:id",
    categoriesApiController.getById
);


// ======================================================
// RUTAS ADMINISTRATIVAS
// ======================================================

router.post(

    "/",

    verifyToken,

    requireAdmin,

    categoriesApiController.create

);


router.put(

    "/:id",

    verifyToken,

    requireAdmin,

    categoriesApiController.update

);


router.delete(

    "/:id",

    verifyToken,

    requireAdmin,

    categoriesApiController.remove

);


module.exports = router;