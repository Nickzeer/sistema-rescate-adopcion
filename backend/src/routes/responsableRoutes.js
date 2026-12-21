const { Router } = require('express');
const controlador = require('../controllers/responsableController');
const reglas = require('../validators/responsableValidator');
const validar = require('../validators/validar');
const { soloPersonal } = require('../middlewares/autenticacion');

const router = Router();

// Los datos del equipo solo los maneja el personal del refugio
router.use(soloPersonal);

router.get('/', controlador.listar);
router.get('/:id', validar(reglas.id), controlador.obtener);
router.post('/', validar(reglas.crear), controlador.crear);
router.put('/:id', validar(reglas.actualizar), controlador.actualizar);
router.delete('/:id', validar(reglas.id), controlador.eliminar);

module.exports = router;
