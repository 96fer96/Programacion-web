// ======================================================
// PAGINA PRINCIPAL DEL ECOMMERCE
// ======================================================

import { useState, useEffect } from "react";

import { getProducts } from "../api/products.api";


export default function Home() {

    // ESTADOS DEL COMPONENTE

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);


    // RECUPERAR PRODUCTOS DESDE EXPRESS

    useEffect(() => {

        async function loadProducts() {

            try {

                const data = await getProducts();

                setProducts(data);

            } catch (error) {

                setError(error.message);

            } finally {

                setLoading(false);

            }

        }

        loadProducts();

    }, []);


    // ESTADO DE CARGA

    if (loading) {

        return <p>Cargando productos...</p>;

    }


    // ESTADO DE ERROR

    if (error) {

        return <p>Error: {error}</p>;

    }


    // RENDERIZADO DEL CATALOGO

    return (

        <main>

            <h1>ProyectoExpress</h1>

            <h2>Catálogo de productos</h2>

            <p>Productos disponibles: {products.length}</p>


            <section className="products-grid">

                {products.map(product => (

                    <article
                        className="product-card"
                        key={product.id}
                    >

                        <h3>{product.name}</h3>

                        <p>{product.description}</p>

                        <p>Categoría: {product.category}</p>

                        <strong>
                            $ {Number(product.price)
                                .toLocaleString("es-AR")}
                        </strong>

                        <p>Stock: {product.stock}</p>

                    </article>

                ))}

            </section>

        </main>

    );

}
