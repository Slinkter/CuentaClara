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

```
### [1 · OBJETIVO]
Implementar HU-01 (Movimientos del mes) creando `movimientos.html` y `js/pantallas/movimientos.js`, conectando rutas hash, estado, API simulada y el componente `<cc-movimiento>`.

### [2 · CONTEXTO]
- `@docs/historias-de-usuario.md` (sección HU-01, criterios HU01-1 a HU01-8)
- `@docs/wireframes/01-movimientos.png`
- `@docs/design-system.md`
- `@js/rutas.js`
- `@js/estado/store.js`
- `@js/estado/movimientos.js`
- `@js/logica/movimientos.js`
- `@js/api/cuentaclara-api.js`
- `@js/componentes/cc-movimiento.js`

### [3 · RESTRICCIONES]
- Crear únicamente `movimientos.html` y `js/pantallas/movimientos.js`. No modificar tests existentes ni `styles/tokens.css`.
- `movimientos.html` es solo armazón semántico (`skip-link`, `.app-header`, `.app-nav` inferior, `.action-bar` con enlace `+ Registrar gasto` hacia `rutas.registrar()`, `<main>` con zonas vacías y un `<script type="module">` de menos de 10 líneas llamando `montarMovimientos()`).
- En `js/pantallas/movimientos.js`: exportar `montarMovimientos({ raiz, api, hoy })`. Leer mes y categoría desde `location.hash` con `leerRutaMovimientos()`; si el hash es inválido o vacío, corregirlo con `history.replaceState` hacia la URL canónica (`movimientos.html#/YYYY-MM` o `#/YYYY-MM/comida`). Escuchar `hashchange`.
- Incluir selector de mes (`Mes anterior` / `etiquetaMes` / `Mes siguiente` con `desplazarMes`), resumen de gastos, ingresos y balance (más subtotal si hay filtro activo), chips de filtro (`Todas` + las 8 categorías con `aria-pressed`) y lista renderizada con `<cc-movimiento>` pasando `puedeModificarMovimiento(m, hoy)`.
- Escuchar `cc-editar` (navega a `rutas.editar(id)`) y `cc-solicitar-eliminar` (muestra confirmación visible en la página con botones `Sí, eliminar` y `Cancelar`; `Escape` cancela y devuelve el foco al botón origen).
- Soportar los estados `cargando` (skeleton + `aria-busy`), `vacio` (botón `Ver todas las categorías` o enlace `Registrar movimiento`) y `error` (detectando `?fallo=movimientos` en la URL, con alerta `role="alert"` y botón `Reintentar`).
- Reutilizar clases existentes de `styles/components.css`; si hace falta algún estilo exclusivo de esta página, ponerlo en `<style>` usando solo tokens.

### [4 · TERMINADO + VERIFICACIÓN]
- Todos los criterios `HU01-1` a `HU01-8` cumplidos y marcados con comentarios `<!-- [HU01-n] -->` o `// [HU01-n]`.
- `node --test` 100 % en verde.
- Subagente `revisor-a11y` ejecutado sobre `movimientos.html` sin hallazgos `"No cumple"`.

### [5 · FORMA DE TRABAJO]
Presenta primero el plan (flujo `ruta → acciones → store → pintar → eventos`, estructura HTML y tabla `criterio → implementación`) y espera mi aprobación. Luego crea `movimientos.html` y `js/pantallas/movimientos.js` uno por uno.

### [6 · REPORTE]
Entrega tabla `criterio · cumple / no cumple / no verificado · evidencia (archivo:línea)` y lista exacta de pruebas manuales (probar `movimientos.html#/2026-11/comida`, recargar `F5`, botón Atrás, `2026-10` solo lectura, `?fallo=movimientos`, `360 px` y teclado). Propón el commit `[ADD] - HU-01: ...` y espera mi aprobación.
```

### Evaluación (0–12)

| Bloque | Puntaje (0–2) | Observación |
|---|:-:|---|
| 1 · Objetivo | 2 | Una frase con la pantalla, los 2 archivos y las piezas a conectar. |
| 2 · Contexto | 2 | HU, wireframe, design system y módulos a reutilizar con `@`. |
| 3 · Restricciones | 2 | Límite de archivos, armazón HTML, ruta, eventos y estados. |
| 4 · Terminado + verificación | 2 | Criterios `HU01-1` a `HU01-8`, `node --test` y `revisor-a11y`. |
| 5 · Forma de trabajo | 2 | Plan primero, aprobación y archivos uno por uno. |
| 6 · Reporte | 2 | Tabla con evidencia, pruebas manuales y commit propuesto. |
| Penalidad por repetir `CLAUDE.md` | 0 | Sin penalidad. |
| **Total** | **12/12** | |

---

## Prompt #3 · HU-03 Presupuesto por categoría (AI-First)

**Paso:** 14 · **Modo:** Plan → default · **Archivos:** `specs/hu-03/`, `presupuesto.html` y `js/pantallas/`

### Prompt

```
### [1 · OBJETIVO]
Ejecutar completamente la historia HU-03 (Presupuesto por categoría) siguiendo el paquete SDD aprobado para dejar `presupuesto.html` y `js/pantallas/presupuesto.js` funcionando con todos los requisitos R1..Rn y avisos textuales al 80 % y >100 %.

### [2 · CONTEXTO]
- `@specs/hu-03/spec.md`
- `@specs/hu-03/plan.md`
- `@specs/hu-03/tasks.md`
- `@js/componentes/cc-barra-presupuesto.js`
- `@js/estado/presupuesto.js`
- `@js/estado/store.js`
- `@js/rutas.js`
- `@js/api/cuentaclara-api.js`

### [3 · RESTRICCIONES]
- Seguir estrictamente el orden de `specs/hu-03/tasks.md`, marcando cada tarea completada (`[x]`).
- No modificar archivos de HU-01 ni HU-02 salvo que `specs/hu-03/plan.md` indique algún enlace de navegación.
- No modificar ni debilitar tests existentes; no tocar `styles/tokens.css`.
- Crear `specs/hu-03/decisiones.md` con tabla `Tarea | Decisión | Por qué | ¿La persona la acepta?` registrando cualquier decisión tomada durante la ejecución que no estuviera cerrada en `spec.md`/`plan.md`.

### [4 · TERMINADO + VERIFICACIÓN]
- Todas las tareas técnicas de `specs/hu-03/tasks.md` marcadas `[x]`.
- `node --test` 100 % en verde tras cada tarea y al final.
- Subagente `revisor-a11y` ejecutado sobre `presupuesto.html` sin hallazgos `"No cumple"`.

### [5 · FORMA DE TRABAJO]
Ejecuta una tarea de `tasks.md` a la vez, verifica antes de pasar a la siguiente y detente si una tarea falla 2 veces seguidas o requiere una decisión fuera del spec.

### [6 · REPORTE]
Entrega tabla `requisito (R1..Rn) · cumple / no cumple / no verificado · evidencia (archivo:línea)`, resumen de `specs/hu-03/decisiones.md` y lista de pruebas manuales pendientes (incluyendo `?fallo=presupuesto`, `2026-11` con Transporte 85 % y Comida 107.6 %, edición de límite y `360 px`). No hagas commit todavía.
```

### Evaluación (0–12)

| Bloque | Puntaje (0–2) | Observación |
|---|:-:|---|
| 1 · Objetivo | 2 | Una frase con la HU, los 2 entregables y los umbrales de aviso. |
| 2 · Contexto | 2 | Paquete SDD y módulos a reutilizar con `@`. |
| 3 · Restricciones | 2 | Orden de tareas, límites de archivos y registro de decisiones. |
| 4 · Terminado + verificación | 2 | Tareas marcadas, `node --test` y `revisor-a11y`. |
| 5 · Forma de trabajo | 2 | Una tarea a la vez, con verificación y condiciones de parada. |
| 6 · Reporte | 2 | Tabla con evidencia, resumen de decisiones, pruebas manuales y sin commit. |
| Penalidad por repetir `CLAUDE.md` | 0 | Sin penalidad. |
| **Total** | **12/12** | |
