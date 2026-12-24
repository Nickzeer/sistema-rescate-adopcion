const Responsable = require('../models/responsableModel');
const { ErrorHttp } = require('../middlewares/errores');

const noEncontrado = () => new ErrorHttp(404, 'No existe un responsable con ese id');

async function listar(req, res) {
  res.json({ datos: await Responsable.listar() });
}

async function obtener(req, res) {
  const responsable = await Responsable.buscarPorId(req.datos.id);
  if (!responsable) throw noEncontrado();
  res.json({ datos: responsable });
}

async function crear(req, res) {
  const responsable = await Responsable.crear(req.datos);
  res.status(201).location(`/api/responsables/${responsable.id}`).json({
    mensaje: 'Responsable registrado',
    datos: responsable,
  });
}

async function actualizar(req, res) {
  const { id, ...datos } = req.datos;
  const responsable = await Responsable.actualizar(id, datos);
  if (!responsable) throw noEncontrado();
  res.json({ mensaje: 'Responsable actualizado', datos: responsable });
}

async function eliminar(req, res) {
  if (!(await Responsable.eliminar(req.datos.id))) throw noEncontrado();
  res.json({ mensaje: 'Responsable eliminado' });
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
