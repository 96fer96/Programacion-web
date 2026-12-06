//Importo el módulo express para poder crear la aplicación web y definir rutas, middleware y otras configuraciones.
const express = require("express");

const path = require("path");

require("dotenv").config();

//express() sirve para crear una instancia de la aplicación Express, que es un objeto que representa la aplicación web y permite 
// definir rutas, middleware y otras configuraciones. A diferencia de require("express"), que solo importa el módulo de Express, 
// express() crea una instancia específica de la aplicación que se puede configurar y ejecutar.
const app = express();

// Se obtiene el puerto desde las variables de entorno. Si no existe un puerto configurado, se utiliza 3000
// como valor predeterminado para desarrollo local.
const port = Number(process.env.PORT || 3000);

// Permite identificar si la aplicación está ejecutándose en un entorno de producción.
const isProduction = process.env.NODE_ENV === "production";

// En producción, Express se ejecutará detrás del proxy inverso proporcionado por Render. Esta configuración
// permite reconocer correctamente información de las solicitudes reenviadas por dicho proxy, incluyendo el
// protocolo HTTPS original.
if (isProduction) {

    app.set("trust proxy", 1);

}

const router = require("./router/router.js");

const session = require("express-session");

const viewDataMiddleware = require("./middleware/viewdata.middleware.js");

const {
    viewLocals
} = require(
    "./middleware/viewLocals.middleware.js"
);

app.set("view engine", "ejs");

const expressLayouts = require("express-ejs-layouts");

// Importo la función encargada de inicializar la estructura de la base de datos.
// Al ejecutarse, crea las tablas necesarias solo si todavía no existen.
const { initDatabase } = require("./database/init.database.js");

// Importo el módulo cors para habilitar el intercambio de recursos entre diferentes orígenes (CORS) en la aplicación Express.
const cors =
    require("cors");

// Utilizo express-ejs-layouts para definir una estructura común para las vistas de la aplicación.
app.use(expressLayouts);

//Cada vez que se renderice una vista EJS, se envuelve por defecto con el layout principal definido en layouts/main.ejs. 
//Esto permite mantener una apariencia consistente en todas las páginas de la aplicación.
app.set(
    "layout",
    "layouts/main"
);

//asocio la constante con la ruta de la carpeta public, esta diciendo: “Para las peticiones que comiencen desde /,
//utilizá los archivos estáticos que se encuentran dentro de la carpeta assets.”
app.use(
    express.static(
        path.join(__dirname, "assets")
    )
);

//Esta línea de código configura un middleware en la aplicación Express para procesar datos enviados a través de
// formularios HTML utilizando el método POST.
//El middleware express.urlencoded() se utiliza para analizar los datos codificados en la URL 
// (application/x-www-form-urlencoded) que se envían desde un formulario HTML.
//La opción extended: true permite analizar datos complejos, como objetos y matrices, en lugar de solo cadenas simples.
app.use(
    express.urlencoded({
        extended: true
    })
);

/*
El siguiente middleware se encarga de gestionar las sesiones de usuario en la aplicación Express. A su vez, la misma es instanciada
para gestionar los datos de sesión de los usuarios que se conectan a través del servidor WebSocket y que se encuentran logueados 
en la aplicación web. Esto permite mantener la información de sesión de manera consistente entre las solicitudes HTTP y las 
conexiones WebSocket.
*/
const sessionMiddleware =
    session({

        secret:
            process.env.SESSION_SECRET,

        resave:
            false,

        saveUninitialized:
            false,

        cookie: {

                    // Impide acceder a la cookie mediante JavaScript.
                    httpOnly: true,

                    // En producción, la cookie solo se transmite mediante una conexión HTTPS.
                    secure: isProduction,

                    // Restringe determinados envíos de cookies en solicitudes iniciadas desde otros sitios.
                    sameSite: "lax",

                    // Duración de la cookie: una hora.
                    maxAge: 1000 * 60 * 60

                }
    });

app.use(
    sessionMiddleware
);

//Middleware para pasar información a todas las vistas sobre la autenticación del usuario, su rol y su estado de inicio de sesión.
app.use(viewLocals);

//Implementación de CORS (Cross-Origin Resource Sharing) para permitir solicitudes desde diferentes orígenes.
app.use(
    cors()
);

// Middleware para procesar solicitudes con cuerpo en formato JSON
app.use(
    express.json()
);

// Middleware para pasar información al carrito y al usuario logueado a todas las vistas
app.use(viewDataMiddleware.showCartAndUser);

// Endpoint de verificación del estado del servidor. Permite comprobar que el backend se encuentra
// disponible y procesando solicitudes HTTP.
app.get("/api/health", (req, res) => {

    res.status(200).json({

        status: "ok"

    });

});

//asocio la constante con la ruta raiz, esta diciendo: “Para las peticiones que comiencen desde /,
//utilizá las rutas definidas dentro de router.”
app.use("/", router);

initDatabase();

// Inicia el servidor HTTP utilizando el puerto configurado para el entorno de ejecución.
// 0.0.0.0 permite escuchar en todas las interfaces IPv4 disponibles, necesario para el despliegue en plataformas
// como Render.
const server = app.listen(port, "0.0.0.0", () => {

    console.log(
        `Servidor iniciado en el puerto ${port}`
    );

    console.log(
        `Entorno: ${process.env.NODE_ENV || "development"}`
    );

});

const { createWebSocketServer } = require("./websocket/server.websocket.js");

//crea un servidor WebSocket utilizando la función createWebSocketServer y lo asocia con el servidor HTTP existente.
const wss = createWebSocketServer(server, sessionMiddleware);

