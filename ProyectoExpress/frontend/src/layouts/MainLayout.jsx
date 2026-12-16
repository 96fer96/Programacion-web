// ======================================================
// LAYOUT PRINCIPAL DEL ECOMMERCE
// ======================================================

import { useState } from "react";

import { Outlet } from "react-router-dom";

import Header from "../components/Header";

import Sidebar from "../components/Sidebar";

import { useAuth } from "../context/AuthContext";

import { useCart } from "../context/CartContext";


export default function MainLayout() {

    const [sidebarOpen, setSidebarOpen] = useState(true);

    const { user } = useAuth();

    const { cartCount, wsStatus } = useCart();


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
