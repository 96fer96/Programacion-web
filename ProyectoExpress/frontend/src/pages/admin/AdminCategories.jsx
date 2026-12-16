// ======================================================
// PAGINA DE ADMINISTRACION DE CATEGORIAS
// ======================================================

import { useState, useEffect } from "react";

import { useAuth } from "../../context/AuthContext";

import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from "../../api/categories.api";


// ======================================================
// COMPONENTE
// ======================================================

export default function AdminCategories() {

    // CONTEXTO DE AUTENTICACION

    const { token } = useAuth();


    // ESTADOS

    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState({
        name: "",
        description: ""
    });

    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");


    // ==================================================
    // CARGAR CATEGORIAS AL MONTAR EL COMPONENTE
    // ==================================================

    useEffect(() => {

        let active = true;

        async function loadCategories() {

            try {

                const data = await getCategories();

                if (active) {
                    setCategories(data);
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

        loadCategories();

        return () => {
            active = false;
        };

    }, []);


    // ==================================================
    // ACTUALIZAR CAMPOS DEL FORMULARIO
    // ==================================================

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({

            ...previous,

            [name]: value

        }));

    }


    // ==================================================
    // LIMPIAR FORMULARIO
    // ==================================================

    function resetForm() {

        setForm({
            name: "",
            description: ""
        });

        setEditingId(null);

    }


    // ==================================================
    // CREAR O ACTUALIZAR CATEGORIA
    // ==================================================

    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        try {

            if (editingId === null) {

                await createCategory(form, token);

                setMessage(
                    "Categoria creada correctamente"
                );

            } else {

                await updateCategory(
                    editingId,
                    form,
                    token
                );

                setMessage(
                    "Categoria actualizada correctamente"
                );

            }

            resetForm();

            const data = await getCategories();

            setCategories(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }

    }


    // ==================================================
    // SELECCIONAR CATEGORIA PARA EDITAR
    // ==================================================

    function handleEdit(category) {

        setEditingId(category.id);

        setForm({

            name: category.name,

            description: category.description || ""

        });

        setError("");
        setMessage("");

    }


    // ==================================================
    // ELIMINAR CATEGORIA
    // ==================================================

    async function handleDelete(category) {

        const confirmed = window.confirm(
            `¿Desea eliminar la categoría "${category.name}"?`
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setMessage("");
        setSaving(true);

        try {

            await deleteCategory(category.id, token);

            if (editingId === category.id) {

                resetForm();

            }

            setMessage(
                "Categoria eliminada correctamente"
            );

            const data = await getCategories();

            setCategories(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }

    }


    // ==================================================
    // RENDERIZADO
    // ==================================================

    return (

        <main className="admin-page">

            <h1>Administración de categorías</h1>


            {/* MENSAJES */}

            {error && (

                <p role="alert" style={{ color: "red" }}>
                    {error}
                </p>

            )}

            {message && (

                <p role="status" style={{ color: "green" }}>
                    {message}
                </p>

            )}


            {/* FORMULARIO */}

            <section className="admin-section">

                <h2>

                    {editingId === null

                        ? "Nueva categoría"

                        : "Editar categoría"}

                </h2>

                <form
                    className="admin-form"
                    onSubmit={handleSubmit}
                >

                    <label htmlFor="category-name">
                        Nombre
                    </label>

                    <input
                        id="category-name"
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        disabled={saving}
                    />


                    <label htmlFor="category-description">
                        Descripción
                    </label>

                    <textarea
                        id="category-description"
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        disabled={saving}
                    />


                    <div className="admin-actions">

                        <button
                            type="submit"
                            disabled={saving || loading}
                        >

                            {saving

                                ? "Procesando..."

                                : editingId === null

                                    ? "Crear categoría"

                                    : "Guardar cambios"}

                        </button>


                        {editingId !== null && (

                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancelar
                            </button>

                        )}

                    </div>

                </form>

            </section>


            {/* LISTADO DE CATEGORIAS */}

            <section className="admin-section">

                <h2>Categorías existentes</h2>

                {loading ? (

                    <p>Cargando categorías...</p>

                ) : categories.length === 0 ? (

                    <p>No hay categorías registradas.</p>

                ) : (

                    <div className="admin-table-container">

                        <table className="admin-table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Descripción</th>
                                    <th>Acciones</th>
                                </tr>

                            </thead>

                            <tbody>

                                {categories.map(category => (

                                    <tr key={category.id}>

                                        <td>{category.id}</td>

                                        <td>{category.name}</td>

                                        <td>
                                            {category.description}
                                        </td>

                                        <td>

                                            <div className="admin-actions">

                                                <button
                                                    type="button"
                                                    disabled={saving}
                                                    onClick={() =>
                                                        handleEdit(category)
                                                    }
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-delete"
                                                    disabled={saving}
                                                    onClick={() =>
                                                        handleDelete(category)
                                                    }
                                                >
                                                    Eliminar
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </main>

    );

}