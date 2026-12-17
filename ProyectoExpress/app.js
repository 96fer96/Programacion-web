// ======================================================
// CONFIGURACION DE VARIABLES DE ENTORNO
// ======================================================

require("dotenv").config();


// ======================================================
// IMPORTACION DE DEPENDENCIAS
// ======================================================

// Express permite crear la aplicación web, definir rutas
// y configurar los middlewares del servidor.

const express = require("express");

const path = require("path");

const cors = require("cors");

const cookieParser = require("cookie-parser");


// ======================================================
// IMPORTACION DE ROUTERS Y MIDDLEWARES
// ======================================================

const router = require("./router/router.js");

const {
    apiNotFound,
    apiErrorHandler
} = require("./middleware/apiError.middleware.js");


// ======================================================
// INICIALIZACION DE EXPRESS
// ======================================================

// Se crea una instancia de la aplicación Express.

const app = express();


// Se obtiene el puerto desde las variables de entorno.
// En desarrollo local se utiliza 3000 por defecto.

const port = Number(process.env.PORT || 3000);


// Permite identificar el entorno de ejecución.

const isProduction =
    process.env.NODE_ENV === "production";


// En producción, Express se ejecutará detrás del proxy
// inverso proporcionado por Render.

if (isProduction) {

    app.set("trust proxy", 1);

}


// Evitar exponer información innecesaria sobre Express.

app.disable("x-powered-by");


// ======================================================
// CONFIGURACION DE CORS
// ======================================================

// Durante el desarrollo se permite el origen de Vite.
// En producción se permite el dominio del frontend React.

const allowedOrigins = isProduction

    ? [process.env.FRONTEND_URL].filter(Boolean)

    : [
        "http://localhost:5173",
        process.env.FRONTEND_URL
    ].filter(Boolean);


app.use(

    cors({

        origin: allowedOrigins,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]

    })

);


// ======================================================
// RECURSOS ESTATICOS
// ======================================================

// Se conservan los recursos gráficos del ecommerce
// almacenados dentro de la carpeta assets.

app.use(

    express.static(

        path.join(__dirname, "assets")

    )

);


// ======================================================
// PROCESAMIENTO DE SOLICITUDES JSON
// ======================================================

// Permite interpretar los datos JSON enviados por React
// mediante las solicitudes a la API REST.

app.use(

    express.json({

        limit: "100kb"

    })

);


// ======================================================
// HEALTH CHECK
// ======================================================

// Endpoint destinado a verificar que el backend se
// encuentra disponible y procesando solicitudes HTTP.

app.get("/api/health", (req, res) => {

    return res.status(200).json({

        status: "ok"

    });

});

// ======================================================
// CONFIGURACION DE COOKIES
// ======================================================

// Permite interpretar las cookies enviadas por el cliente

app.use(cookieParser());


// ======================================================
// REGISTRO DEL ROUTER PRINCIPAL
// ======================================================

app.use("/", router);


// ======================================================
// MANEJO GLOBAL DE ERRORES
// ======================================================

// Procesamiento de solicitudes a recursos inexistentes.

app.use(apiNotFound);


// Procesamiento de excepciones generadas durante
// la ejecución de los middlewares y controladores.

app.use(apiErrorHandler);


// ======================================================
// INICIALIZACION DEL SERVIDOR HTTP
// ======================================================

// Se inicia el servidor HTTP utilizando el puerto
// correspondiente al entorno de ejecución.
//
// 0.0.0.0 permite escuchar en todas las interfaces IPv4,
// necesario para el despliegue en plataformas como Render.

const server = app.listen(port, "0.0.0.0", () => {

    console.log(

        `Servidor iniciado en el puerto ${port}`

    );

    console.log(

        `Entorno: ${process.env.NODE_ENV || "development"}`

    );

});


// ======================================================
// SERVIDOR WEBSOCKET
// ======================================================

// La variable server será utilizada posteriormente para vincular el nuevo servidor WebSocket autenticado mediante
// JWT e integrado con el carrito persistente PostgreSQL.
const { createWebSocketServer } = require("./websocket/server.websocket");

createWebSocketServer(server);