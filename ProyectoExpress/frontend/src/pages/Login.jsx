// ======================================================
// PAGINA DE INICIO DE SESION
// ======================================================

import { useState } from "react";

import {
    Link,
    useNavigate,
    Navigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";


export default function Login() {

    // ESTADOS DEL FORMULARIO

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState(null);


    // CONTEXTO DE AUTENTICACION

    const { login, isAuthenticated } = useAuth();

    const navigate = useNavigate();


    // PROCESAR FORMULARIO

    async function handleSubmit(event) {

        event.preventDefault();

        setError(null);

        setLoading(true);

        try {

            await login({

                email,

                password

            });

            navigate("/", { replace: true });

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }

    }


    // EVITAR LOGIN SI YA ESTA AUTENTICADO

    if (isAuthenticated) {

        return <Navigate to="/" replace />;

    }


    return (

        <main className="auth-page">

            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >

                <h1>Iniciar sesión</h1>

                <label htmlFor="email">

                    Correo electrónico

                </label>

                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={event =>
                        setEmail(event.target.value)
                    }
                    autoComplete="email"
                    required
                />


                <label htmlFor="password">

                    Contraseña

                </label>

                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={event =>
                        setPassword(event.target.value)
                    }
                    autoComplete="current-password"
                    required
                />


                {error && (

                    <p className="error-message">

                        {error}

                    </p>

                )}


                <button
                    type="submit"
                    disabled={loading}
                >

                    {loading
                        ? "Iniciando sesión..."
                        : "Ingresar"}

                </button>


                <p>

                    ¿No tenés una cuenta?

                    {" "}

                    <Link to="/register">

                        Registrarse

                    </Link>

                </p>

            </form>

        </main>

    );

}