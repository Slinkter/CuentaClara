# Componentes de negocio · CuentaClara

Dos custom elements de la Capa 4. Reglas comunes:

- Sin Shadow DOM: usan las clases de `styles/components.css`. No tienen CSS propio.
- No importan la API ni el store. Reciben datos por propiedad y avisan con `CustomEvent` (`bubbles: true`). La pantalla (Capa 5) decide qué hacer.
- Todo texto que viene de datos pasa por `esc()` (`js/utils/html.js`).
- Asignar la propiedad vuelve a dibujar el componente.
- Registro: `js/componentes/index.js` define ambos elementos.

## `<cc-movimiento>`

Archivo: `js/componentes/cc-movimiento.js`. Se usa en `movimientos.html` (HU-01).

### Entradas

| Propiedad | Tipo | Descripción |
|---|---|---|
| `movimiento` | `Movimiento` | Ver `js/modelos/tipos.js`. |
| `puedeModificar` | `boolean` | La calcula la pantalla con `puedeModificarMovimiento(movimiento, hoy)`. Por defecto `false`. |

### Render

| Elemento | Contenido |
|---|---|
| Título | `descripcion`. |
| Meta | Etiqueta de la categoría y fecha legible (`05/11/2026`). |
| Etiqueta de tipo | `.badge` con el texto `Gasto` o `Ingreso`. El tipo se entiende sin color. |
| Monto | Con signo: `-S/ 18.50` para gasto, `+S/ 1 200.00` para ingreso. |
| Acciones (si `puedeModificar`) | Botón `Editar` y botón `Eliminar`, con `aria-label` que incluye la descripción (`Eliminar Menú ejecutivo`). |
| Solo lectura (si no) | Texto `Solo lectura (mes anterior)`. Sin botones. |

### Salidas

| Evento | `detail` | Cuándo |
|---|---|---|
| `cc-editar` | `{ id }` | Clic en `Editar`. La pantalla navega a `registrar.html#/editar/<id>`. |
| `cc-solicitar-eliminar` | `{ id, descripcion }` | Clic en `Eliminar`. La pantalla muestra la confirmación en la página; el componente no borra nada. |

## `<cc-barra-presupuesto>`

Archivo: `js/componentes/cc-barra-presupuesto.js`. Se usa en `presupuesto.html` (HU-03).

### Entradas

| Propiedad | Tipo | Descripción |
|---|---|---|
| `resumen` | `ResumenPresupuesto` | `categoria`, `etiqueta`, `gastado`, `limite`, `porcentaje`, `estado` (`normal` \| `cerca` \| `excedido`) y `avisoTexto`. Lo calcula `resumenPresupuestosDelMes`. |

### Render

| Elemento | Contenido |
|---|---|
| Nombre | `etiqueta` de la categoría. |
| Porcentaje | Redondeado: `108 %`. |
| Barra | `.progress` con `role="progressbar"`, `aria-valuenow` (tope 100), `aria-valuemin="0"`, `aria-valuemax="100"` y `aria-label`. Si pasa de 100, añade `aria-valuetext` (`108 % del límite, excedido`). |
| Montos | `S/ 645.50 de S/ 600.00`. Con `limite` 0: `Sin límite definido`. |
| Aviso | `.badge` con ícono y texto, nunca solo color. |
| Acción | Botón `Editar límite` con `aria-label` que incluye la categoría. |

| Estado | Umbral | Badge |
|---|---|---|
| `normal` | menos de 80 % | `✓ Normal` |
| `cerca` | 80 % a 100 % | `⚠ Cerca del límite` |
| `excedido` | más de 100 % | `✖ Te pasaste por S/ X` (texto de `avisoTexto`) |

### Salidas

| Evento | `detail` | Cuándo |
|---|---|---|
| `cc-editar-limite` | `{ categoria }` | Clic en `Editar límite`. |

## Utilidades

`js/utils/html.js`:

- `esc(valor)`: convierte `& < > " '` en entidades. `null` y `undefined` dan texto vacío.
- `emitir(elemento, nombre, detail)`: dispara un `CustomEvent` con `bubbles: true`.

## Vitrina

`componentes-negocio.html` muestra ambos componentes con los datos reales de `datos/` (hoy fijado en `2026-11-23`): un gasto editable, un ingreso editable, un movimiento de mes anterior en solo lectura, las barras en sus 3 estados, un panel con el registro de eventos `cc-*` y una descripción con `<img src=x onerror=alert(1)>` que debe verse como texto.
