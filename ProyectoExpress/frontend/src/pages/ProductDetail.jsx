// ======================================================
// PAGINA DE DETALLE DEL PRODUCTO
// ======================================================

import { useState, useEffect } from "react";

import { useParams, Link } from "react-router-dom";

import { getProductById } from "../api/products.api";

import { getProductImage } from "../components/ProductCard";


export default function ProductDetail() {

    // RECUPERAR EL ID DESDE LA URL

    const { id } = useParams();


    // ESTADOS DEL COMPONENTE

    const [product, setProduct] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);


    // RECUPERAR PRODUCTO DESDE EXPRESS

    useEffect(() => {

        let active = true;

        async function loadProduct() {

            setLoading(true);

            setError(null);

            try {

                const data = await getProductById(id);

                if (active) {

                    setProduct(data);

                }

            } catch (error) {

                if (active) {

                    setError(error.message);

                }

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        loadProduct();

        return () => {

            active = false;

        };

    }, [id]);


    // ESTADOS DE CARGA Y ERROR

    if (loading) {

        return <main>Cargando producto...</main>;

    }

    if (error || !product) {

        return (

            <main>

                <p>

                    {error || "Producto no encontrado"}

                </p>

                <Link to="/products">

                    Volver al catálogo

                </Link>

            </main>

        );

    }


    const imageUrl = getProductImage(product.image);


    // RENDERIZADO DEL PRODUCTO

    return (

        <main>

            <Link
                to="/products"
                className="back-link"
            >

                ← Volver al catálogo

            </Link>


            <section className="product-detail">


                {/* IMAGEN */}

                <div className="detail-image">

                    {imageUrl ? (

                        <img
                            src={imageUrl}
                            alt={product.name}
                        />

                    ) : (

                        <span className="product-no-image">

                            📦

                        </span>

                    )}

                </div>


                {/* INFORMACION */}

                <div className="detail-info">

                    <span className="product-category">

                        {product.category}

                    </span>


                    <h1>{product.name}</h1>


                    <p>{product.description}</p>


                    <strong className="detail-price">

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


                    {/* SE IMPLEMENTARA EN LA ETAPA 10 */}

                    <button
                        type="button"
                        className="add-cart-button"
                        disabled
                    >

                        🛒 Agregar al carrito

                    </button>

                </div>

            </section>

        </main>

    );

}