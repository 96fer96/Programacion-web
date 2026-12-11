// ======================================================
// CONTEXTO GLOBAL DE AUTENTICACION
// ======================================================

import {
    createContext,
    useState,
    useEffect,
    useContext
} from "react";

import {
    loginUser,
    getAuthenticatedUser
} from "../api/auth.api";


// CREAR CONTEXTO

const AuthContext = createContext(null);


// ======================================================
// PROVEEDOR DEL CONTEXTO
// ======================================================

export function AuthProvider({ children }) {

    // ESTADO DE AUTENTICACION

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(null);


    // ==================================================
    // INICIAR SESION
    // ==================================================

    async function login(credentials) {

        // RECUPERAR TOKEN DESDE EXPRESS

        const accessToken = await loginUser(
            credentials
        );


        // RECUPERAR INFORMACION DEL USUARIO

        const authenticatedUser =
            await getAuthenticatedUser(accessToken);


        // ACTUALIZAR ESTADO GLOBAL

        setToken(accessToken);

        setUser(authenticatedUser);

        return authenticatedUser;

    }


    // ==================================================
    // CERRAR SESION
    // ==================================================

    function logout() {

        setToken(null);

        setUser(null);

    }


    // ==================================================
    // CONTROLAR EXPIRACION DEL TOKEN
    // ==================================================

    useEffect(() => {

        if (!token) {

            return;

        }

        // DURACION RESTANTE DEL TOKEN

        const payload = JSON.parse(
            atob(
                token.split(".")[1]
                    .replace(/-/g, "+")
                    .replace(/_/g, "/")
            )
        );

        const remainingTime =
            payload.exp * 1000 - Date.now();


        // CERRAR SESION CUANDO EXPIRE

        const timeout = setTimeout(() => {

            setToken(null);

            setUser(null);

        }, Math.max(0, remainingTime));


        // LIMPIAR TEMPORIZADOR ANTERIOR

        return () => {

            clearTimeout(timeout);

        };

    }, [token]);


    // ==================================================
    // VALORES COMPARTIDOS
    // ==================================================

    const value = {

        user,

        token,

        isAuthenticated: Boolean(user && token),

        login,

        logout

    };


    return (

        <AuthContext.Provider value={value}>

            {children}

        </AuthContext.Provider>

    );

}


// ======================================================
// HOOK PERSONALIZADO DE AUTENTICACION
// ======================================================

export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {

        throw new Error(
            "useAuth debe utilizarse dentro de AuthProvider"
        );

    }

    return context;

}