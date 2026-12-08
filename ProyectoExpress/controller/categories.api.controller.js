// ======================================================
// CONTROLADOR REST DE CATEGORIAS
// ======================================================

const categoriesService = require(
    "../services/categories.pg.service"
);


// VALIDAR IDENTIFICADOR

function validateId(id) {

    const categoryId = categoriesService.normalizeId(id);

    if (categoryId === null) {

        const error = new Error(
            "Identificador de categoria invalido"
        );

        error.statusCode = 400;

        throw error;

    }

    return categoryId;

}


// VERIFICAR EXISTENCIA

function checkExistence(category) {

    if (!category) {

        const error = new Error(
            "Categoria no encontrada"
        );

        error.statusCode = 404;

        throw error;

    }

}


// OBTENER TODAS LAS CATEGORIAS

async function getAll(req, res) {

    const categories = await categoriesService.getAll();

    return res.status(200).json({

        success: true,

        data: categories

    });

}


// OBTENER CATEGORIA POR ID

async function getById(req, res) {

    const categoryId = validateId(req.params.id);

    const category = await categoriesService.getById(
        categoryId
    );

    checkExistence(category);

    return res.status(200).json({

        success: true,

        data: category

    });

}


// CREAR CATEGORIA

async function create(req, res) {

    const category = await categoriesService.create(
        req.body
    );

    return res.status(201).json({

        success: true,

        message: "Categoria creada exitosamente",

        data: category

    });

}


// ACTUALIZAR CATEGORIA

async function update(req, res) {

    const categoryId = validateId(req.params.id);

    const category = await categoriesService.update(

        categoryId,

        req.body

    );

    checkExistence(category);

    return res.status(200).json({

        success: true,

        message: "Categoria actualizada exitosamente",

        data: category

    });

}


// ELIMINAR CATEGORIA

async function remove(req, res) {

    const categoryId = validateId(req.params.id);

    const category = await categoriesService.remove(
        categoryId
    );

    checkExistence(category);

    return res.status(200).json({

        success: true,

        message: "Categoria eliminada exitosamente",

        data: category

    });

}


// EXPORTACIONES

module.exports = {

    getAll,
    getById,
    create,
    update,
    remove

};