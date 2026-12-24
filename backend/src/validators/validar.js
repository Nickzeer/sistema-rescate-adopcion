const { validationResult, matchedData } = require('express-validator');
const { ErrorHttp } = require('../middlewares/errores');

// Ejecuta las reglas y deja en req.datos solo los campos conocidos y ya limpios.
function validar(...reglas) {
  return [
    ...reglas.flat(),
    (req, res, next) => {
      const errores = validationResult(req);
      if (!errores.isEmpty()) {
        const detalles = errores.array({ onlyFirstError: true })
          .map(({ path, msg }) => ({ campo: path, mensaje: msg }));
        throw new ErrorHttp(400, 'Hay datos que no son válidos', detalles);
      }
      req.datos = matchedData(req, { includeOptionals: false });
      next();
    },
  ];
}

module.exports = validar;
