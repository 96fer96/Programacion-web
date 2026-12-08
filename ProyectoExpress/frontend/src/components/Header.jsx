// ======================================================
// ENCABEZADO PRINCIPAL DEL ECOMMERCE
// ======================================================

import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";


export default function Header({

    sidebarOpen,

    onToggleSidebar,

    user = null,

    cartCount = 0,

    wsStatus = "disconnected"

}) {

    const [query, setQuery] = useState("");

    const navigate = useNavigate();


    // BUSQUEDA DE PRODUCTOS

    function handleSearch(event) {

        event.preventDefault();

        const params = new URLSearchParams();

        if (query.trim()) {

            params.set("q", query.trim());

        }

        navigate(`/products?${params.toString()}`);

    }


    // ESTADO DE CONEXION WEBSOCKET

    const connectionLabels = {

        connected: "Conectado",

        connecting: "Conectando",

        disconnected: "Desconectado"

    };


    return (

        <header className="app-header">

            <div className="header-brand">

                <button
                    type="button"
                    className="menu-toggle"
                    onClick={onToggleSidebar}
                    aria-label="Alternar menú lateral"
                    aria-expanded={sidebarOpen}
                    aria-controls="main-sidebar"
                >
                    ☰
                </button>

                <Link to="/" className="brand-name">
                    ProyectoExpress
                </Link>

            </div>


            {/* BUSCADOR */}

            <form
                className="header-search"
                onSubmit={handleSearch}
            >

                <input
                    type="search"
                    placeholder="Buscar productos..."
                    value={query}
                    onChange={(event) =>
                        setQuery(event.target.value)
                    }
                />

                <button type="submit">
                    Buscar
                </button>

            </form>


            {/* INDICADORES Y USUARIO */}

            <div className="header-actions">

                <div
                    className="connection-status"
                    title="Estado de conexión WebSocket"
                >

                    <span
                        className={`status-dot ${wsStatus}`}
                    />

                    <span>
                        WS: {connectionLabels[wsStatus]}
                    </span>

                </div>


                {/* CARRITO */}

                <Link
                    to="/cart"
                    className="header-cart"
                >

                    <span>🛒</span>

                    <span className="cart-counter">
                        {cartCount}
                    </span>

                </Link>


                {/* USUARIO */}

                {user ? (

                    <span className="header-user">

                        👤 {user.name || user.username}

                    </span>

                ) : (

                    <Link
                        to="/login"
                        className="header-user"
                    >
                        👤 Ingresar
                    </Link>

                )}

            </div>

        </header>

    );

}