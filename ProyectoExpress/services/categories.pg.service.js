// ======================================================
// SERVICIO DE CATEGORIAS - POSTGRESQL
// ======================================================

const categoriesModel = require(
    "../model/categories.pg.model"
);


// GENERAR ERRORES

function createError(message, statusCode = 400) {

    const error = new Error(message);

    error.statusCode = statusCode;

    return error;

}


// NORMALIZAR IDENTIFICADORES

function normalizeId(id) {

    if (

        !["string", "number"].includes(typeof id) ||

        !/^\d+$/.test(String(id))

    ) {

        return null;

    }

    const normalizedId = Number(id);

    if (

        !Number.isSafeInteger(normalizedId) ||

        normalizedId <= 0 ||

        normalizedId > 2147483647

    ) {

        return null;

    }

    return normalizedId;

}


// VALIDAR CATEGORIA

function validateCategory(category) {

    if (

        !category ||

        typeof category !== "object" ||

        Array.isArray(category)

    ) {

        throw createError("Datos de categoria invalidos");

    }


    // Validar nombre

    if (

        typeof category.name !== "string" ||

        category.name.trim().length === 0 ||

        category.name.trim().length > 100

    ) {

        throw createError("Nombre de categoria invalido");

    }


    // Validar descripcion

    if (

        category.description != null &&

        typeof category.description !== "string"

    ) {

        throw createError("Descripcion invalida");

    }


    // Retornar datos normalizados

    return {

        name: category.name.trim(),

        description: category.description?.trim() ?? null

    };

}


// MANEJO DE ERRORES DE POSTGRESQL

function handlePersistenceError(error) {

    // Violacion de restriccion UNIQUE

    if (error.code === "23505") {

        throw createError(

            "Ya existe una categoria con ese nombre",

            409

        );

    }


    // Violacion de clave foranea

    if (error.code === "23503") {

        throw createError(

            "No se puede eliminar una categoria con productos asociados",

            409

        );

    }


    // Propagar cualquier otro error

    throw error;

}


// LISTAR CATEGORIAS

async function getAll() {

    return await categoriesModel.getAll();

}


// OBTENER CATEGORIA POR ID

async function getById(id) {

    return await categoriesModel.getById(id);

}


// CREAR CATEGORIA

async function create(category) {

    const validatedCategory = validateCategory(category);

    try {

        return await categoriesModel.create(
            validatedCategory
        );

    } catch (error) {

        handlePersistenceError(error);

    }

}


// ACTUALIZAR CATEGORIA

async function update(id, category) {

    const validatedCategory = validateCategory(category);

    try {

        return await categoriesModel.update(

            id,

            validatedCategory

        );

    } catch (error) {

        handlePersistenceError(error);

    }

}


// ELIMINAR CATEGORIA

async function remove(id) {

    try {

        return await categoriesModel.remove(id);

    } catch (error) {

        handlePersistenceError(error);

    }

}


// EXPORTACIONES

module.exports = {

    normalizeId,
    getAll,
    getById,
    create,
    update,
    remove

};