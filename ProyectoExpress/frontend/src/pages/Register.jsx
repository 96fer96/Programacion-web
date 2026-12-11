// ======================================================
// PAGINA DE REGISTRO DE USUARIOS
// ======================================================

import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import { registerUser } from "../api/auth.api";

import { useAuth } from "../context/AuthContext";


export default function Register() {

    // ESTADO DEL FORMULARIO

    const [form, setForm] = useState({

        username: "",

        name: "",

        email: "",

        password: ""

    });

    const [error, setError] = useState(null);

    const [loading, setLoading] = useState(false);

    const { isAuthenticated } = useAuth();

    const navigate = useNavigate();


    // ACTUALIZAR CAMPOS DEL FORMULARIO

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({

            ...previous,

            [name]: value

        }));

    }


    // PROCESAR REGISTRO

    async function handleSubmit(event) {

        event.preventDefault();

        setError(null);

        setLoading(true);

        try {

            await registerUser(form);

            navigate("/login", { replace: true });

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }

    }


    // EVITAR REGISTRO SI YA ESTA AUTENTICADO

    if (isAuthenticated) {

        return <Navigate to="/" replace />;

    }


    return (

        <main className="auth-page">

            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >

                <h1>Crear cuenta</h1>


                <label htmlFor="username">

                    Nombre de usuario

                </label>

                <input
                    id="username"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    minLength={3}
                    maxLength={50}
                    pattern="[a-zA-Z0-9_.\-]{3,50}"
                    autoComplete="username"
                    required
                />


                <label htmlFor="name">

                    Nombre completo

                </label>

                <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    autoComplete="name"
                    required
                />


                <label htmlFor="email">

                    Correo electrónico

                </label>

                <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    maxLength={254}
                    autoComplete="email"
                    required
                />


                <label htmlFor="password">

                    Contraseña

                </label>

                <input
                    id="password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={12}
                    autoComplete="new-password"
                    required
                />

                <small>

                    Mínimo 12 caracteres.

                </small>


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
                        ? "Registrando..."
                        : "Registrarse"}

                </button>


                <p>

                    ¿Ya tenés una cuenta?

                    {" "}

                    <Link to="/login">

                        Iniciar sesión

                    </Link>

                </p>

            </form>

        </main>

    );

}