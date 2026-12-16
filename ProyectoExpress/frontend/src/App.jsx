// ======================================================
// CONFIGURACION DE RUTAS DE LA APLICACION
// ======================================================

import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";


// IMPORTAR CONTEXTO DE AUTENTICACION

import { AuthProvider } from "./context/AuthContext";


// IMPORTAR LAYOUT

import MainLayout from "./layouts/MainLayout";


// IMPORTAR PAGINAS

import Home from "./pages/Home";

import ProductDetail from "./pages/ProductDetail";

import Login from "./pages/Login";

import Register from "./pages/Register";


// IMPORTAR COMPONENTES

import ProtectedRoute from "./components/ProtectedRoute";


// IMPORTAR ESTILOS

import "./App.css";

import { CartProvider } from "./context/CartContext";

import Cart from "./pages/Cart";

// ======================================================
// COMPONENTE PROVISIONAL PARA PAGINAS PENDIENTES
// ======================================================

function PendingPage({ title }) {

    return (

        <main>

            <h1>{title}</h1>

            <p>
                Esta sección se encuentra en desarrollo.
            </p>

        </main>

    );

}


// ======================================================
// COMPONENTE PRINCIPAL DE LA APLICACION
// ======================================================

export default function App() {

    return (

        <AuthProvider>

            <BrowserRouter>

                <CartProvider>

                    <Routes>

                        <Route element={<MainLayout />}>

                            {/* INICIO */}

                            <Route
                                index
                                element={<Home />}
                            />


                            {/* CATALOGO */}

                            <Route
                                path="products"
                                element={<Home />}
                            />


                            {/* DETALLE DEL PRODUCTO */}

                            <Route
                                path="products/:id"
                                element={<ProductDetail />}
                            />


                            {/* INICIO DE SESION */}

                            <Route
                                path="login"
                                element={<Login />}
                            />


                            {/* REGISTRO */}

                            <Route
                                path="register"
                                element={<Register />}
                            />


                            {/* CARRITO - RUTA PROTEGIDA */}

                            <Route
                                path="cart"
                                element={
                                
                                    <ProtectedRoute>
                                        <Cart />
                                    </ProtectedRoute>
                                }
                            />


                            {/* ADMINISTRACION DE PRODUCTOS */}

                            <Route
                                path="admin/products"
                                element={

                                    <ProtectedRoute
                                        requiredRole="admin"
                                    >

                                        <PendingPage
                                            title="Gestionar productos"
                                        />

                                    </ProtectedRoute>

                                }
                            />


                            {/* ADMINISTRACION DE CATEGORIAS */}

                            <Route
                                path="admin/categories"
                                element={

                                    <ProtectedRoute
                                        requiredRole="admin"
                                    >

                                        <PendingPage
                                            title="Gestionar categorías"
                                        />

                                    </ProtectedRoute>

                                }
                            />


                            {/* PAGINA NO ENCONTRADA */}

                            <Route
                                path="*"
                                element={

                                    <PendingPage
                                        title="Página no encontrada"
                                    />

                                }
                            />

                        </Route>

                    </Routes>

                </CartProvider>

            </BrowserRouter>

        </AuthProvider>

    );

}