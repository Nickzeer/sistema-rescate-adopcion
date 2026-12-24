// Acceso a la tabla responsables (voluntarios y veterinarios).
const { pool } = require('../config/db');

async function listar() {
  const { rows } = await pool.query(
    `SELECT r.*, count(c.id)::int AS casos_activos
     FROM responsables r
     LEFT JOIN casos c ON c.responsable_id = r.id AND c.estado <> 'adoptado'
     GROUP BY r.id ORDER BY r.nombre`,
  );
  return rows;
}

async function buscarPorId(id) {
  const { rows } = await pool.query('SELECT * FROM responsables WHERE id = $1', [id]);
  return rows[0] || null;
}

async function crear({ nombre, rol, telefono, correo, activo = true }) {
  const { rows } = await pool.query(
    `INSERT INTO responsables (nombre, rol, telefono, correo, activo)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [nombre, rol, telefono ?? null, correo ?? null, activo],
  );
  return rows[0];
}

async function actualizar(id, { nombre, rol, telefono, correo, activo = true }) {
  const { rows } = await pool.query(
    `UPDATE responsables SET nombre = $2, rol = $3, telefono = $4, correo = $5, activo = $6
     WHERE id = $1 RETURNING *`,
    [id, nombre, rol, telefono ?? null, correo ?? null, activo],
  );
  return rows[0] || null;
}

async function eliminar(id) {
  const { rowCount } = await pool.query('DELETE FROM responsables WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };
