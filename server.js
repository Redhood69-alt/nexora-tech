const express = require('express');
const path = require('node:path');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;
const db = new Database(path.join(__dirname, 'database', 'nexora.db'));

db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

app.use(express.json({ limit: '30kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const money = cents => Number((cents / 100).toFixed(2));

app.get('/api/products', (req, res) => {
  const search = String(req.query.search || '').trim().slice(0, 80);
  const category = String(req.query.category || '').trim().slice(0, 40);

  let sql = `SELECT id, nombre, descripcion, categoria, precio_centavos,
                    existencias, imagen, destacado
             FROM productos WHERE 1 = 1`;
  const params = [];

  if (search) {
    sql += ' AND nombre LIKE ?';
    params.push(`%${search}%`);
  }
  if (category && category !== 'Todas') {
    sql += ' AND categoria = ?';
    params.push(category);
  }
  sql += ' ORDER BY destacado DESC, id ASC';

  const products = db.prepare(sql).all(...params).map(p => ({
    ...p,
    precio: money(p.precio_centavos)
  }));
  res.json(products);
});

app.get('/api/categories', (req, res) => {
  const categories = db.prepare(
    'SELECT DISTINCT categoria FROM productos ORDER BY categoria'
  ).all().map(row => row.categoria);
  res.json(categories);
});

app.post('/api/orders', (req, res) => {
  const { nombre, correo, items } = req.body || {};

  if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 80) {
    return res.status(400).json({ error: 'Escribe un nombre válido (2 a 80 caracteres).' });
  }
  if (typeof correo !== 'string' || correo.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return res.status(400).json({ error: 'Escribe un correo electrónico válido.' });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return res.status(400).json({ error: 'El carrito está vacío o contiene demasiados artículos.' });
  }

  // Normaliza y combina IDs repetidos. El servidor nunca confía en precios enviados por el navegador.
  const quantities = new Map();
  for (const item of items) {
    const id = Number(item.id);
    const cantidad = Number(item.cantidad);
    if (!Number.isSafeInteger(id) || id <= 0 ||
        !Number.isSafeInteger(cantidad) || cantidad <= 0 || cantidad > 50) {
      return res.status(400).json({ error: 'Hay un producto o una cantidad no válida.' });
    }
    quantities.set(id, (quantities.get(id) || 0) + cantidad);
  }

  const createOrder = db.transaction(() => {
    const selected = [];
    let total = 0;

    for (const [id, cantidad] of quantities) {
      const product = db.prepare(
        'SELECT id, nombre, precio_centavos, existencias FROM productos WHERE id = ?'
      ).get(id);

      if (!product) throw new Error('Uno de los productos ya no está disponible.');
      if (cantidad > product.existencias) {
        throw new Error(`Existencias insuficientes para ${product.nombre}. Disponibles: ${product.existencias}.`);
      }

      total += product.precio_centavos * cantidad;
      selected.push({ ...product, cantidad });
    }

    const orderResult = db.prepare(
      'INSERT INTO pedidos (nombre, correo, total_centavos) VALUES (?, ?, ?)'
    ).run(nombre.trim(), correo.trim(), total);

    const orderId = Number(orderResult.lastInsertRowid);
    const insertDetail = db.prepare(
      `INSERT INTO detalle_pedido
       (pedido_id, producto_id, cantidad, precio_unitario_centavos)
       VALUES (?, ?, ?, ?)`
    );
    const updateStock = db.prepare(
      'UPDATE productos SET existencias = existencias - ? WHERE id = ? AND existencias >= ?'
    );

    for (const item of selected) {
      insertDetail.run(orderId, item.id, item.cantidad, item.precio_centavos);
      const update = updateStock.run(item.cantidad, item.id, item.cantidad);
      if (update.changes !== 1) throw new Error(`No se pudo actualizar el inventario de ${item.nombre}.`);
    }

    return { orderId, total, selected };
  });

  try {
    const order = createOrder();
    res.status(201).json({
      mensaje: 'Pedido registrado correctamente.',
      codigo: `NX-${String(order.orderId).padStart(5, '0')}`,
      total: money(order.total),
      productos: order.selected.length
    });
  } catch (error) {
    res.status(409).json({ error: error.message || 'No se pudo completar el pedido.' });
  }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'NEXORA TECH API' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`NEXORA TECH disponible en http://localhost:${PORT}`);
  console.log(`Acceso desde otros dispositivos: http://192.168.50.242:${PORT}`);
});

process.on('SIGINT', () => {
  db.close();
  process.exit(0);
});
