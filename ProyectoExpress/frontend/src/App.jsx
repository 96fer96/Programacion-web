// ======================================================
// CONFIGURACION DE RUTAS DEL FRONTEND
// ======================================================

import {

    BrowserRouter,

    Routes,

    Route

} from "react-router-dom";


import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";

import ProductDetail from "./pages/ProductDetail";

import "./App.css";


// COMPONENTE TEMPORAL PARA PAGINAS PENDIENTES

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


// APLICACION PRINCIPAL

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route element={<MainLayout />}>

                    {/* PAGINA PRINCIPAL */}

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

                    {/* AUTENTICACION */}

                    <Route
                        path="login"
                        element={
                            <PendingPage title="Iniciar sesión" />
                        }
                    />

                    <Route
                        path="register"
                        element={
                            <PendingPage title="Registro" />
                        }
                    />


                    {/* CARRITO */}

                    <Route
                        path="cart"
                        element={
                            <PendingPage title="Mi carrito" />
                        }
                    />


                    {/* RUTA INEXISTENTE */}

                    <Route
                        path="*"
                        element={
                            <PendingPage title="Página no encontrada" />
                        }
                    />

                </Route>

            </Routes>

        </BrowserRouter>

    );

}


export default App;