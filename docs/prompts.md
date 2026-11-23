# Prompts · CuentaClara

Registro de los 3 prompts principales del proyecto, cada uno con su evaluación de la rúbrica de prompts (0–12, 6 bloques). Objetivo: 12/12.

**Rúbrica:** 6 bloques `[1 · OBJETIVO]`, `[2 · CONTEXTO]`, `[3 · RESTRICCIONES]`, `[4 · TERMINADO + VERIFICACIÓN]`, `[5 · FORMA DE TRABAJO]`, `[6 · REPORTE]`. Cada bloque vale `0` (ausente), `1` (parcial) o `2` (completo). Penalidad `-1` por repetir reglas que ya están en `CLAUDE.md`.

---

## Prompt #1 · Capa 1: Design System

**Paso:** 6 · **Modo:** Plan → default · **Archivos:** `styles/tokens.css`, `styles/components.css`, `componentes.html`

### Prompt

```
### [1 · OBJETIVO]
Implementar la Capa 1 (Design System) de CuentaClara: `styles/tokens.css`, `styles/components.css` y la vitrina `componentes.html` mostrando todos los componentes y los 3 estados del presupuesto.

### [2 · CONTEXTO]
- `@docs/design-system.md`
- `@docs/wireframes/01-movimientos.png`
- `@docs/wireframes/02-registrar.png`
- `@docs/wireframes/03-presupuesto.png`

### [3 · RESTRICCIONES]
- Crear únicamente `styles/tokens.css`, `styles/components.css` y `componentes.html`. No crear lógica JS ni pantallas de producto todavía.
- En `tokens.css`: organizar en 3 capas con comentarios claros (Primitivos, Semánticos claro y `[data-theme="dark"]`, Componente).
- En `components.css`: prohibido usar tokens primitivos; usar solo tokens semánticos o de componente y tokens locales `--_bg`, `--_fg`, `--_border` para variantes.
- En `componentes.html`: incluir botón para alternar tema claro/oscuro y una sección dedicada a los 3 estados del presupuesto (`normal <80 %`, `"Cerca del límite" 80–100 %`, `"Te pasaste por S/ X" >100 %`) y a los estados de vista (`cargando`, `vacío`, `error`).

### [4 · TERMINADO + VERIFICACIÓN]
- `styles/tokens.css` tiene las 3 capas y par claro/oscuro para todo token semántico.
- Grep de colores hex (`#[0-9a-fA-F]{3,8}`) en `styles/components.css` y `componentes.html` devuelve 0 coincidencias.
- `componentes.html` incluye primitivas (`.container`, `.stack`, `.cluster`, `.split`), botones, campos con error accesible, chips, badges, alertas, estados de vista y los 3 estados de barra de presupuesto.
- Delegar revisión a `revisor-a11y` sobre `componentes.html` sin hallazgos "No cumple".

### [5 · FORMA DE TRABAJO]
Empieza en modo Plan listando los tokens por capa y las clases a crear. Espera mi aprobación. Luego implementa archivo por archivo en este orden: `tokens.css` → `components.css` → `componentes.html`.

### [6 · REPORTE]
Al terminar, entrega tabla `criterio · cumple / no cumple / no verificado · evidencia` y qué debo revisar a mano en Live Server (360 px, tema oscuro, contraste y teclado).
```

### Evaluación (0–12)

| Bloque | Puntaje (0–2) | Observación |
|---|:-:|---|
| 1 · Objetivo | 2 | Una frase con los 3 entregables. |
| 2 · Contexto | 2 | Doc de design system y los 3 wireframes con `@`. |
| 3 · Restricciones | 2 | Límite de archivos, reglas de capas y de tokens locales. |
| 4 · Terminado + verificación | 2 | Criterios medibles (grep, par claro/oscuro, `revisor-a11y`). |
| 5 · Forma de trabajo | 2 | Plan primero, aprobación y orden por archivo. |
| 6 · Reporte | 2 | Tabla de evidencia y lista de revisión manual. |
| Penalidad por repetir `CLAUDE.md` | 0 | Revisar: el criterio de 0 hex también está en `CLAUDE.md` §3. Aquí se usa como verificación, no como regla. |
| **Total** | **12/12** | Puntaje propuesto; confirmar con la rúbrica oficial. |

---

## Prompt #2 · HU-01 Movimientos del mes (AI-Augmented)

**Paso:** 12 · **Modo:** Plan → default · **Archivos:** `movimientos.html` y `js/pantallas/`

### Prompt

_Pendiente: pegar aquí el prompt usado._

### Evaluación (0–12)

| Bloque | Puntaje (0–2) | Observación |
|---|:-:|---|
| 1 · Objetivo | | |
| 2 · Contexto | | |
| 3 · Restricciones | | |
| 4 · Terminado + verificación | | |
| 5 · Forma de trabajo | | |
| 6 · Reporte | | |
| Penalidad por repetir `CLAUDE.md` | | |
| **Total** | **/12** | |

---

## Prompt #3 · HU-03 Presupuesto por categoría (AI-First)

**Paso:** 14 · **Modo:** Plan → default · **Archivos:** `specs/hu-03/`, `presupuesto.html` y `js/pantallas/`

### Prompt

_Pendiente: pegar aquí el prompt usado._

### Evaluación (0–12)

| Bloque | Puntaje (0–2) | Observación |
|---|:-:|---|
| 1 · Objetivo | | |
| 2 · Contexto | | |
| 3 · Restricciones | | |
| 4 · Terminado + verificación | | |
| 5 · Forma de trabajo | | |
| 6 · Reporte | | |
| Penalidad por repetir `CLAUDE.md` | | |
| **Total** | **/12** | |
