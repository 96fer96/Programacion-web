// ======================================================
// PAGINA DEL CARRITO PERSISTENTE
// ======================================================

import { useState } from "react";

import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";

import { getProductImage } from "../components/ProductCard";


export default function Cart() {

    const {
        items,
        cartCount,
        totalAmount,
        loading,
        updateQuantity,
        removeFromCart,
        clearCart
    } = useCart();

    const [actionError, setActionError] = useState(null);


    async function handleQuantityChange(productId, newQuantity) {

        setActionError(null);

        try {

            if (newQuantity <= 0) {

                await removeFromCart(productId);

            } else {

                await updateQuantity(productId, newQuantity);

            }

        } catch (error) {

            setActionError(error.message);

        }

    }


    async function handleRemove(productId) {

        setActionError(null);

        try {

            await removeFromCart(productId);

        } catch (error) {

            setActionError(error.message);

        }

    }


    async function handleClear() {

        setActionError(null);

        try {

            await clearCart();

        } catch (error) {

            setActionError(error.message);

        }

    }


    return (

        <main className="cart-page">

            <h1>Mi carrito ({cartCount})</h1>

            {actionError && (

                <p className="error-message">
                    {actionError}
                </p>

            )}


            {items.length === 0 ? (

                <section className="empty-cart">

                    <p>Tu carrito está vacío.</p>

                    <Link to="/products">
                        Explorar catálogo
                    </Link>

                </section>

            ) : (

                <>

                    <section className="cart-items">

                        {items.map((item) => {

                            const imageUrl = getProductImage(item.image);

                            const subtotal = Number(item.price) * Number(item.quantity);

                            return (

                                <article
                                    key={item.product_id}
                                    className="cart-item"
                                >

                                    <div className="cart-item-image">

                                        {imageUrl ? (

                                            <img
                                                src={imageUrl}
                                                alt={item.name}
                                            />

                                        ) : (

                                            <span>📦</span>

                                        )}

                                    </div>


                                    <div className="cart-item-info">

                                        <Link to={`/products/${item.product_id}`}>
                                            <h3>{item.name}</h3>
                                        </Link>

                                        <p>
                                            Precio unitario:{" "}
                                            {Number(item.price).toLocaleString(
                                                "es-AR",
                                                {
                                                    style: "currency",
                                                    currency: "ARS"
                                                }
                                            )}
                                        </p>

                                        <p>
                                            Stock disponible: {item.stock}
                                        </p>

                                    </div>


                                    <div className="cart-item-controls">

                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={() =>
                                                handleQuantityChange(
                                                    item.product_id,
                                                    Number(item.quantity) - 1
                                                )
                                            }
                                        >
                                            -
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            type="button"
                                            disabled={
                                                loading ||
                                                Number(item.quantity) >= Number(item.stock)
                                            }
                                            onClick={() =>
                                                handleQuantityChange(
                                                    item.product_id,
                                                    Number(item.quantity) + 1
                                                )
                                            }
                                        >
                                            +
                                        </button>

                                    </div>


                                    <div className="cart-item-subtotal">

                                        <strong>
                                            {subtotal.toLocaleString(
                                                "es-AR",
                                                {
                                                    style: "currency",
                                                    currency: "ARS"
                                                }
                                            )}
                                        </strong>

                                        <button
                                            type="button"
                                            disabled={loading}
                                            onClick={() => handleRemove(item.product_id)}
                                        >
                                            Eliminar
                                        </button>

                                    </div>

                                </article>

                            );

                        })}

                    </section>


                    <section className="cart-summary">

                        <h2>

                            Total:{" "}
                            {totalAmount.toLocaleString(
                                "es-AR",
                                {
                                    style: "currency",
                                    currency: "ARS"
                                }
                            )}

                        </h2>

                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleClear}
                        >
                            Vaciar carrito
                        </button>

                    </section>

                </>

            )}

        </main>

    );

}
