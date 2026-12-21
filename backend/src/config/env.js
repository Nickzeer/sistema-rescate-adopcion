// Lee las variables de entorno una sola vez y avisa si falta alguna.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const obligatorias = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'API_KEY'];
const faltantes = obligatorias.filter((nombre) => !process.env[nombre]);

if (faltantes.length > 0) {
  console.error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
  console.error('Copie .env.example como .env y complete los valores.');
  process.exit(1);
}

module.exports = {
  puerto: Number(process.env.PORT) || 3000,
  apiKey: process.env.API_KEY,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5500',
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // Hora de Ecuador para las fechas que llegan sin zona horaria
    options: '-c timezone=America/Guayaquil',
  },
};
