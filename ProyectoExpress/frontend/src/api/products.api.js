// ======================================================
// COMUNICACION CON LA API REST DE PRODUCTOS
// ======================================================

import { apiRequest } from "./http";


// OBTENER PRODUCTOS CON FILTROS OPCIONALES

export async function getProducts({

    category = "",

    query = "",

    order = ""

} = {}) {

    const params = new URLSearchParams();

    if (category) {

        params.set("category", category);

    }

    if (query) {

        params.set("query", query);

    }

    if (order) {

        params.set("order", order);

    }


    const queryString = params.toString();

    const endpoint = queryString

        ? `/api/products?${queryString}`

        : "/api/products";


    const response = await apiRequest(endpoint);

    return response.data;

}


// OBTENER PRODUCTO POR ID

export async function getProductById(id) {

    const response = await apiRequest(
        `/api/products/${id}`
    );

    return response.data;

}