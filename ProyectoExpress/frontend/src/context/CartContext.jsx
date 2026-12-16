// ======================================================
// CONTEXTO GLOBAL DEL CARRITO PERSISTENTE Y WEBSOCKET
// ======================================================

import {
    createContext,
    useState,
    useEffect,
    useContext,
    useCallback
} from "react";

import { useAuth } from "./AuthContext";

import {
    fetchCart,
    addCartItem,
    updateCartItemQuantity,
    removeCartItem,
    clearUserCart
} from "../api/cart.api";

const API_URL = import.meta.env.VITE_API_URL;


// CONSTRUIR URL DEL WEBSOCKET A PARTIR DE VITE_API_URL

function buildWebSocketUrl(token) {

    const wsBase = API_URL.replace(/^http/, "ws");

    return `${wsBase}?token=${encodeURIComponent(token)}`;

}


const CartContext = createContext(null);


// ======================================================
// PROVEEDOR DEL CONTEXTO
// ======================================================

export function CartProvider({ children }) {

    const { token, isAuthenticated } = useAuth();

    const [items, setItems] = useState([]);

    const [cartCount, setCartCount] = useState(0);

    const [totalAmount, setTotalAmount] = useState(0);

    const [wsStatus, setWsStatus] = useState("disconnected");

    const [loading, setLoading] = useState(false);


    // APLICAR RESPUESTA DEL CARRITO DESDE EL BACKEND

    const applyCartData = useCallback((cartData) => {

        setItems(cartData?.items || []);

        setCartCount(Number(cartData?.cartCount || 0));

        setTotalAmount(Number(cartData?.totalAmount || 0));

    }, []);


    // CARGAR CARRITO DESDE NEON VIA API REST

    const loadCart = useCallback(async () => {

        if (!token) {

            applyCartData(null);

            return;

        }

        try {

            const data = await fetchCart(token);

            applyCartData(data);

        } catch (error) {

            console.error("Error cargando carrito:", error.message);

        }

    }, [token, applyCartData]);


    // SINCRONIZAR AL INICIAR O CERRAR SESION

    useEffect(() => {

        if (!isAuthenticated || !token) {

            applyCartData(null);

            setWsStatus("disconnected");

            return;

        }

        loadCart();

    }, [isAuthenticated, token, loadCart, applyCartData]);


    // CONEXION WEBSOCKET PARA SINCRONIZACION ENTRE PESTAÑAS

    useEffect(() => {

        if (!isAuthenticated || !token) {

            setWsStatus("disconnected");

            return;

        }

        let socket;

        let isMounted = true;

        setWsStatus("connecting");

        try {

            socket = new WebSocket(buildWebSocketUrl(token));

            socket.onopen = () => {

                if (isMounted) {

                    setWsStatus("connected");

                }

            };

            socket.onmessage = (event) => {

                try {

                    const message = JSON.parse(event.data);

                    if (message.type === "CART_UPDATED" && isMounted) {

                        setCartCount(Number(message.payload.cartCount || 0));

                        setTotalAmount(Number(message.payload.totalAmount || 0));

                        // Recargar lista completa para mantener otras pestañas sincronizadas

                        loadCart();

                    }

                } catch (err) {

                    console.error("Error procesando mensaje WS:", err);

                }

            };

            socket.onclose = () => {

                if (isMounted) {

                    setWsStatus("disconnected");

                }

            };

            socket.onerror = () => {

                if (isMounted) {

                    setWsStatus("disconnected");

                }

            };

        } catch (error) {

            console.error("Error iniciando WebSocket:", error);

            setWsStatus("disconnected");

        }

        return () => {

            isMounted = false;

            if (socket && socket.readyState === WebSocket.OPEN) {

                socket.close();

            }

        };

    }, [isAuthenticated, token, loadCart]);


    // ACCIONES DEL CARRITO

    async function addToCart(productId, quantity = 1) {

        if (!token) {

            throw new Error("Debes iniciar sesión para agregar productos");

        }

        setLoading(true);

        try {

            const data = await addCartItem(token, productId, quantity);

            applyCartData(data);

            return data;

        } finally {

            setLoading(false);

        }

    }


    async function updateQuantity(productId, quantity) {

        if (!token) return;

        setLoading(true);

        try {

            const data = await updateCartItemQuantity(token, productId, quantity);

            applyCartData(data);

            return data;

        } finally {

            setLoading(false);

        }

    }


    async function removeFromCart(productId) {

        if (!token) return;

        setLoading(true);

        try {

            const data = await removeCartItem(token, productId);

            applyCartData(data);

            return data;

        } finally {

            setLoading(false);

        }

    }


    async function clearCart() {

        if (!token) return;

        setLoading(true);

        try {

            const data = await clearUserCart(token);

            applyCartData(data);

            return data;

        } finally {

            setLoading(false);

        }

    }


    const value = {

        items,

        cartCount,

        totalAmount,

        wsStatus,

        loading,

        addToCart,

        updateQuantity,

        removeFromCart,

        clearCart

    };


    return (

        <CartContext.Provider value={value}>

            {children}

        </CartContext.Provider>

    );

}


// ======================================================
// HOOK PERSONALIZADO DEL CARRITO
// ======================================================

export function useCart() {

    const context = useContext(CartContext);

    if (!context) {

        throw new Error("useCart debe utilizarse dentro de CartProvider");

    }

    return context;

}
