const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

const { corsOrigin } = require('./config/env');
const { pool } = require('./config/db');
const { identificar } = require('./middlewares/autenticacion');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');
const casoRoutes = require('./routes/casoRoutes');
const responsableRoutes = require('./routes/responsableRoutes');

const app = express();

// Seguridad
app.use(helmet());
app.use(cors({ origin: corsOrigin }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas peticiones, intente más tarde' },
}));

app.use(express.json({ limit: '100kb' }));
app.use(identificar);

// Rutas
app.get('/api/salud', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ estado: 'ok', baseDatos: 'conectada' });
});
app.use('/api/casos', casoRoutes);
app.use('/api/responsables', responsableRoutes);

app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
