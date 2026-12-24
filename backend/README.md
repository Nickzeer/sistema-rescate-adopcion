# Backend: API REST del Sistema de Control de Rescate

Servidor en **Node.js + Express** con base de datos **PostgreSQL**. Gestiona los casos de rescate y el equipo de voluntarios y veterinarios.

## Requisitos

- Node.js 20 o superior
- PostgreSQL 13 o superior en ejecución

## Instalación

```bash
cd backend
npm install
cp .env.example .env     # luego editar .env con la clave de PostgreSQL y la API_KEY
npm run db:init          # crea la base de datos, las tablas y los datos de ejemplo
npm start                # http://localhost:3000/api
```

`npm run db:reset` borra las tablas y las vuelve a crear con los datos de ejemplo.

## Variables de entorno

Las credenciales van en el archivo `.env`, que está en `.gitignore` y **no se sube al repositorio**. En `.env.example` está la plantilla.

| Variable | Obligatoria | Descripción | Ejemplo |
|---|---|---|---|
| `PORT` | No | Puerto del servidor | `3000` |
| `DB_HOST` | Sí | Servidor de PostgreSQL | `localhost` |
| `DB_PORT` | No | Puerto de PostgreSQL | `5432` |
| `DB_NAME` | Sí | Nombre de la base de datos | `rescate_animal` |
| `DB_USER` | Sí | Usuario de PostgreSQL | `postgres` |
| `DB_PASSWORD` | Sí | Clave de ese usuario | la que se puso al instalar PostgreSQL |
| `API_KEY` | Sí | Clave del personal del refugio | una cadena larga y difícil de adivinar |
| `CORS_ORIGIN` | No | Origen permitido para el frontend; varios separados por coma | `http://localhost:4200` |
| `DATABASE_URL` | En la nube | Conexión completa a PostgreSQL. Si existe, reemplaza a las variables `DB_*` | `postgresql://usuario:clave@servidor/base` |
| `TRUST_PROXY` | En la nube | Cantidad de proxies delante del servidor, para reconocer la IP del visitante | `3` |

Si falta una variable obligatoria, el servidor no arranca e indica cuál es.

## Estructura

```
backend/
├── db/
│   ├── schema.sql          Tablas, restricciones e índices
│   └── seed.sql            Datos de ejemplo
├── pruebas/
│   ├── API_Rescate.postman_collection.json
│   └── probar_api.sh       Pruebas con cURL (Git Bash)
├── scripts/
│   └── iniciarBaseDatos.js
└── src/
    ├── config/             Variables de entorno y conexión
    ├── models/             Consultas SQL
    ├── validators/         Reglas para los datos de entrada
    ├── controllers/        Reciben la petición y arman la respuesta
    ├── routes/             Rutas y permisos
    ├── middlewares/        Autenticación y manejo de errores
    ├── app.js
    └── server.js
```

Recorrido de una petición: `ruta → permiso → validación → controlador → modelo → PostgreSQL`.

## Endpoints

Las rutas marcadas con 🔒 necesitan la cabecera `x-api-key`.

### Casos

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| GET | `/api/casos` | Lista con filtros y paginación | 200 |
| GET | `/api/casos/:id` | Un caso | 200, 404 |
| GET | `/api/casos/:id/historial` | Cambios de estado del caso | 200, 404 |
| POST | `/api/casos` | Registra un caso | 201, 400 |
| PUT 🔒 | `/api/casos/:id` | Reemplaza los datos del caso | 200, 400, 401, 404 |
| DELETE 🔒 | `/api/casos/:id` | Elimina el caso y su historial | 200, 401, 404 |

Filtros de `GET /api/casos`: `especie`, `estado`, `urgencia`, `buscar` (nombre, código o lugar), `orden` (`recientes`, `urgencia`, `nombre`), `pagina` y `limite` (máximo 50).

Valores permitidos:

| Campo | Valores |
|---|---|
| `especie` | `perro`, `gato`, `fauna` |
| `edad` | `cachorro`, `joven`, `adulto`, `mayor` |
| `condicion` | `herido`, `enfermo`, `abandonado`, `atrapado` |
| `urgencia` | `alta`, `media`, `baja` |
| `estado` | `rescatado`, `tratamiento`, `adopcion`, `adoptado` |

- Al crear un caso son obligatorios `especie`, `condicion`, `direccion`, `reportante` y `telefono`. El caso siempre empieza en `rescatado`.
- En PUT también son obligatorios `urgencia` y `estado`. Los campos opcionales que no se envían quedan vacíos, excepto `fecha`, que se conserva.
- El nombre, teléfono y correo de quien reporta solo se devuelven en la respuesta al crear el caso y al personal con clave.

### Responsables 🔒

`GET /api/responsables`, `GET /api/responsables/:id`, `POST /api/responsables`, `PUT /api/responsables/:id` y `DELETE /api/responsables/:id`.

Campos: `nombre` y `rol` (`veterinario` o `voluntario`) obligatorios; `telefono`, `correo` y `activo` opcionales.

### Estado del servidor

`GET /api/salud` confirma que el servidor responde y que la base de datos está conectada.

### Formato de los errores

```json
{
  "error": "Hay datos que no son válidos",
  "detalles": [{ "campo": "especie", "mensaje": "Debe ser uno de: perro, gato, fauna" }]
}
```

## Pruebas

**Postman:** importar `pruebas/API_Rescate.postman_collection.json`, escribir en la variable `apiKey` de la colección la misma clave del `.env` y ejecutar las peticiones en orden. Los `id` se guardan solos.

**La misma colección desde la consola (Newman):**

```bash
npx newman run pruebas/API_Rescate.postman_collection.json --env-var "apiKey=SU_CLAVE"
```

**cURL:** con el servidor en marcha, abrir `pruebas/probar_api.sh` con Git Bash.

## Seguridad

- Consultas parametrizadas para evitar inyección SQL.
- Validación de todos los datos de entrada; los campos desconocidos se descartan.
- Clave en cabecera para las operaciones del personal.
- Cabeceras HTTP seguras (`helmet`), CORS limitado a un origen y límite de 300 peticiones cada 15 minutos.
- Los errores internos se registran en la consola y no se muestran al cliente.

## Despliegue en la nube

| Parte | Servicio |
|---|---|
| Base de datos | Neon (PostgreSQL) |
| API REST | Render (Web Service) |
| Frontend | Vercel (repositorio aparte) |

Configuración del servicio en Render:

| Campo | Valor |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install && npm run db:init` |
| Start Command | `npm start` |
| Variables | `DATABASE_URL`, `API_KEY`, `CORS_ORIGIN`, `TRUST_PROXY=3` |

`npm run db:init` crea las tablas la primera vez y no toca los datos si ya existen, por eso puede ejecutarse en cada despliegue.

## Pendiente

- Subida de la foto del animal.
