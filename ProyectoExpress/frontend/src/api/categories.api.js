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


// CREAR CATEGORIA

export async function createCategory(category, token) {

    const response = await apiRequest(
        "/api/categories",
        {
            method: "POST",

            headers: {
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify(category)
        }
    );

    return response.data;

}


// ACTUALIZAR CATEGORIA

export async function updateCategory(id, category, token) {

    const response = await apiRequest(
        `/api/categories/${id}`,
        {
            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify(category)
        }
    );

    return response.data;

}


// ELIMINAR CATEGORIA

export async function deleteCategory(id, token) {

    return await apiRequest(
        `/api/categories/${id}`,
        {
            method: "DELETE",

            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

}