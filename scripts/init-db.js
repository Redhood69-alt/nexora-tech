const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, '..', 'database', 'nexora.db');
const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
const schema = fs.readFileSync(schemaPath, 'utf8');
db.exec(schema);
db.close();

console.log('Base de datos inicializada correctamente en database/nexora.db');
