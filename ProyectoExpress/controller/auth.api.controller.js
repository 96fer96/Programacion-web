// ======================================================
// CONTROLADOR REST DE AUTENTICACION
// ======================================================

const authService = require(
    "../services/auth.service.js"
);


// ======================================================
// LOGIN
// ======================================================

async function login(req, res) {

    const result = await authService.login(
        req.body
    );


    // CREDENCIALES INVALIDAS

    if (!result.success) {

        return res.status(401).json({

            success: false,

            error: {

                code: result.error,

                message: "Email o contraseña incorrectos"

            }

        });

    }


    // AUTENTICACION EXITOSA

    return res.status(200).json({

        success: true,

        token: result.token

    });

}

// ======================================================
// REGISTRAR USUARIO
// ======================================================

async function register(req, res) {

    const user = await authService.register(
        req.body
    );

    return res.status(201).json({

        success: true,

        message: "Usuario registrado exitosamente",

        data: user

    });

}

// ======================================================
// OBTENER USUARIO AUTENTICADO
// ======================================================

async function me(req, res) {

    const userId = req.user.sub;

    const user = await authService.getAuthenticatedUser(
        userId
    );

    return res.status(200).json({

        success: true,

        data: user

    });

}

// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    login,

    register,

    me

};