function verifyOrigin(req, res, next) {

    const allowedOrigins = [

        process.env.FRONTEND_URL,

        ...(process.env.NODE_ENV !== "production"

            ? ["http://localhost:5173"]

            : [])

    ].filter(Boolean);


    const origin = req.get("Origin");


    if (!origin || !allowedOrigins.includes(origin)) {

        return res.status(403).json({

            success: false,

            error: {

                code: "ORIGIN_NOT_ALLOWED",

                message: "Origen no autorizado"

            }

        });

    }

    next();

}


module.exports = { verifyOrigin };