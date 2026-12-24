const { body } = require('express-validator');
const { id } = require('./casoValidator');

const cuerpo = [
  body('nombre').isString().withMessage('Es obligatorio y debe ser un texto').bail()
    .trim().isLength({ min: 3, max: 100 }).withMessage('Debe tener entre 3 y 100 caracteres'),
  body('rol').isIn(['veterinario', 'voluntario']).withMessage('Debe ser uno de: veterinario, voluntario'),
  body('telefono').optional({ values: 'falsy' }).isString().withMessage('Debe ser un texto').bail()
    .trim().matches(/^0\d{8,9}$/).withMessage('Debe tener 9 o 10 dígitos y empezar con 0'),
  body('correo').optional({ values: 'falsy' }).trim().isEmail().withMessage('No es un correo válido')
    .isLength({ max: 120 }).withMessage('Admite hasta 120 caracteres'),
  body('activo').optional().isBoolean({ strict: true }).withMessage('Debe ser true o false'),
];

module.exports = { id, crear: cuerpo, actualizar: [id, ...cuerpo] };
