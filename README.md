# NEXORA TECH — Tienda virtual académica

Proyecto final de TIC: tienda virtual empresarial construida con HTML, CSS, JavaScript, Node.js, Express y SQLite.

## 1. Requisitos

- Node.js 18 o superior (recomendado Node.js 20 LTS).
- npm (se instala junto con Node.js).
- Navegador moderno.

## 2. Instalación

1. Descomprime el ZIP.
2. Abre la carpeta `nexora-tech` en Visual Studio Code.
3. Abre una terminal dentro de esa carpeta.
4. Ejecuta:

```bash
npm install
```

5. Crea e inicializa la base de datos:

```bash
npm run db:init
```

6. Inicia el servidor:

```bash
npm start
```

7. Abre en el navegador:

`http://localhost:3000`

No abras `index.html` directamente con doble clic: la tienda debe servirse desde Node.js para que la API y SQLite funcionen.

## 3. Estructura del proyecto

```text
nexora-tech/
├── database/
│   └── schema.sql
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── scripts/
│   └── init-db.js
├── .gitignore
├── package.json
├── README.md
└── server.js
```

- `public/index.html`: estructura y contenido de la tienda.
- `public/styles.css`: diseño adaptable y estilos.
- `public/app.js`: catálogo, filtros, carrito y formulario de pedido.
- `server.js`: servidor Express y API que consulta SQLite.
- `database/schema.sql`: tablas, relaciones, índices y datos iniciales.
- `scripts/init-db.js`: ejecuta el SQL y crea `database/nexora.db`.

## 4. Funciones implementadas

- Catálogo con ocho productos en dos categorías.
- Búsqueda por nombre y filtro por categoría.
- Carrito con agregar, aumentar, disminuir y eliminar.
- Un solo renglón por producto, aunque se agregue varias veces.
- Persistencia del carrito mediante `localStorage`.
- Validación de cantidades y existencias.
- Formulario de nombre y correo.
- Verificación de precios y existencias desde el servidor.
- Registro de pedido y detalle en una transacción SQLite.
- Descuento de inventario y código de confirmación.
- Pago simulado: no se procesan tarjetas ni pagos reales.

## 5. Prueba de compra

1. Entra al catálogo.
2. Agrega uno o varios productos.
3. Abre el carrito y modifica cantidades.
4. Recarga el navegador: el carrito debe conservarse.
5. Pulsa “Continuar al pedido”.
6. Escribe un nombre y un correo ficticios válidos.
7. Confirma el pedido.
8. Debe aparecer un código como `NX-00001`.
9. El carrito se vacía y el inventario se actualiza en SQLite.

## 6. Consultar la base de datos

La base se crea en `database/nexora.db`.

Puedes abrirla con DB Browser for SQLite o ejecutar consultas desde una herramienta SQLite:

```sql
SELECT * FROM productos;
SELECT * FROM pedidos;
SELECT * FROM detalle_pedido;
```

Para consultar un pedido junto con sus productos:

```sql
SELECT
  p.id AS pedido,
  p.fecha,
  p.nombre AS cliente,
  p.correo,
  pr.nombre AS producto,
  d.cantidad,
  d.precio_unitario_centavos,
  p.total_centavos
FROM pedidos p
JOIN detalle_pedido d ON d.pedido_id = p.id
JOIN productos pr ON pr.id = d.producto_id
ORDER BY p.id DESC;
```

## 7. Reiniciar datos de demostración

Para volver a ejecutar el script inicial, detén el servidor y elimina `database/nexora.db`. Después ejecuta:

```bash
npm run db:init
```

Esto vuelve a crear las tablas y los ocho productos iniciales. **También elimina los pedidos de prueba anteriores**, por lo que debe hacerse solo si deseas reiniciar la demostración.

## 8. Consideraciones académicas y de seguridad

- Las consultas usan parámetros (`?`) para evitar concatenar directamente datos del usuario en SQL.
- El servidor recalcula el total con los precios almacenados; no confía en precios enviados por el navegador.
- El registro del pedido, sus detalles y el descuento de inventario se ejecutan dentro de una transacción.
- Las cantidades deben ser enteras positivas y no superar las existencias.
- Los datos del comprador y el pago son de prueba.
- El proyecto se ejecuta localmente y no implementa pasarela de pago, cuentas de usuario ni despliegue público.
- Las fotografías del catálogo se cargan desde URLs de Unsplash. Para la entrega final, documenten la atribución/licencia de cada recurso o sustituyan las imágenes por recursos propios con licencia adecuada.

## 9. Endpoints de la API

- `GET /api/products` — catálogo. Acepta `?search=` y `?category=`.
- `GET /api/categories` — categorías existentes.
- `POST /api/orders` — valida y registra un pedido.
- `GET /api/health` — estado del servicio.
