// Acceso a la tabla casos. Todas las consultas usan parámetros ($1, $2...).
const { pool, transaccion } = require('../config/db');

const CAMPOS = [
  'especie', 'nombre', 'edad', 'condicion', 'urgencia', 'estado', 'direccion',
  'referencia', 'fecha', 'descripcion', 'reportante', 'telefono', 'correo', 'responsable_id',
];

const ORDENES = {
  recientes: 'c.fecha DESC, c.id DESC',
  urgencia: "array_position(ARRAY['alta','media','baja'], c.urgencia::text), c.fecha DESC, c.id DESC",
  nombre: 'c.nombre ASC NULLS LAST, c.id DESC',
};

const SELECT_CASO = `
  SELECT c.*, r.nombre AS responsable
  FROM casos c
  LEFT JOIN responsables r ON r.id = c.responsable_id`;

async function listar({ especie, estado, urgencia, buscar, orden = 'recientes', pagina = 1, limite = 10 }) {
  const condiciones = [];
  const valores = [];

  for (const [columna, valor] of Object.entries({ especie, estado, urgencia })) {
    if (valor) {
      valores.push(valor);
      condiciones.push(`c.${columna} = $${valores.length}`);
    }
  }

  if (buscar) {
    // Se escapan % y _ para que se busquen como texto normal
    valores.push(`%${buscar.replace(/[\\%_]/g, '\\$&')}%`);
    const n = valores.length;
    condiciones.push(`(c.nombre ILIKE $${n} OR c.codigo ILIKE $${n} OR c.direccion ILIKE $${n})`);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  const total = await pool.query(`SELECT count(*)::int AS total FROM casos c ${where}`, valores);
  const filas = await pool.query(
    `${SELECT_CASO} ${where} ORDER BY ${ORDENES[orden]}
     LIMIT $${valores.length + 1} OFFSET $${valores.length + 2}`,
    [...valores, limite, (pagina - 1) * limite],
  );

  return { casos: filas.rows, total: total.rows[0].total };
}

async function buscarPorId(id, conexion = pool) {
  const { rows } = await conexion.query(`${SELECT_CASO} WHERE c.id = $1`, [id]);
  return rows[0] || null;
}

async function crear(datos) {
  // Solo se insertan los campos enviados; el resto toma el valor por defecto de la tabla
  const campos = CAMPOS.filter((campo) => datos[campo] !== undefined);
  const marcadores = campos.map((_, i) => `$${i + 1}`).join(', ');

  return transaccion(async (cliente) => {
    const { rows } = await cliente.query(
      `INSERT INTO casos (${campos.join(', ')}) VALUES (${marcadores}) RETURNING id, estado`,
      campos.map((campo) => datos[campo]),
    );
    await registrarEstado(cliente, rows[0].id, null, rows[0].estado);
    return buscarPorId(rows[0].id, cliente);
  });
}

async function actualizar(id, datos) {
  return transaccion(async (cliente) => {
    const actual = await cliente.query('SELECT estado, fecha FROM casos WHERE id = $1 FOR UPDATE', [id]);
    if (actual.rowCount === 0) return null;

    // PUT reemplaza el caso completo: un campo opcional que no llega queda vacío.
    // La fecha del rescate es obligatoria en la tabla, así que se conserva la anterior.
    const nuevo = { ...datos, fecha: datos.fecha ?? actual.rows[0].fecha };
    const asignaciones = CAMPOS.map((campo, i) => `${campo} = $${i + 2}`).join(', ');
    await cliente.query(
      `UPDATE casos SET ${asignaciones}, actualizado_en = now() WHERE id = $1`,
      [id, ...CAMPOS.map((campo) => nuevo[campo] ?? null)],
    );

    if (actual.rows[0].estado !== datos.estado) {
      await registrarEstado(cliente, id, actual.rows[0].estado, datos.estado);
    }
    return buscarPorId(id, cliente);
  });
}

async function eliminar(id) {
  const { rowCount } = await pool.query('DELETE FROM casos WHERE id = $1', [id]);
  return rowCount > 0;
}

async function historial(id) {
  const { rows } = await pool.query(
    `SELECT estado_anterior, estado_nuevo, fecha
     FROM historial_estados WHERE caso_id = $1 ORDER BY fecha, id`,
    [id],
  );
  return rows;
}

function registrarEstado(cliente, casoId, anterior, nuevo) {
  return cliente.query(
    'INSERT INTO historial_estados (caso_id, estado_anterior, estado_nuevo) VALUES ($1, $2, $3)',
    [casoId, anterior, nuevo],
  );
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar, historial };
