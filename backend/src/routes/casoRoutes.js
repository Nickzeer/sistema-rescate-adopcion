const { Router } = require('express');
const controlador = require('../controllers/casoController');
const reglas = require('../validators/casoValidator');
const validar = require('../validators/validar');
const { soloPersonal } = require('../middlewares/autenticacion');

const router = Router();

// Público: consultar y reportar
router.get('/', validar(reglas.listar), controlador.listar);
router.get('/:id', validar(reglas.id), controlador.obtener);
router.get('/:id/historial', validar(reglas.id), controlador.historial);
router.post('/', validar(reglas.crear), controlador.crear);

// Solo personal del refugio
router.put('/:id', soloPersonal, validar(reglas.actualizar), controlador.actualizar);
router.delete('/:id', soloPersonal, validar(reglas.id), controlador.eliminar);

module.exports = router;
