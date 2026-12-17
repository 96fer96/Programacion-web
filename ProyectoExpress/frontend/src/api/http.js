// ======================================================
// CLIENTE HTTP DE LA API REST
// ======================================================

const API_URL = import.meta.env.VITE_API_URL;


export async function apiRequest(endpoint, options = {}) {

    const {

        sameOrigin = false,

        ...fetchOptions

    } = options;


    // DETERMINAR DESTINO DE LA PETICION

    const url = sameOrigin

        ? endpoint

        : `${API_URL}${endpoint}`;


    // MOSTRAR DESTINO EN CONSOLA PARA DIAGNOSTICO

    console.log("Solicitud HTTP:", url);


    const response = await fetch(

        url,

        {

            ...fetchOptions,

            headers: {

                "Content-Type": "application/json",

                ...fetchOptions.headers

            }

        }

    );


    const data = await response.json();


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