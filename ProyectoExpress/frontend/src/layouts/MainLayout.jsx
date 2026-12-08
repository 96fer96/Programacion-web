// ======================================================
// LAYOUT PRINCIPAL DEL ECOMMERCE
// ======================================================

import { useState } from "react";

import { Outlet } from "react-router-dom";

import Header from "../components/Header";

import Sidebar from "../components/Sidebar";


export default function MainLayout() {

    // ESTADO DEL MENU LATERAL

    const [sidebarOpen, setSidebarOpen] = useState(true);


    // ESTADOS INICIALES
    // Posteriormente se recuperaran desde los Contexts.

    const user = null;

    const cartCount = 0;

    const wsStatus = "disconnected";


    // ABRIR O CERRAR EL MENU LATERAL

    function toggleSidebar() {

        setSidebarOpen(previous => !previous);

    }


    return (

        <div className="app-layout">

            <Header
                sidebarOpen={sidebarOpen}
                onToggleSidebar={toggleSidebar}
                user={user}
                cartCount={cartCount}
                wsStatus={wsStatus}
            />


            <div className="app-body">

                <Sidebar
                    isOpen={sidebarOpen}
                    user={user}
                />


                <div className="main-content">

                    <Outlet />

                </div>

            </div>

        </div>

    );

}