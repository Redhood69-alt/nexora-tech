PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  categoria TEXT NOT NULL,
  precio_centavos INTEGER NOT NULL CHECK (precio_centavos >= 0),
  existencias INTEGER NOT NULL DEFAULT 0 CHECK (existencias >= 0),
  imagen TEXT NOT NULL,
  destacado INTEGER NOT NULL DEFAULT 0 CHECK (destacado IN (0, 1))
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL,
  total_centavos INTEGER NOT NULL CHECK (total_centavos >= 0)
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario_centavos INTEGER NOT NULL CHECK (precio_unitario_centavos >= 0),
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos(nombre);
CREATE INDEX IF NOT EXISTS idx_detalle_pedido_pedido ON detalle_pedido(pedido_id);

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Auralis Pro 14', 'Laptop ultraligera para productividad, estudio y creatividad.', 'Computadoras', 89900, 8,
'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85', 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Auralis Pro 14');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Vertex Gaming X', 'Laptop de alto rendimiento para gaming y creación de contenido.', 'Computadoras', 129900, 5,
'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=85', 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Vertex Gaming X');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'NexBook Air 13', 'Diseño compacto, batería eficiente y rendimiento para el día a día.', 'Computadoras', 74900, 7,
'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85', 0
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'NexBook Air 13');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Monitor Pulse 27', 'Monitor de 27 pulgadas con imagen nítida para trabajo y entretenimiento.', 'Computadoras', 28900, 10,
'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=85', 0
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Monitor Pulse 27');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Auriculares Nova X', 'Audio envolvente y comodidad para largas sesiones.', 'Accesorios', 8999, 18,
'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', 1
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Auriculares Nova X');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Teclado Mecha RGB', 'Teclado mecánico con iluminación RGB y respuesta precisa.', 'Accesorios', 6999, 14,
'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85', 0
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Teclado Mecha RGB');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Mouse Flux Wireless', 'Mouse inalámbrico ergonómico con sensor de alta precisión.', 'Accesorios', 4599, 20,
'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85', 0
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Mouse Flux Wireless');

INSERT INTO productos (nombre, descripcion, categoria, precio_centavos, existencias, imagen, destacado)
SELECT 'Control Orbit', 'Control inalámbrico compatible con múltiples plataformas.', 'Accesorios', 5499, 12,
'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=900&q=85', 0
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Control Orbit');
