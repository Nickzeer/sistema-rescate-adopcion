const app = require('./app');
const { puerto } = require('./config/env');
const { pool } = require('./config/db');

async function iniciar() {
  try {
    await pool.query('SELECT 1 FROM casos LIMIT 1');
  } catch (error) {
    console.error('No se pudo usar la base de datos:', error.message || error.code);
    console.error('Revise los datos de .env y ejecute "npm run db:init".');
    process.exit(1);
  }

  const servidor = app.listen(puerto, () => {
    console.log(`API de rescate escuchando en http://localhost:${puerto}/api`);
  });

  // Cierra las conexiones antes de terminar
  const cerrar = () => servidor.close(() => pool.end().then(() => process.exit(0)));
  process.on('SIGINT', cerrar);
  process.on('SIGTERM', cerrar);
}

iniciar();
