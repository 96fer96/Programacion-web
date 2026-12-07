// ======================================================
// MIDDLEWARE DE MANEJO DE ERRORES REST
// ======================================================


// Middleware encargado de responder cuando una solicitud no coincide con ningún endpoint de la API REST.

function apiNotFound(req, res) {

    return res.status(404).json({

        success: false,

        error: {

            code: "NOT_FOUND",

            message: "El recurso solicitado no existe"

        }

    });

}


// Middleware encargado de procesar las excepciones producidas durante la ejecución de la API REST.

function apiErrorHandler(err, req, res, next) {

    // Si la respuesta ya comenzó a enviarse,
    // se delega el error a Express.

    if (res.headersSent) {

        return next(err);

    }


    // Se registra el error en la consola del backend.

    console.error(err);


    // Se recupera el código de estado asociado al error. Si no existe uno válido, se utiliza el código 500.

    const status = err.statusCode || err.status;

    const statusCode =
        Number.isInteger(status) &&
        status >= 400 &&
        status <= 599
            ? status
            : 500;


    // Los detalles de errores internos no deben exponerse públicamente al cliente.

    const message = statusCode >= 500
        ? "Error interno del servidor"
        : err.message || "Solicitud inválida";


    return res.status(statusCode).json({

        success: false,

        error: {

            code: statusCode >= 500
                ? "INTERNAL_SERVER_ERROR"
                : "REQUEST_ERROR",

            message: message

        }

    });

}


module.exports = {

    apiNotFound,

    apiErrorHandler

};