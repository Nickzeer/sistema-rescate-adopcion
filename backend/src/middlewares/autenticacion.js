// El personal del refugio se identifica con la cabecera x-api-key.
const { createHash, timingSafeEqual } = require('crypto');
const { apiKey } = require('../config/env');
const { ErrorHttp } = require('./errores');

const resumen = (texto) => createHash('sha256').update(texto).digest();
const claveEsperada = resumen(apiKey);

// Marca si la petición viene del personal, sin bloquear al público.
function identificar(req, res, next) {
  req.esPersonal = timingSafeEqual(resumen(req.get('x-api-key') || ''), claveEsperada);
  next();
}

function soloPersonal(req, res, next) {
  if (!req.esPersonal) throw new ErrorHttp(401, 'Se necesita una clave válida en la cabecera x-api-key');
  next();
}

module.exports = { identificar, soloPersonal };
