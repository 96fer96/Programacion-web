const express = require("express");

const router = express.Router();

// ROUTERS

const apiRoutes = require("./api.routes");


// API REST

router.use("/api", apiRoutes);


module.exports = router;