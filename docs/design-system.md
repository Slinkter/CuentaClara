# Design system · CuentaClara

Definición previa a programar. Fuentes: `docs/historias-de-usuario.md` (HU-01, HU-02, HU-03), `docs/ux.md`, wireframes `docs/wireframes/01..03`. Los valores hex de este documento son la propuesta inicial; cuando exista `styles/tokens.css`, será la única fuente de color.

Contraste: calculado con luminancia relativa WCAG. Texto ≥ 4.5:1; barras, bordes de controles y foco ≥ 3:1. Todos los pares de la sección 5 cumplen en claro y oscuro.

## 1. Inventario

Lo que necesitan `movimientos.html`, `registrar.html` y `presupuesto.html`. Ningún archivo de `styles/` existe aún, así que no hay estilos repetidos que consolidar.

| Tipo | Elemento | Usado en | HU |
|---|---|---|---|
| Token | Primitivos de color, espaciado, tipografía, radios | Todas | Todas |
| Token | Semánticos de texto, fondo, borde, foco | Todas | Todas |
| Token | Tokens de presupuesto (`--color-budget-*`) | presupuesto | HU-03 |
| Componente | `.app-header`, `.btn`, `.field`, `.chip`, `.badge`, `.alert`, `.state`, `.skeleton`, `.progress` | Todas | HU-01/02/03 |
| Componente negocio | `<cc-movimiento>`, `<cc-barra-presupuesto>` | movimientos, presupuesto | HU-01, HU-03 |

## 2. Flujos de usuario

**Registrar un gasto rápido en móvil (HU-02).**

| Paso | Qué hace Diego | Pantalla y zona | Componentes | Estados |
|---|---|---|---|---|
| 1 | Toca `+ Registrar` | `movimientos.html`, abajo | `.btn` primary | default, focus |
| 2 | Elige `Gasto` y categoría | `registrar.html`, parte superior | `.field` (select), `.chip` | error si no elige |
| 3 | Escribe monto, fecha, descripción | `registrar.html`, centro | `.field`, contador `0/60` | error inline, sin borrar lo escrito |
| 4 | Toca `Guardar movimiento` | `registrar.html`, abajo | `.btn` primary `48 px` | cargando, éxito (`role="status"`), error (`role="alert"`) |

**Filtrar movimientos del mes (HU-01).**

| Paso | Qué hace Diego | Pantalla y zona | Componentes | Estados |
|---|---|---|---|---|
| 1 | Cambia el mes | `movimientos.html`, arriba | `.field` (select mes) | cargando (`.skeleton`) |
| 2 | Toca una categoría | `movimientos.html`, fila de `.chip` | `.chip` con `aria-pressed` | activo con texto/borde, no solo color |
| 3 | Revisa la lista y el total | `movimientos.html`, centro | `<cc-movimiento>`, `.card` | vacío con botón de acción, error con `Reintentar` |

**Revisar y ajustar presupuestos (HU-03).**

| Paso | Qué hace Diego | Pantalla y zona | Componentes | Estados |
|---|---|---|---|---|
| 1 | Ve el avance por categoría | `presupuesto.html`, centro | `<cc-barra-presupuesto>` | normal, cerca del límite, excedido |
| 2 | Edita el límite de una categoría | `presupuesto.html`, tarjeta | `.field` numérico | error inline |
| 3 | Guarda | `presupuesto.html`, abajo | `.btn` primary | cargando, confirmación (`role="status"`) |

## 3. Primitivas de layout

- `.container`: ancho máximo y márgenes laterales de `1rem` (16 px) en todos los tamaños.
- `.stack`: columna vertical con espacio uniforme entre hijos.
- `.cluster`: fila que envuelve con espacio uniforme (chips, botones).
- `.split`: dos columnas solo a partir del breakpoint.

Un único breakpoint: `@media (min-width: 48rem)` (768 px).
- `< 48rem` (360 px): 1 columna. Botones primarios a ancho completo, abajo.
- `≥ 48rem`: 2 columnas (`.split`) para el resumen. Desktop `≥ 1024 px` mantiene el mismo breakpoint.

## 4. Catálogo de componentes

| Componente | Estado | Propósito | Variantes | Usado en |
|---|---|---|---|---|
| `.app-header` | nuevo | Nombre de la app y navegación `<nav aria-label>` | — | todas |
| `.app-nav` | nuevo | Barra de navegación inferior (`Movimientos`, `Registrar`, `Presupuesto`) con `<nav aria-label>`. Página activa con `aria-current="page"` y subrayado | — | todas |
| `.action-bar` | nuevo | Contenedor fijo sobre `.app-nav` con el botón primario (`+ Registrar gasto`, `Guardar movimiento`) en la zona del pulgar | — | movimientos, registrar |
| `.segmented` | nuevo | Selector de dos opciones con radios nativos (`Gasto` / `Ingreso`). La opción activa muestra ✓ y borde grueso | — | registrar |
| `.btn` | nuevo | Acción | `primary`, `secondary`, `danger`, `ghost` | todas |
| `.field` | nuevo | Etiqueta visible + control + mensaje de error | `text`, `number`, `select`, `date` | registrar, presupuesto |
| `.card` | nuevo | Contenedor de resumen o tarjeta por categoría | — | movimientos, presupuesto |
| `.chip` | nuevo | Filtro de categoría | default, activo (`aria-pressed`) | movimientos, registrar |
| `.badge` | nuevo | Etiqueta de estado con ícono | `ok`, `warn`, `over`, `neutral` | presupuesto, movimientos |
| `.alert` | nuevo | Aviso de error o información | `error` (`role="alert"`), `info` (`role="status"`) | todas |
| `.state` | nuevo | Estado vacío con botón de acción | — | movimientos, presupuesto |
| `.skeleton` | nuevo | Carga (`aria-hidden="true"`) | — | movimientos, presupuesto |
| `.progress` | nuevo | Base visual de la barra | — | `<cc-barra-presupuesto>` |
| `<cc-movimiento>` | negocio, futuro | Fila tocable: descripción, categoría, fecha, monto con signo y `Gasto`/`Ingreso` | — | movimientos |
| `<cc-barra-presupuesto>` | negocio, futuro | Barra de consumo con límite, gastado, restante o excedido, porcentaje y aviso | `ok`, `warn`, `over` | presupuesto |

`<cc-movimiento>` usa `.list-row` (`__principal`, `__titulo`, `__lado`, `__monto`, `__acciones`), `.badge` y `.btn`. `<cc-barra-presupuesto>` usa `.card--ok|warn|over`, `.progress` (`--ok|warn|over`, `__fill`), `.badge` y `.btn--ghost`. Ambos elementos se muestran como bloque y no llevan CSS propio. Utilidades añadidas: `.stack--s` y `.cluster--entre`. Contrato de los componentes: [componentes-negocio.md](componentes-negocio.md).

## 5. Design tokens en 3 capas

### Capa 1 · Primitivos

| Token | Valor | Para qué |
|---|---|---|
| `--gris-0` | `#FFFFFF` | fondo claro |
| `--gris-100` | `#EEEEEB` | bordes suaves |
| `--gris-600` | `#5C5C58` | texto secundario claro |
| `--gris-900` | `#1A1A18` | texto principal claro |
| `--gris-950` | `#141413` | fondo oscuro |
| `--gris-200` | `#B5B5B0` | texto secundario oscuro |
| `--verde-100` / `--verde-500` / `--verde-800` | `#E3F1E6` / `#3E8E4F` / `#1F4D2A` | estado normal |
| `--ambar-100` / `--ambar-500` / `--ambar-800` | `#FFF1CC` / `#B87A00` / `#6B4400` | advertencia |
| `--rojo-100` / `--rojo-600` / `--rojo-800` | `#FBE0DE` / `#B3261E` / `#8E1B12` | excedido |
| `--azul-600` | `#1F5FBF` | foco y botón primario |
| `--espacio-1` … `--espacio-6` | `4, 8, 12, 16, 24, 32 px` | escala de espaciado |
| `--fuente-base` | `1rem` | mínimo de inputs |
| `--radio-m` | `8px` | tarjetas y campos |

### Capa 2 · Semánticos (claro / oscuro)

Fondo y texto general:

| Token | Claro | Oscuro | Contraste mínimo |
|---|---|---|---|
| `--color-fondo` | `#FFFFFF` | `#141413` | — |
| `--color-texto` | `#1A1A18` | `#EDEDEA` | 17.4:1 / 15.7:1 |
| `--color-texto-secundario` | `#5C5C58` | `#B5B5B0` | 6.7:1 / 9.0:1 |
| `--color-borde` | `#EEEEEB` | `#3A3A38` | decorativo (divisores) |
| `--color-borde-control` | `#767672` | `#8A8A85` | borde de `.field`, `.chip`, `.btn` secondary: 4.5:1 / 5.2:1 |
| `--color-foco` | `#1F5FBF` | `#7AA7F0` | 6.1:1 / 7.6:1 sobre fondo |
| `--color-accion` (fondo `.btn` primary) | `#1F5FBF` | `#7AA7F0` | texto `#FFFFFF` 6.1:1 / `#141413` 7.6:1 |

Presupuesto (3 estados). Pares de texto ≥ 4.5:1 sobre su fondo; barra ≥ 3:1 sobre su fondo.

| Token | Claro | Oscuro | Par probado |
|---|---|---|---|
| `--color-budget-ok-bg` | `#E3F1E6` | `#1E3A25` | fondo |
| `--color-budget-ok-text` | `#1F4D2A` | `#A8E0B5` | texto: 8.4:1 / 8.3:1 |
| `--color-budget-ok-bar` | `#3E8E4F` | `#5DB870` | barra: 3.5:1 / 5.1:1 |
| `--color-budget-warn-bg` | `#FFF1CC` | `#4A3A10` | fondo |
| `--color-budget-warn-text` | `#6B4400` | `#FFD97A` | texto: 7.6:1 / 8.1:1 |
| `--color-budget-warn-bar` | `#B87A00` | `#E0A100` | barra: 3.2:1 / 4.9:1 |
| `--color-budget-over-bg` | `#FBE0DE` | `#4A1D1A` | fondo |
| `--color-budget-over-text` | `#8E1B12` | `#FFB4AB` | texto: 7.3:1 / 8.4:1 |
| `--color-budget-over-bar` | `#B3261E` | `#E5736A` | barra: 5.2:1 / 4.7:1 |

Estados del presupuesto. Cada estado se identifica con texto, ícono y patrón, nunca solo con color:

| Estado | Umbral | Texto exacto | Ícono | Patrón de barra | Anuncio |
|---|---|---|---|---|---|
| Normal | < 80 % | sin aviso (muestra porcentaje) | ✓ | sólido | — |
| Advertencia | 80 % – 100 % | `"Cerca del límite"` | ⚠ | rayado diagonal | `aria-valuenow` + texto |
| Excedido | > 100 % | `"Te pasaste por S/ X"` (X = diferencia real) | ✖ | rayado cruzado | `role="alert"` al cruzar el umbral |

### Capa 3 · Componente

| Token | Valor | Usado por |
|---|---|---|
| `--btn-alto` | `48px` | `.btn` primary |
| `--tap-min` | `44px` | chips, filas `<cc-movimiento>`, controles |
| `--field-alto` | `48px` | `.field` |
| `--barra-alto` | `12px` | `<cc-barra-presupuesto>` |
| `--foco-grosor` | `3px` | `:focus-visible` |

## 6. Matriz de estados

Tratamiento visual por estado. Ningún estado depende solo del color: cada celda usa texto, borde, símbolo o patrón. `n/a` = no aplica.

| Elemento | default | hover | focus | activo | disabled | cargando | vacío | error |
|---|---|---|---|---|---|---|---|---|
| `.btn` primary | fondo `--color-accion` + texto | fondo más oscuro | contorno `--foco-grosor` | borde interior | opacidad + texto "No disponible" | spinner + texto "Guardando…" | n/a | borde + `.alert` |
| `.btn` secondary | borde + texto | fondo `--color-borde` | contorno | borde grueso | borde punteado | texto "Cargando…" | n/a | n/a |
| `.field` | etiqueta visible + borde | borde grueso | contorno | borde grueso | fondo neutro + candado | `.skeleton` | placeholder no, etiqueta siempre | borde + ✖ + mensaje |
| `.chip` | borde + texto | fondo suave | contorno | `aria-pressed="true"` + ✓ | borde punteado | n/a | n/a | n/a |
| `.segmented` | borde + texto | fondo suave | contorno | radio marcado + ✓ + borde grueso | borde punteado | n/a | n/a | borde + ✖ + mensaje |
| `.app-nav` | texto de cada pestaña | fondo suave | contorno | `aria-current="page"` + subrayado + texto en negrita | n/a | n/a | n/a | n/a |
| `<cc-movimiento>` | fila con monto | fondo suave | contorno | n/a | n/a | `.skeleton` | `.state` + botón | `.alert` + `Reintentar` |
| `<cc-barra-presupuesto>` | barra + aviso | n/a | contorno en `role="progressbar"` | n/a | n/a | `.skeleton` | `.state` "Sin límite" | `.alert` + `Reintentar` |
| `.badge` | texto + ícono | n/a | n/a | n/a | n/a | n/a | n/a | n/a |

## 7. Accesibilidad y responsive

**Estado sin ver colores.** Cada aviso de presupuesto tiene texto exacto, ícono y patrón de barra (sección 5). Un usuario que no distingue colores lee el texto.

**Lo que anuncia el lector de pantalla:**
- Guardado o eliminado: `role="status"`.
- Error de carga o de guardado: `role="alert"`, con botón `Reintentar`.
- Barra de presupuesto: `role="progressbar"` con `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-label` con categoría.
- Carga: `aria-busy="true"` en el contenedor; el texto accesible `"Cargando movimientos…"` es visible.

**Dónde va el foco:**
- Error de validación: primer campo con error.
- Cancelar eliminación o `Escape`: vuelve al botón `Eliminar`.
- Guardado correcto: el mensaje `role="status"`.
- Al abrir `registrar.html#/editar/<id>`: el primer campo del formulario.

**Reglas:**
- Foco visible con `:focus-visible` y contorno de `3px` en `--color-foco` (≥ 3:1).
- Objetivos táctiles `≥ 44px`. Botón primario `48px`.
- Inputs con `font-size ≥ 1rem`.
- Sin scroll horizontal a `360px`.
- `prefers-reduced-motion`: sin animación en el skeleton; se mantiene el texto de carga.

**Tamaños de prueba:** `360px` (celular, obligatorio), `768px` (cambio de columnas), `≥ 1024px` (laptop, resumen).
