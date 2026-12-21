class ErrorHttp extends Error {
  constructor(estado, mensaje, detalles) {
    super(mensaje);
    this.estado = estado;
    this.detalles = detalles;
  }
}

// Errores de PostgreSQL que se deben a los datos enviados
const ERRORES_PG = {
  23503: [400, 'El responsable indicado no existe'],
  23505: [409, 'Ya existe un registro con ese correo'],
  23514: [400, 'Algún dato no está entre los valores permitidos'],
  22001: [400, 'Algún texto es demasiado largo'],
  22021: [400, 'Algún texto tiene caracteres no válidos'],
};

function rutaNoEncontrada(req, res, next) {
  next(new ErrorHttp(404, `No existe la ruta ${req.method} ${req.path}`));
}

// Todas las respuestas de error tienen el mismo formato.
function manejarErrores(error, req, res, next) {
  if (res.headersSent) return next(error);

  let estado = error.estado || 500;
  let mensaje = error.message;

  if (ERRORES_PG[error.code]) {
    [estado, mensaje] = ERRORES_PG[error.code];
  } else if (error.type === 'entity.parse.failed') {
    [estado, mensaje] = [400, 'El cuerpo de la petición no es un JSON válido'];
  } else if (error.type === 'entity.too.large') {
    [estado, mensaje] = [413, 'El cuerpo de la petición es demasiado grande'];
  } else if (estado === 500) {
    // El detalle interno va a la consola, no al cliente
    console.error(error);
    mensaje = 'Error interno del servidor';
  }

  res.status(estado).json({ error: mensaje, ...(error.detalles && { detalles: error.detalles }) });
}

module.exports = { ErrorHttp, rutaNoEncontrada, manejarErrores };
