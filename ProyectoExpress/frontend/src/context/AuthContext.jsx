// ======================================================
// CONTEXTO GLOBAL DE AUTENTICACION
// ======================================================

import {
    createContext,
    useState,
    useEffect,
    useContext,
    useRef
} from "react";

import {
    loginUser,
    getAuthenticatedUser,
    refreshAccessToken,
    logoutUser
} from "../api/auth.api";


// ======================================================
// CREAR CONTEXTO
// ======================================================

const AuthContext = createContext(null);


// ======================================================
// PROVEEDOR DEL CONTEXTO
// ======================================================

export function AuthProvider({ children }) {

    // ESTADOS

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(null);

    const [restoring, setRestoring] = useState(true);

    const [authError, setAuthError] = useState("");


    // CONTROL DE OPERACIONES ASINCRONICAS

    const authVersion = useRef(0);


    // ==================================================
    // RESTAURAR AUTENTICACION AL MONTAR EL COMPONENTE
    // ==================================================

    useEffect(() => {

        let active = true;

        async function restoreAuthentication() {

            try {

                // SOLICITAR NUEVO ACCESS TOKEN

                const accessToken =
                    await refreshAccessToken();


                // RECUPERAR IDENTIDAD DEL USUARIO

                const authenticatedUser =
                    await getAuthenticatedUser(accessToken);


                if (active) {

                    setToken(accessToken);

                    setUser(authenticatedUser);

                }

            } catch (error) {

                if (active) {

                    setToken(null);

                    setUser(null);

                    if (error.status !== 401) {

                        setAuthError(
                            "No se pudo recuperar la sesión."
                        );

                    }

                }

            } finally {

                if (active) {

                    setRestoring(false);

                }

            }

        }

        restoreAuthentication();


        return () => {

            active = false;

        };

    }, []);


    // ==================================================
    // INICIAR SESION
    // ==================================================

    async function login(credentials) {

        const version = ++authVersion.current;

        setAuthError("");


        const accessToken =
            await loginUser(credentials);


        const authenticatedUser =
            await getAuthenticatedUser(accessToken);


        if (version === authVersion.current) {

            setToken(accessToken);

            setUser(authenticatedUser);

        }


        return authenticatedUser;

    }


    // ==================================================
    // CERRAR SESION
    // ==================================================

    async function logout() {

        ++authVersion.current;

        setAuthError("");

        try {

            // REVOCAR REFRESH TOKEN EN EL BACKEND

            await logoutUser();


            // LIMPIAR ESTADO LOCAL

            setToken(null);

            setUser(null);

        } catch (error) {

            setAuthError(
                "No se pudo cerrar la sesión en el servidor. Reintente."
            );

        }

    }


    // ==================================================
    // RENOVAR ACCESS TOKEN AUTOMATICAMENTE
    // ==================================================

    useEffect(() => {

        if (!token || !user) {

            return;

        }

        let active = true;

        const version = authVersion.current;


        // RECUPERAR PAYLOAD DEL JWT

        const payload = JSON.parse(

            atob(

                token.split(".")[1]

                    .replace(/-/g, "+")

                    .replace(/_/g, "/")

            )

        );


        // CALCULAR TIEMPO RESTANTE

        const remainingTime =
            payload.exp * 1000 - Date.now();


        // RENOVAR 30 SEGUNDOS ANTES DE EXPIRAR

        const refreshTime = Math.max(

            0,

            remainingTime - 30000

        );


        const timeout = setTimeout(async () => {

            try {

                const newAccessToken =
                    await refreshAccessToken();


                const authenticatedUser =
                    await getAuthenticatedUser(newAccessToken);


                if (
                    active &&
                    version === authVersion.current
                ) {

                    // EVITAR CAMBIOS INVOLUNTARIOS DE CUENTA
                    // SI OTRA PESTAÑA INICIO SESION CON OTRO USUARIO

                    if (
                        String(authenticatedUser.id) !==
                        String(user.id)
                    ) {

                        setToken(null);

                        setUser(null);

                        setAuthError(
                            "La identidad de la sesión cambió."
                        );

                        return;

                    }

                    setToken(newAccessToken);

                    setUser(authenticatedUser);

                }

            } catch (error) {

                if (
                    active &&
                    version === authVersion.current
                ) {

                    setToken(null);

                    setUser(null);

                    if (error.status !== 401) {

                        setAuthError(
                            "No se pudo renovar la autenticación."
                        );

                    }

                }

            }

        }, refreshTime);


        // LIMPIAR EFECTO ANTERIOR

        return () => {

            active = false;

            clearTimeout(timeout);

        };

    }, [token, user]);


    // ==================================================
    // VALORES DEL CONTEXTO
    // ==================================================

    const contextValue = {

        user,

        token,

        login,

        logout,

        restoring,

        isAuthenticated: Boolean(user && token),

        isAdmin: user?.role === "admin"

    };


    // ==================================================
    // PROVEER CONTEXTO
    // ==================================================

    return (

        <AuthContext.Provider value={contextValue}>

            {authError && (

                <p role="alert">
                    {authError}
                </p>

            )}

            {restoring ? (

                <p>Recuperando sesión...</p>

            ) : (

                children

            )}

        </AuthContext.Provider>

    );

}


// ======================================================
// CUSTOM HOOK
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