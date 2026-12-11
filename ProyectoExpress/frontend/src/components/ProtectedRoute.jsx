// ======================================================
// PROTECCION DE RUTAS DEL FRONTEND
// ======================================================

import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


export default function ProtectedRoute({

    children,
    requiredRole = null

}) {

    // RECUPERAR ESTADO DE AUTENTICACION

    const { user, isAuthenticated } = useAuth();


    // VERIFICAR SI EL USUARIO ESTA AUTENTICADO

    if (!isAuthenticated) {

        return <Navigate to="/login" replace />;

    }


    // VERIFICAR SI POSEE EL ROL REQUERIDO

    if (requiredRole && user.role !== requiredRole) {

        return (

            <main>

                <h1>Acceso denegado</h1>

                <p>
                    No tenés permisos para acceder
                    a esta sección.
                </p>

            </main>

        );

    }


    // RENDERIZAR EL COMPONENTE PROTEGIDO

    return children;

}