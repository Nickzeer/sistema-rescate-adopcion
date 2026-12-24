#!/usr/bin/env bash
# Prueba el CRUD de casos con cURL. Abrir con Git Bash mientras el servidor está en marcha.
# Se detiene después de cada petición para poder tomar la captura.
# Para ejecutarlo sin pausas: PAUSA=0 ./probar_api.sh

cd "$(dirname "$0")/.." || exit 1

leer_env() { grep "^$1=" .env | head -1 | cut -d= -f2- | tr -d '\r'; }

if [ ! -f .env ]; then
  echo "No se encontró el archivo .env. Cópielo desde .env.example."
  read -r -p "Enter para cerrar"
  exit 1
fi

PUERTO=$(leer_env PORT)
CLAVE=$(leer_env API_KEY)
URL="http://localhost:${PUERTO:-3000}/api"
RESPUESTA=""

formatear() {
  node -e 'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{try{console.log(JSON.stringify(JSON.parse(t),null,2))}catch{console.log(t)}})'
}

# peticion TITULO METODO RUTA [clave] ; el cuerpo JSON llega por la entrada estándar
peticion() {
  local titulo=$1 metodo=$2 ruta=$3 clave=$4 cuerpo salida
  local opciones=(-s -X "$metodo" -w '\n%{http_code}')
  cuerpo=$(cat)
  [ -n "$clave" ] && opciones+=(-H "x-api-key: $CLAVE")
  [ -n "$cuerpo" ] && opciones+=(-H "Content-Type: application/json" --data-binary @-)

  [ "$PAUSA" = "0" ] || clear
  printf '\n\033[1;36m== %s ==\033[0m\n' "$titulo"
  printf '\033[1;33m$ curl -X %s "%s"' "$metodo" "$URL$ruta"
  [ -n "$clave" ] && printf ' -H "x-api-key: ********"'
  [ -n "$cuerpo" ] && printf ' -H "Content-Type: application/json" -d \047%s\047' "$cuerpo"
  printf '\033[0m\n\n'

  if ! salida=$(printf '%s' "$cuerpo" | curl "${opciones[@]}" "$URL$ruta"); then
    echo "No hay respuesta en $URL. Inicie el servidor con: npm start"
    read -r -p "Enter para cerrar" < /dev/tty
    exit 1
  fi
  RESPUESTA=${salida%$'\n'*}
  printf '\033[1;32mHTTP %s\033[0m\n' "${salida##*$'\n'}"
  printf '%s' "$RESPUESTA" | formatear
  [ "$PAUSA" = "0" ] || { echo; read -r -p "Tome la captura y presione Enter para continuar" < /dev/tty; }
}

peticion "GET: estado del servidor" GET /salud < /dev/null

peticion "POST: registrar un caso" POST /casos <<'JSON'
{
  "especie": "perro",
  "nombre": "Toby",
  "edad": "joven",
  "condicion": "herido",
  "urgencia": "alta",
  "direccion": "Av. Manabí y calle Córdova",
  "reportante": "Ana Mendoza",
  "telefono": "0991234567"
}
JSON
ID=$(printf '%s' "$RESPUESTA" | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)

peticion "GET: consultar el caso creado" GET "/casos/$ID" < /dev/null
peticion "GET: listar casos con filtros" GET "/casos?especie=perro&orden=urgencia&limite=2" < /dev/null

peticion "PUT: actualizar el caso" PUT "/casos/$ID" clave <<'JSON'
{
  "especie": "perro",
  "nombre": "Toby",
  "edad": "joven",
  "condicion": "herido",
  "urgencia": "media",
  "estado": "tratamiento",
  "direccion": "Av. Manabí y calle Córdova",
  "reportante": "Ana Mendoza",
  "telefono": "0991234567",
  "responsable_id": 1
}
JSON

peticion "GET: historial de estados" GET "/casos/$ID/historial" < /dev/null
peticion "DELETE: intento sin clave" DELETE "/casos/$ID" < /dev/null
peticion "DELETE: eliminar el caso" DELETE "/casos/$ID" clave < /dev/null
peticion "GET: comprobar que ya no existe" GET "/casos/$ID" < /dev/null

echo
echo "Pruebas terminadas."
[ "$PAUSA" = "0" ] || read -r -p "Enter para cerrar" < /dev/tty
