// ======================================================
// MENU LATERAL DE NAVEGACION
// ======================================================

import { useState, useEffect } from "react";

import {
    NavLink,
    useLocation
} from "react-router-dom";

import { getCategories } from "../api/categories.api";

import { useAuth } from "../context/AuthContext";


export default function Sidebar({

    isOpen,

    user = null

}) {

    // ESTADOS DEL COMPONENTE

    const [categories, setCategories] = useState([]);

    const [categoriesOpen, setCategoriesOpen] =
        useState(true);

    const [categoriesError, setCategoriesError] =
        useState(null);

    const [loading, setLoading] = useState(true);

    const location = useLocation();

    const selectedCategory =
        new URLSearchParams(location.search).get("category");

    const { logout } = useAuth();


    // RECUPERAR CATEGORIAS DESDE LA API REST

    useEffect(() => {

        async function loadCategories() {

            try {

                const data = await getCategories();

                setCategories(data);

            } catch (error) {

                setCategoriesError(error.message);

            } finally {

                setLoading(false);

            }

        }

        loadCategories();

    }, []);


    return (

        <aside
            id="main-sidebar"
            className={`sidebar ${isOpen ? "open" : "closed"}`}
            hidden={!isOpen}
        >

            <nav className="sidebar-nav">

                <p className="sidebar-title">
                    MENU PRINCIPAL
                </p>


                <NavLink
                    to="/"
                    end
                    className="sidebar-link"
                >
                    🏠 Inicio
                </NavLink>


                <NavLink
                    to="/products"
                    className={
                        location.pathname === "/products"
                        && !selectedCategory
                            ? "sidebar-link active"
                            : "sidebar-link"
                    }
                >
                    📦 Productos
                </NavLink>


                {/* MENU DESPLEGABLE DE CATEGORIAS */}

                <button
                    type="button"
                    className="sidebar-dropdown"
                    onClick={() =>
                        setCategoriesOpen(!categoriesOpen)
                    }
                    aria-expanded={categoriesOpen}
                >

                    <span>📂 Categorías</span>

                    <span>
                        {categoriesOpen ? "▾" : "▸"}
                    </span>

                </button>


                {categoriesOpen && (

                    <div className="sidebar-categories">

                        {loading && (
                            <p>Cargando categorías...</p>
                        )}

                        {categoriesError && (

                            <p className="sidebar-error">
                                No se pudieron cargar las categorías
                            </p>

                        )}

                        {categories.map(category => (

                            <NavLink
                                key={category.id}
                                to={`/products?category=${category.id}`}
                                className={
                                    location.pathname === "/products"
                                    && selectedCategory === String(category.id)
                                        ? "category-link active"
                                        : "category-link"
                                }
                            >

                                {category.name}

                            </NavLink>

                        ))}

                    </div>

                )}


                {/* CARRITO */}

                <NavLink
                    to="/cart"
                    className="sidebar-link"
                >
                    🛒 Mi carrito
                </NavLink>


                <hr />


                {/* OPCIONES ADMINISTRATIVAS */}

                {user?.role === "admin" && (

                    <>

                        <p className="sidebar-title">
                            ADMINISTRACION
                        </p>


                        <NavLink
                            to="/admin/products"
                            className="sidebar-link"
                        >
                            Gestionar productos
                        </NavLink>


                        <NavLink
                            to="/admin/categories"
                            className="sidebar-link"
                        >
                            Gestionar categorías
                        </NavLink>


                        <hr />

                    </>

                )}


                {/* OPCIONES DE AUTENTICACION */}

                {!user && (

                    <>

                        <NavLink
                            to="/login"
                            className="sidebar-link"
                        >
                            Iniciar sesión
                        </NavLink>


                        <NavLink
                            to="/register"
                            className="sidebar-link"
                        >
                            Registrarse
                        </NavLink>

                    </>

                )}

                {user && (

                    <button
                        type="button"
                        className="sidebar-link logout-button"
                        onClick={logout}
                    >
                        Cerrar sesión
                    </button>

                )}

            </nav>

        </aside>

    );

}