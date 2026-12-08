// ======================================================
// COMUNICACION CON LA API REST DE CATEGORIAS
// ======================================================

import { apiRequest } from "./http";


// OBTENER TODAS LAS CATEGORIAS

export async function getCategories() {

    const response = await apiRequest(
        "/api/categories"
    );

    return response.data;

}


// OBTENER CATEGORIA POR ID

export async function getCategoryById(id) {

    const response = await apiRequest(
        `/api/categories/${id}`
    );

    return response.data;

}