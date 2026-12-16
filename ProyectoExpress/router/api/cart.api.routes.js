// ======================================================
// RUTAS API REST DEL CARRITO
// ======================================================

const express = require("express");

const router = express.Router();

const cartController = require("../../controller/cart.api.controller");

const { verifyToken } = require("../../middleware/verifyToken.middleware");


// TODAS LAS RUTAS DEL CARRITO REQUIEREN JWT VALIDO

router.use(verifyToken);


router.get("/", cartController.getCart);

router.post("/items", cartController.addItem);

router.patch("/items/:productId", cartController.updateItem);

router.delete("/items/:productId", cartController.removeItem);

router.delete("/", cartController.clearCart);


module.exports = router;
