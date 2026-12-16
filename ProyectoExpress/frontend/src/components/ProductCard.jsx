// ======================================================
// COMPONENTE REUTILIZABLE PARA MOSTRAR PRODUCTOS
// ======================================================

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const API_URL = import.meta.env.VITE_API_URL;


// CONSTRUIR LA URL DE LA IMAGEN

export function getProductImage(image) {

    if (!image) {

        return null;

    }

    if (
        image.startsWith("https://") ||
        image.startsWith("http://")
    ) {

        return image;

    }

    return `${API_URL}/${image.replace(/^\/+/, "")}`;

}


// COMPONENTE PRODUCTCARD

export default function ProductCard({ product }) {

    const imageUrl = getProductImage(product.image);
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { addToCart, loading } = useCart();
    const [feedback, setFeedback] = useState(null);

    async function handleAddToCart() {

        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        setFeedback(null);

        try {
            await addToCart(product.id, 1);
            setFeedback("¡Agregado!");
            setTimeout(() => setFeedback(null), 1500);
        } catch (error) {
            setFeedback(error.message);
        }

    }


    return (

        <article className="product-card">

            <Link
                to={`/products/${product.id}`}
                className="product-image"
            >

                {imageUrl ? (

                    <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                    />

                ) : (

                    <span className="product-no-image">
                        📦
                    </span>

                )}

            </Link>


            <div className="product-info">

                <span className="product-category">

                    {product.category}

                </span>


                <Link to={`/products/${product.id}`}>

                    <h3>{product.name}</h3>

                </Link>


                <p className="product-description">

                    {product.description}

                </p>


                <strong>

                    {Number(product.price).toLocaleString(
                        "es-AR",
                        {
                            style: "currency",
                            currency: "ARS"
                        }
                    )}

                </strong>


                <p className={
                    product.stock > 0
                        ? "stock-available"
                        : "stock-unavailable"
                }>

                    {product.stock > 0
                        ? `Stock disponible: ${product.stock}`
                        : "Sin stock"
                    }

                </p>


                <Link
                    to={`/products/${product.id}`}
                    className="product-detail-button"
                >

                    Ver producto

                </Link>


                {/* CARRITO - SE CONECTARA EN LA ETAPA 10 */}

                <button
                    type="button"
                    className="add-cart-button"
                    disabled={product.stock <= 0 || loading}
                    onClick={handleAddToCart}
                >

                    {feedback || "🛒 Agregar al carrito"}

                </button>

            </div>

        </article>

    );

}