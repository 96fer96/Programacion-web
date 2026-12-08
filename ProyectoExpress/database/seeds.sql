-- =====================================================
-- PROYECTO EXPRESS
-- CARGA INICIAL DE DATOS
-- =====================================================

BEGIN;


-- =====================================================
-- CATEGORIAS
-- =====================================================

INSERT INTO categories (name, description)
VALUES
    ('Electrónica', 'Productos electrónicos e informáticos'),
    ('Alimentos', 'Productos alimenticios'),
    ('Bebidas', 'Bebidas y productos relacionados'),
    ('Indumentaria', 'Ropa y accesorios'),
    ('Juegos', 'Videojuegos y entretenimiento'),
    ('Automotor', 'Accesorios para vehículos'),
    ('Hogar', 'Productos para el hogar'),
    ('Otros', 'Productos de otras categorías')

ON CONFLICT (name) DO NOTHING;


-- =====================================================
-- PRODUCTOS
-- =====================================================

INSERT INTO products (
    category_id,
    name,
    description,
    price,
    stock
)

SELECT
    c.id,
    p.name,
    p.description,
    p.price,
    p.stock

FROM (
    VALUES
        ('Electrónica', 'Mouse gamer',
         'Mouse óptico USB', 25000.00, 20),

        ('Electrónica', 'Teclado mecánico',
         'Teclado mecánico retroiluminado', 45000.00, 15),

        ('Electrónica', 'Auriculares gamer',
         'Auriculares con micrófono', 32000.00, 12),

        ('Electrónica', 'Monitor 24 pulgadas',
         'Monitor Full HD', 185000.00, 8),

        ('Alimentos', 'Arroz 1 kg',
         'Arroz blanco de grano largo', 2500.00, 50),

        ('Bebidas', 'Agua mineral 1.5 L',
         'Agua mineral sin gas', 1500.00, 40),

        ('Indumentaria', 'Remera básica',
         'Remera de algodón', 18000.00, 25),

        ('Juegos', 'Joystick USB',
         'Control para videojuegos', 38000.00, 10),

        ('Automotor', 'Soporte para celular',
         'Soporte para tablero de automóvil', 12000.00, 15),

        ('Hogar', 'Lámpara LED',
         'Lámpara LED de bajo consumo', 8500.00, 30),

        ('Otros', 'Mochila',
         'Mochila de uso cotidiano', 28000.00, 10)

) AS p(category, name, description, price, stock)

JOIN categories c
    ON c.name = p.category

WHERE NOT EXISTS (

    SELECT 1
    FROM products existing
    WHERE existing.name = p.name
    AND existing.category_id = c.id

);


COMMIT;