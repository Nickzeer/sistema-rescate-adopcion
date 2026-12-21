// Lee las variables de entorno una sola vez y avisa si falta alguna.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

// En la nube la conexión llega en una sola variable (DATABASE_URL).
// En la computadora se usan DB_HOST, DB_NAME, DB_USER y DB_PASSWORD.
const urlNube = process.env.DATABASE_URL;
const obligatorias = urlNube
  ? ['API_KEY']
  : ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'API_KEY'];
const faltantes = obligatorias.filter((nombre) => !process.env[nombre]);

if (faltantes.length > 0) {
  console.error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
  console.error('Copie .env.example como .env y complete los valores.');
  process.exit(1);
}

function conexionNube(texto) {
  const url = new URL(texto);
  return {
    // Neon entrega por defecto la dirección "-pooler", que no admite la opción
    // de zona horaria de más abajo; se usa la conexión directa.
    host: url.hostname.replace('-pooler.', '.'),
    port: Number(url.port) || 5432,
    database: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    ssl: true, // conexión cifrada y con el certificado verificado
  };
}

function conexionLocal() {
  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  };
}

module.exports = {
  puerto: Number(process.env.PORT) || 3000,
  apiKey: process.env.API_KEY,
  // Uno o varios orígenes separados por coma, sin la barra final
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:4200')
    .split(',')
    .map((origen) => origen.trim().replace(/\/$/, '')),
  // Cuántos proxies hay delante del servidor (0 en la computadora)
  proxies: Number(process.env.TRUST_PROXY) || 0,
  enNube: Boolean(urlNube),
  db: {
    ...(urlNube ? conexionNube(urlNube) : conexionLocal()),
    // Hora de Ecuador para las fechas que llegan sin zona horaria
    options: '-c timezone=America/Guayaquil',
  },
};
