// Recibe la petición, llama al modelo y arma la respuesta. Aquí no hay SQL.
const Caso = require('../models/casoModel');
const { ErrorHttp } = require('../middlewares/errores');

// El público puede ver los casos, pero no los datos de quien reportó.
function segunPermiso(caso, esPersonal) {
  if (esPersonal) return caso;
  const { reportante, telefono, correo, ...publico } = caso;
  return publico;
}

const noEncontrado = () => new ErrorHttp(404, 'No existe un caso con ese id');

async function listar(req, res) {
  const { pagina = 1, limite = 10 } = req.datos;
  const { casos, total } = await Caso.listar(req.datos);
  res.json({
    datos: casos.map((caso) => segunPermiso(caso, req.esPersonal)),
    paginacion: { pagina, limite, total, paginas: Math.ceil(total / limite) },
  });
}

async function obtener(req, res) {
  const caso = await Caso.buscarPorId(req.datos.id);
  if (!caso) throw noEncontrado();
  res.json({ datos: segunPermiso(caso, req.esPersonal) });
}

async function crear(req, res) {
  // Un reporte nuevo siempre empieza como "rescatado" y sin responsable
  const { estado, responsable_id, ...datos } = req.datos;
  const caso = await Caso.crear(datos);
  res.status(201).location(`/api/casos/${caso.id}`).json({
    mensaje: `Caso ${caso.codigo} registrado`,
    datos: caso,
  });
}

async function actualizar(req, res) {
  const { id, ...datos } = req.datos;
  const caso = await Caso.actualizar(id, datos);
  if (!caso) throw noEncontrado();
  res.json({ mensaje: `Caso ${caso.codigo} actualizado`, datos: caso });
}

async function eliminar(req, res) {
  if (!(await Caso.eliminar(req.datos.id))) throw noEncontrado();
  res.json({ mensaje: 'Caso eliminado' });
}

async function historial(req, res) {
  const caso = await Caso.buscarPorId(req.datos.id);
  if (!caso) throw noEncontrado();
  res.json({ codigo: caso.codigo, datos: await Caso.historial(caso.id) });
}

module.exports = { listar, obtener, crear, actualizar, eliminar, historial };
