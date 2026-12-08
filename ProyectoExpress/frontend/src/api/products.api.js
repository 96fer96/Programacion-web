// ======================================================
// COMUNICACION CON LA API REST DE PRODUCTOS
// ======================================================

import { apiRequest } from "./http";


// OBTENER TODOS LOS PRODUCTOS

export async function getProducts() {

    const response = await apiRequest(
        "/api/products"
    );

    return response.data;

}


// OBTENER PRODUCTO POR ID

export async function getProductById(id) {

    const response = await apiRequest(
        `/api/products/${id}`
    );

    return response.data;

}