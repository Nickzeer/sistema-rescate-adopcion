// Crea la base de datos, las tablas y los datos de ejemplo.
//   npm run db:init   -> no toca los datos si ya existen
//   npm run db:reset  -> borra las tablas y las vuelve a crear
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { db, enNube } = require('../src/config/env');

const leer = (archivo) => fs.readFileSync(path.join(__dirname, '..', 'db', archivo), 'utf8');

async function crearBaseSiNoExiste() {
  const cliente = new Client({ ...db, database: 'postgres' });
  await cliente.connect();
  try {
    const { rowCount } = await cliente.query('SELECT 1 FROM pg_database WHERE datname = $1', [db.database]);
    if (rowCount === 0) {
      await cliente.query(`CREATE DATABASE ${cliente.escapeIdentifier(db.database)}`);
      console.log(`Base de datos "${db.database}" creada`);
    }
  } finally {
    await cliente.end();
  }
}

async function main() {
  // En la nube la base ya viene creada por el proveedor
  if (!enNube) await crearBaseSiNoExiste();

  const cliente = new Client(db);
  await cliente.connect();
  try {
    await cliente.query('BEGIN');
    if (process.argv.includes('--reiniciar')) {
      await cliente.query('DROP TABLE IF EXISTS historial_estados, casos, responsables');
      console.log('Tablas anteriores eliminadas');
    }
    await cliente.query(leer('schema.sql'));
    const { rows } = await cliente.query(
      'SELECT (SELECT count(*) FROM casos) + (SELECT count(*) FROM responsables) AS total',
    );
    if (Number(rows[0].total) === 0) {
      await cliente.query(leer('seed.sql'));
      console.log('Tablas creadas y datos de ejemplo cargados');
    } else {
      console.log('Las tablas ya tenían datos, no se modificaron');
    }
    await cliente.query('COMMIT');
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    await cliente.end();
  }
}

main().catch((error) => {
  console.error('No se pudo preparar la base de datos:', error.message || error.code);
  process.exit(1);
});
