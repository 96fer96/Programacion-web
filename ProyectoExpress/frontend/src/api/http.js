// ======================================================
// CLIENTE HTTP DE LA API REST
// ======================================================

const API_URL = import.meta.env.VITE_API_URL;


// ======================================================
// FUNCION GENERAL PARA SOLICITUDES HTTP
// ======================================================

export async function apiRequest(endpoint, options = {}) {

    const response = await fetch(

        `${API_URL}${endpoint}`,

        {

            ...options,

            headers: {

                "Content-Type": "application/json",

                ...options.headers

            }

        }

    );


    // Procesar la respuesta del servidor.

    const data = await response.json();


    // Verificar si la solicitud fue exitosa.

    if (!response.ok) {

        const error = new Error(

            data.error?.message ||

            data.message ||

            `Error HTTP ${response.status}`

        );

        error.status = response.status;

        throw error;

    }


    return data;

}