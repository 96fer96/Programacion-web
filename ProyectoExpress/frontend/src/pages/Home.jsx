// ======================================================
// PAGINA PRINCIPAL Y CATALOGO DEL ECOMMERCE
// ======================================================

import { useState, useEffect } from "react";

import {
    useSearchParams,
    Link
} from "react-router-dom";

import { getProducts } from "../api/products.api";

import ProductCard from "../components/ProductCard";


export default function Home() {

    // ESTADOS DEL COMPONENTE

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);


    // RECUPERAR PARAMETROS DE LA URL

    const [searchParams, setSearchParams] =
        useSearchParams();

    const category =
        searchParams.get("category") || "";

    const query =
        searchParams.get("q") || "";

    const order =
        searchParams.get("order") || "";


    // RECUPERAR PRODUCTOS DESDE EXPRESS

    useEffect(() => {

        let active = true;

        async function loadProducts() {

            setLoading(true);

            setError(null);

            try {

                const data = await getProducts({

                    category,

                    query,

                    order

                });

                if (active) {

                    setProducts(data);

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

        loadProducts();

        return () => {

            active = false;

        };

    }, [category, query, order]);


    // MODIFICAR ORDENAMIENTO

    function handleOrderChange(event) {

        const params = new URLSearchParams(
            searchParams
        );

        const selectedOrder = event.target.value;

        if (selectedOrder) {

            params.set("order", selectedOrder);

        } else {

            params.delete("order");

        }

        setSearchParams(params);

    }


    // RENDERIZADO DEL CATALOGO

    return (

        <main>

            <h1>Catálogo de productos</h1>


            {/* INFORMACION Y ORDENAMIENTO */}

            <div className="catalog-toolbar">

                <div>

                    {query && (

                        <p>

                            Resultados para: "{query}"

                        </p>

                    )}

                    {category && !query && (

                        <p>

                            {products[0]?.category ||
                                "Categoría seleccionada"}

                        </p>

                    )}

                    {!loading && !error && (

                        <p>

                            Productos encontrados:
                            {" "}{products.length}

                        </p>

                    )}

                </div>


                <div className="catalog-filters">

                    {(category || query || order) && (

                        <Link
                            to="/products"
                            className="clear-filters"
                        >

                            Limpiar filtros

                        </Link>

                    )}


                    <select
                        value={order}
                        onChange={handleOrderChange}
                        aria-label="Ordenar productos"
                    >

                        <option value="">

                            Orden predeterminado

                        </option>

                        <option value="price_asc">

                            Menor precio

                        </option>

                        <option value="price_desc">

                            Mayor precio

                        </option>

                    </select>

                </div>

            </div>


            {/* ESTADO DE CARGA */}

            {loading && (

                <p>Cargando productos...</p>

            )}


            {/* ESTADO DE ERROR */}

            {!loading && error && (

                <p className="error-message">

                    Error: {error}

                </p>

            )}


            {/* SIN RESULTADOS */}

            {!loading && !error &&
                products.length === 0 && (

                    <p>

                        No se encontraron productos.

                    </p>

            )}


            {/* LISTADO DE PRODUCTOS */}

            {!loading && !error && (

                <section className="products-grid">

                    {products.map(product => (

                        <ProductCard
                            key={product.id}
                            product={product}
                        />

                    ))}

                </section>

            )}

        </main>

    );

}