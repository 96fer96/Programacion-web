// ======================================================
// COMUNICACION CON LA API REST DE AUTENTICACION
// ======================================================

import { apiRequest } from "./http";


// ======================================================
// CONTROL DE CONCURRENCIA
// ======================================================

let refreshPromise = null;


async function withAuthLock(operation) {

    return navigator.locks.request(

        "proyectoexpress-auth",

        operation

    );

}


// ======================================================
// REGISTRAR USUARIO
// ======================================================

export async function registerUser(userData) {

    const response = await apiRequest(

        "/api/auth/register",

        {
            method: "POST",

            sameOrigin: true,

            body: JSON.stringify(userData)
        }

    );

    return response.data;

}


// ======================================================
// INICIAR SESION
// ======================================================

export async function loginUser(credentials) {

    return withAuthLock(async () => {

        const response = await apiRequest(

            "/api/auth/login",

            {
                method: "POST",

                sameOrigin: true,

                credentials: "include",

                body: JSON.stringify(credentials)
            }

        );

        return response.token;

    });

}


// ======================================================
// RECUPERAR USUARIO AUTENTICADO
// ======================================================

export async function getAuthenticatedUser(token) {

    const response = await apiRequest(

        "/api/auth/me",

        {
            method: "GET",

            sameOrigin: true,

            headers: {

                Authorization: `Bearer ${token}`

            }
        }

    );

    return response.data;

}


// ======================================================
// RENOVAR ACCESS TOKEN
// ======================================================

export function refreshAccessToken() {

    if (!refreshPromise) {

        refreshPromise = withAuthLock(async () => {

            const response = await apiRequest(

                "/api/auth/refresh",

                {
                    method: "POST",

                    sameOrigin: true,

                    credentials: "include"
                }

            );

            return response.token;

        }).finally(() => {

            refreshPromise = null;

        });

    }

    return refreshPromise;

}


// ======================================================
// CERRAR SESION
// ======================================================

export async function logoutUser() {

    return withAuthLock(() =>

        apiRequest(

            "/api/auth/logout",

            {
                method: "POST",

                sameOrigin: true,

                credentials: "include"
            }

        )

    );

}