// ======================================================
// COMUNICACION CON LA API REST DE AUTENTICACION
// ======================================================

import { apiRequest } from "./http";


// REGISTRAR USUARIO

export async function registerUser(userData) {

    const response = await apiRequest(
        "/api/auth/register",
        {
            method: "POST",

            body: JSON.stringify(userData)
        }
    );

    return response.data;

}


// INICIAR SESION

export async function loginUser(credentials) {

    const response = await apiRequest(
        "/api/auth/login",
        {
            method: "POST",

            body: JSON.stringify(credentials)
        }
    );

    return response.token;

}


// RECUPERAR USUARIO AUTENTICADO

export async function getAuthenticatedUser(token) {

    const response = await apiRequest(
        "/api/auth/me",
        {
            method: "GET",

            headers: {

                Authorization: `Bearer ${token}`

            }
        }
    );

    return response.data;

}