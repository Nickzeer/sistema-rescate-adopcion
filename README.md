# sistema-rescate-adopcion

Sistema de gestión de rescates y adopción de animales.

**Backend:** la API REST (Node.js, Express y PostgreSQL) está en la carpeta [`backend/`](backend/README.md), con su guía de instalación y las variables de entorno.

**Frontend:** la SPA en Angular está en el repositorio [`rescate-animal-web`](https://github.com/Nickzeer/rescate-animal-web).

## UI Kit (CSS3 puro)

Biblioteca de componentes reutilizables para mantener la misma línea gráfica en todas las pantallas del sistema. No usa frameworks (nada de Bootstrap ni Tailwind), todo está hecho con CSS3.

### Archivos

| Archivo | Descripción |
|---|---|
| `index.html` | Página de demostración con todos los componentes |
| `style.css` | Variables y estilos de los componentes |
| `README.md` | Esta guía |

Para verlo solo hay que abrir `index.html` en el navegador.

### Cómo usarlo

Enlazar la hoja de estilos en el `<head>`:

```html
<link rel="stylesheet" href="style.css">
```

Los nombres de las clases siguen la idea de BEM: un bloque (`.card`), sus partes (`.card__titulo`) y sus variantes (`.card--urgente`).

---

### 1. Variables (design system)

Están en `:root` al inicio de `style.css`. Si se quiere cambiar un color se cambia solo ahí.

| Variable | Uso |
|---|---|
| `--color-primario` | Acciones principales, cabecera, enlaces |
| `--color-secundario` | Acciones de apoyo |
| `--color-exito` | Casos estables, adoptados |
| `--color-error` | Urgencia alta, eliminar |
| `--color-advertencia` | Urgencia media |

También hay variables para tipografía (`--texto-sm`, `--texto-lg`...), espacios (`--espacio-1` a `--espacio-7`), bordes redondeados (`--radio-sm`, `--radio-md`...) y sombras (`--sombra-sm`, `--sombra-md`).

Se aplica `box-sizing: border-box` a todos los elementos.

### 2. Botones

Siempre va la clase `.btn` y luego el tipo:

```html
<button class="btn btn--primario">Registrar rescate</button>
<button class="btn btn--secundario">Ver historial</button>
<button class="btn btn--peligro">Eliminar registro</button>
```

Modificadores que se pueden sumar:

- `.btn--contorno` → solo borde, fondo transparente
- `.btn--sm` → botón pequeño
- `.btn--bloque` → ocupa todo el ancho

Estados: `:hover` oscurece el color, `:focus` muestra un contorno para quien navega con teclado y `disabled` lo pone gris.

### 3. Formularios

Cada campo va dentro de un `.campo` con su `label`. Los `input`, `select` y `textarea` usan la misma clase `.control`.

```html
<div class="campo">
  <label class="campo__etiqueta campo__etiqueta--requerido" for="nombre">Nombre del animal</label>
  <input class="control" type="text" id="nombre" placeholder="Ej. Luna">
</div>

<div class="campo">
  <label class="campo__etiqueta" for="especie">Especie</label>
  <select class="control" id="especie">
    <option>Perro</option>
    <option>Gato</option>
  </select>
</div>
```

- `.campo__etiqueta--requerido` agrega el asterisco rojo.
- `.campo__ayuda` para un texto de ayuda debajo del campo.
- Para marcar un error: `.control--error` o `aria-invalid="true"`, con un `.campo__error` para el mensaje.
- `.formulario__fila` pone dos campos lado a lado (en celular pasan a uno).

### 4. Tarjetas (cards)

```html
<article class="card card--urgente">
  <div class="card__media">...imagen o ícono...</div>
  <div class="card__cuerpo">
    <div class="card__etiquetas">
      <span class="badge badge--alta">Urgencia alta</span>
    </div>
    <h3 class="card__titulo">Luna</h3>
    <p class="card__subtitulo">Perra mestiza · Caso #R-0142</p>
    <dl class="card__datos">
      <dt>Edad aprox.</dt><dd>2 años</dd>
    </dl>
  </div>
  <div class="card__pie">
    <a href="#" class="btn btn--primario btn--sm">Ver ficha</a>
  </div>
</article>
```

Borde lateral según urgencia: `.card--urgente` (rojo), `.card--atencion` (amarillo) y `.card--estable` (verde). Tienen sombra con `box-shadow`, bordes redondeados y se levantan un poco al pasar el mouse.

### 5. Badges

```html
<span class="badge badge--alta">Alta</span>
<span class="badge badge--media">Media</span>
<span class="badge badge--baja">Baja</span>
```

| Clase | Significado |
|---|---|
| `.badge--alta` / `--media` / `--baja` | Urgencia del caso |
| `.badge--rescatado` | Recién rescatado |
| `.badge--tratamiento` | En tratamiento veterinario |
| `.badge--adopcion` | Disponible para adopción |
| `.badge--adoptado` | Ya fue adoptado |
| `.badge--simple` | Sin el punto de color |

---

### Accesibilidad y responsive

- Los colores de texto y fondo cumplen el contraste mínimo de 4.5:1 (WCAG AA).
- Todos los elementos interactivos tienen un estado de foco visible.
- Botones y campos miden al menos 44px de alto para tocarlos bien en el celular.
- Los badges siempre tienen texto, no dependen solo del color.
- Hay un enlace "Saltar al contenido" para quien usa teclado o lector de pantalla.
- Se respeta `prefers-reduced-motion` (sin animaciones si el usuario lo pidió).
- Las tarjetas usan una grilla que se acomoda sola; el formulario pasa a una columna en pantallas de menos de 600px.

## Páginas del sistema (layout responsivo)

El UI Kit se integró en las tres páginas principales del sistema. Las tres enlazan `style.css` y tienen la metaetiqueta `viewport`.

| Página | Contenido | Técnica de layout |
|---|---|---|
| `dashboard.html` | Indicadores, casos urgentes, actividad reciente, casos por especie y voluntarios | Grid de 4 columnas para indicadores y `grid-template-areas` para contenido + columna lateral |
| `reportar.html` | Formulario de reporte con columna de ayuda | Grid de 2 columnas (formulario y ayuda), filas de 2 y 3 campos |
| `rescates.html` | Filtros, listado de casos en tarjetas y paginación | Grid para filtros y tarjetas, Flexbox para resultados y paginación |

La barra de navegación usa Flexbox y marca la página actual con `aria-current="page"`.

### Puntos de quiebre (media queries)

| Ancho | Comportamiento |
|---|---|
| Más de 900px (escritorio) | Contenido + columna lateral, 4 indicadores en fila, 3 tarjetas por fila |
| 601px – 900px (tablet) | Una sola columna principal, 2 indicadores y 2 tarjetas por fila, la ayuda del formulario pasa abajo |
| Hasta 600px (celular) | Todo en una columna, menú de navegación debajo del logo, botones a todo el ancho |

### Ramas

Se trabajó con Git Flow:

- `main` → versión estable
- `develop` → integración
- `feature/ui-kit` → desarrollo de este kit (fusionada en `develop`)
- `feature/responsive-layout` → integración del kit en las páginas y diseño responsivo

---

Autor: Jasef Nicolas Meza Cevallos
Ultima revision: 02/12/2026
