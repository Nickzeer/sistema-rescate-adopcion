// Un único pool de conexiones que comparten todos los modelos.
const { Pool } = require('pg');
const { db } = require('./env');

const pool = new Pool({ ...db, max: 10 });

pool.on('error', (error) => {
  console.error('Error en una conexión inactiva de PostgreSQL:', error.message);
});

// Ejecuta varias consultas como una sola operación: o se guardan todas o ninguna.
async function transaccion(operacion) {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await operacion(cliente);
    await cliente.query('COMMIT');
    return resultado;
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
}

module.exports = { pool, transaccion };
