-- Datos de ejemplo: los mismos casos que muestran dashboard.html y rescates.html.
-- Los datos de contacto son ficticios.

INSERT INTO responsables (id, nombre, rol, telefono, correo) VALUES
  (1, 'Dra. Andrea Vera', 'veterinario', '0990000001', 'andrea.vera@example.com'),
  (2, 'María Loor',       'voluntario',  '0990000002', 'maria.loor@example.com'),
  (3, 'Carlos Zambrano',  'voluntario',  '0990000003', 'carlos.zambrano@example.com');

INSERT INTO casos
  (id, especie, nombre, edad, condicion, urgencia, estado, direccion, fecha, descripcion, reportante, telefono, responsable_id)
VALUES
  (98,  'perro', 'Canela', 'adulto',   'abandonado', 'baja',  'adoptado',    'Calle 13 de Mayo',      '2026-10-15 09:00', 'Perra mestiza',                'Reportante de prueba 1', '0980000001', NULL),
  (121, 'perro', 'Rocky',  'adulto',   'abandonado', 'baja',  'adopcion',    'Mercado municipal',     '2026-11-02 10:30', 'Perro labrador',               'Reportante de prueba 2', '0980000002', NULL),
  (142, 'perro', 'Luna',   'joven',    'herido',     'alta',  'tratamiento', 'Av. Universitaria',     '2026-11-24 16:15', 'Perra mestiza',                'Reportante de prueba 3', '0980000003', 1),
  (147, 'gato',  'Michi',  'cachorro', 'enfermo',    'media', 'rescatado',   'Parque central',        '2026-11-27 08:20', 'Gato atigrado',                'Reportante de prueba 4', '0980000004', 2),
  (149, 'fauna', NULL,     'adulto',   'herido',     'media', 'tratamiento', 'Parque Forestal',       '2026-11-30 18:45', 'Lechuza sin nombre',           'Reportante de prueba 5', '0980000005', 1),
  (150, 'gato',  'Kiara',  'joven',    'enfermo',    'alta',  'rescatado',   'Barrio Los Tamarindos', '2026-12-01 07:50', 'Gata siamesa',                 'Reportante de prueba 6', '0980000006', NULL);

INSERT INTO historial_estados (caso_id, estado_nuevo, fecha)
SELECT id, estado, fecha FROM casos;

-- Las secuencias continúan después de los datos de ejemplo (el siguiente caso será R-0151)
SELECT setval(pg_get_serial_sequence('responsables', 'id'), 3);
SELECT setval(pg_get_serial_sequence('casos', 'id'), 150);
