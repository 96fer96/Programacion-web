// ======================================================
// CLIENTE API DEL CARRITO PERSISTENTE
// ======================================================

import { apiRequest } from "./http";


function authHeaders(token) {

    return {

        Authorization: `Bearer ${token}`

    };

}


// OBTENER CARRITO DEL USUARIO

export async function fetchCart(token) {

    const response = await apiRequest("/api/cart", {

        method: "GET",

        headers: authHeaders(token)

    });

    return response.data;

}


// AGREGAR PRODUCTO AL CARRITO

export async function addCartItem(token, productId, quantity = 1) {

    const response = await apiRequest("/api/cart/items", {

        method: "POST",

        headers: authHeaders(token),

        body: JSON.stringify({
            productId,
            quantity
        })

    });

    return response.data;

}


// ACTUALIZAR CANTIDAD DE UN PRODUCTO

export async function updateCartItemQuantity(token, productId, quantity) {

    const response = await apiRequest(`/api/cart/items/${productId}`, {

        method: "PATCH",

        headers: authHeaders(token),

        body: JSON.stringify({
            quantity
        })

    });

    return response.data;

}


// ELIMINAR UN PRODUCTO DEL CARRITO

export async function removeCartItem(token, productId) {

    const response = await apiRequest(`/api/cart/items/${productId}`, {

        method: "DELETE",

        headers: authHeaders(token)

    });

    return response.data;

}


// VACIAR CARRITO

export async function clearUserCart(token) {

    const response = await apiRequest("/api/cart", {

        method: "DELETE",

        headers: authHeaders(token)

    });

    return response.data;

}
