// ======================================================
// SERVICIO DE PRODUCTOS - POSTGRESQL
// ======================================================

const productsModel = require("../model/products.pg.model");


// ======================================================
// NORMALIZAR IDENTIFICADORES
// ======================================================

function normalizeId(id) {

    const normalizedId = Number(id);

    if (

        !Number.isSafeInteger(normalizedId)

        ||

        normalizedId <= 0

        ||

        normalizedId > 2147483647

    ) {

        return null;

    }

    return normalizedId;

}


// ======================================================
// LISTAR PRODUCTOS
// ======================================================

async function list(category, query, order) {

    let products;


    // ======================================================
    // SELECCION DE PRODUCTOS
    // ======================================================

    // Si existe una busqueda.

    if (query) {

        products = await productsModel.search(query);

    }


    // Si existe una categoria.

    else if (category) {

        products = await productsModel.getByCategory(
            category
        );

    }


    // Si no existen filtros.

    else {

        products = await productsModel.getAll();

    }


    // ======================================================
    // ORDENAMIENTO
    // ======================================================

    if (order === "price_asc") {

        products = [...products].sort(

            (a, b) => Number(a.price) - Number(b.price)

        );

    }

    else if (order === "price_desc") {

        products = [...products].sort(

            (a, b) => Number(b.price) - Number(a.price)

        );

    }


    return products;

}


// ======================================================
// OBTENER PRODUCTO POR ID
// ======================================================

async function getProductById(id) {

    return await productsModel.getById(id);

}

// ======================================================
// CREAR PRODUCTO
// ======================================================

async function create(product) {

    const validatedProduct = validateProduct(
        product
    );

    try {

        return await productsModel.create(
            validatedProduct
        );

    } catch (error) {

        handlePersistenceError(error);

    }

}

// ======================================================
// ACTUALIZAR PRODUCTO
// ======================================================

async function update(id, product) {

    const validatedProduct = validateProduct(
        product
    );

    try {

        return await productsModel.update(
            id,
            validatedProduct
        );

    } catch (error) {

        handlePersistenceError(error);

    }

}

// ======================================================
// ELIMINAR PRODUCTO
// ======================================================

async function remove(id) {

    return await productsModel.remove(id);

}

// ======================================================
// GENERAR ERROR DE VALIDACION
// ======================================================

function validationError(message) {

    const error = new Error(message);

    error.statusCode = 400;

    return error;

}

// ======================================================
// VALIDAR DATOS DEL PRODUCTO
// ======================================================

function validateProduct(product) {

    if (
        !product ||
        typeof product !== "object" ||
        Array.isArray(product)
    ) {

        throw validationError(
            "Datos del producto invalidos"
        );

    }


    // IDENTIFICADOR DE CATEGORIA

    const categoryId = normalizeId(
        product.category_id
    );

    if (categoryId === null) {

        throw validationError(
            "La categoria es invalida"
        );

    }


    // NOMBRE

    if (

        typeof product.name !== "string" ||

        product.name.trim().length === 0 ||

        product.name.trim().length > 150

    ) {

        throw validationError(
            "El nombre del producto es invalido"
        );

    }


    // PRECIO

    const price = Number(product.price);

    if (

        product.price === undefined ||

        product.price === null ||

        String(product.price).trim() === "" ||

        !["number", "string"].includes(
            typeof product.price
        ) ||

        !/^\d+(\.\d{1,2})?$/.test(
            String(product.price).trim()
        ) ||

        !Number.isFinite(price) ||

        price < 0 ||

        price > 9999999999.99

    ) {

        throw validationError(
            "El precio del producto es invalido"
        );

    }


    // STOCK

    const stock = Number(product.stock);

    if (

        product.stock === undefined ||

        product.stock === null ||

        String(product.stock).trim() === "" ||

        !["number", "string"].includes(
            typeof product.stock
        ) ||

        !Number.isInteger(stock) ||

        stock < 0 ||

        stock > 2147483647

    ) {

        throw validationError(
            "El stock debe ser un entero no negativo"
        );

    }


    // DESCRIPCION

    if (

        product.description != null &&

        typeof product.description !== "string"

    ) {

        throw validationError(
            "La descripcion es invalida"
        );

    }


    // IMAGEN

    if (

        product.image != null &&

        typeof product.image !== "string"

    ) {

        throw validationError(
            "La imagen es invalida"
        );

    }


    // OBJETO NORMALIZADO

    return {

        category_id: categoryId,

        name: product.name.trim(),

        description: product.description ?? null,

        price: price.toFixed(2),

        stock: stock,

        image: product.image ?? null

    };

}

// ======================================================
// MANEJO DE ERRORES DE PERSISTENCIA
// ======================================================

function handlePersistenceError(error) {

    // Violacion de clave foranea.

    if (error.code === "23503") {

        throw validationError(
            "La categoria seleccionada no existe"
        );

    }

    // Propagar otros errores al middleware centralizado.

    throw error;

}

module.exports = {

    normalizeId,

    list,

    getProductById,

    create,

    update,

    remove

};