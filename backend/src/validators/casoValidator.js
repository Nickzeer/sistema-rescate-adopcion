const { body, param, query } = require('express-validator');

const ESPECIES = ['perro', 'gato', 'fauna'];
const EDADES = ['cachorro', 'joven', 'adulto', 'mayor'];
const CONDICIONES = ['herido', 'enfermo', 'abandonado', 'atrapado'];
const URGENCIAS = ['alta', 'media', 'baja'];
const ESTADOS = ['rescatado', 'tratamiento', 'adopcion', 'adoptado'];
const ID_MAXIMO = 2147483647; // límite de INTEGER en PostgreSQL

const unoDe = (cadena, valores) => cadena.isIn(valores).withMessage(`Debe ser uno de: ${valores.join(', ')}`);
const opcional = (campo) => body(campo).optional({ values: 'falsy' });
const texto = (cadena, maximo) => cadena
  .isString().withMessage('Es obligatorio y debe ser un texto').bail()
  .trim().isLength({ min: 1, max: maximo }).withMessage(`Es obligatorio y admite hasta ${maximo} caracteres`);

const id = param('id').isInt({ min: 1, max: ID_MAXIMO }).withMessage('Debe ser un número entero positivo').toInt();

const cuerpo = [
  unoDe(body('especie'), ESPECIES),
  unoDe(body('condicion'), CONDICIONES),
  unoDe(opcional('edad'), EDADES),
  texto(body('direccion'), 200),
  texto(body('reportante'), 100),
  body('telefono').isString().withMessage('Es obligatorio y debe ser un texto').bail()
    .trim().matches(/^0\d{8,9}$/).withMessage('Debe tener 9 o 10 dígitos y empezar con 0'),
  opcional('correo').trim().isEmail().withMessage('No es un correo válido')
    .isLength({ max: 120 }).withMessage('Admite hasta 120 caracteres'),
  texto(opcional('nombre'), 80),
  texto(opcional('referencia'), 200),
  texto(opcional('descripcion'), 2000),
  opcional('fecha').isISO8601({ strict: true }).withMessage('Use el formato AAAA-MM-DDTHH:MM'),
];

const crear = [...cuerpo, unoDe(opcional('urgencia'), URGENCIAS)];

const actualizar = [
  id,
  ...cuerpo,
  unoDe(body('urgencia'), URGENCIAS),
  unoDe(body('estado'), ESTADOS),
  opcional('responsable_id').isInt({ min: 1, max: ID_MAXIMO }).withMessage('Debe ser un número entero positivo').toInt(),
];

const filtro = (campo) => query(campo).optional({ values: 'falsy' });

const listar = [
  unoDe(filtro('especie'), ESPECIES),
  unoDe(filtro('estado'), ESTADOS),
  unoDe(filtro('urgencia'), URGENCIAS),
  unoDe(filtro('orden'), ['recientes', 'urgencia', 'nombre']),
  filtro('buscar').isString().withMessage('Debe ser un texto').bail()
    .trim().isLength({ max: 100 }).withMessage('Admite hasta 100 caracteres'),
  filtro('pagina').isInt({ min: 1, max: 100000 }).withMessage('Debe ser un número entero positivo').toInt(),
  filtro('limite').isInt({ min: 1, max: 50 }).withMessage('Debe estar entre 1 y 50').toInt(),
];

module.exports = { id, crear, actualizar, listar };
