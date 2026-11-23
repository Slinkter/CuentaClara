# Prompt para Figma Make: CuentaClara

**[1 · CONTEXTO]:** CuentaClara, app web personal de gastos y presupuesto mensual en soles (S/).

**[2 · USUARIO]:** Diego, diseñador freelance, registra gastos con una mano desde el celular justo después de pagar.

**[3 · PANTALLAS]:** 3 pantallas a 360 px:

1. **Movimientos** (`movimientos.html`): selector de mes (Noviembre 2026), resumen gastos/ingresos/saldo, chips por categoría (Todas, Comida, Transporte, Vivienda, Servicios, Ocio, Otros, Trabajo, Otros ingresos), lista de movimientos, botón fijo abajo + Registrar gasto.
2. **Registrar/Editar** (`registrar.html`): selector Gasto/Ingreso, monto S/, categoría, fecha (YYYY-MM-DD), descripción (contador 0/60), botón primario Guardar movimiento en zona del pulgar, editar/eliminar con confirmación en página.
3. **Presupuesto** (`presupuesto.html`): selector de mes, tarjetas por categoría con barra de avance, usado vs límite, editar límite, avisos: "Cerca del límite" (≥ 80 %), "Te pasaste por S/ 45.00" (> 100 %).

**[4 · CONTENIDO REAL]:** Movimientos reales de Diego (gastos e ingresos).

- Gastos: "Menú ejecutivo Miraflores · Comida · -S/ 18.50", "Metropolitano · Transporte · -S/ 3.20".
- Ingreso: "Diseño landing cliente · Trabajo · +S/ 1 200.00".
- Prohibido "Lorem ipsum".

**[5 · FIDELIDAD]:** Baja fidelidad: cajas con borde gris, escala de grises, texto plano. Sin colores, íconos decorativos, fotos, degradados ni sombras. 360 px. Es un wireframe de app web móvil, no una landing ni un diseño final.

**[6 · ESTADOS Y ACCESIBILIDAD]:** En bloques punteados debajo: cargando (skeleton), vacío por filtro y error. Objetivos táctiles ≥ 44 px. Etiquetas visibles en cada campo. Estados con texto, borde o símbolo (✓, (!)), nunca solo color.

**lista de verificación de 12 criterios** para **auditar manualmente tus wireframes** antes y después de iterar en Figma Make.

Cualquier punto que salga en **No cumple** lo corriges con una iteración y lo anotas en `docs/bitacora-hitl.md`.

### Checklist HITL de 12 puntos adaptado a CuentaClara

|  #  | Qué revisas en tu wireframe                                                                                                                    | Regla            | Rev. 1 | Rev. 2 |
| :-: | :--------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- | :----: | :----: |
|  1  | Están las **3 pantallas** (`Movimientos`, `Registrar`, `Presupuesto`) y se puede navegar entre ellas                                           | Brief / HU       | `[ x]` | `[ ]`  |
|  2  | Tiene **contenido real** de Diego (soles `S/`, categorías reales, sin "Lorem ipsum")                                                           | H2 (Mundo real)  | `[ x]` | `[ ]`  |
|  3  | Es **baja fidelidad real**: solo escala de grises, cajas y texto (sin colores de marca ni íconos decorativos)                                  | Fidelidad        | `[ ]`  | `[x ]` |
|  4  | Cada pantalla tiene **una sola acción principal** clara (ej. `+ Registrar gasto`, `Guardar movimiento`)                                        | H4 / H8          | `[x ]` | `[ ]`  |
|  5  | El botón principal está abajo en la **zona del pulgar** (uso con una mano a `360 px`)                                                          | Ley de Fitts     | `[ ]`  | `[ ]`  |
|  6  | Botones, chips y campos tienen tamaño táctil **≥ 44 px**                                                                                       | WCAG 2.5.8       | `[ x]` | `[ ]`  |
|  7  | Ningún estado depende **solo del color** (filtro activo con `✓`/relleno; presupuesto con texto `"Cerca del límite"` / `"Te pasaste por S/ X"`) | WCAG 1.4.1       | `[ ]`  | `[ x]` |
|  8  | Todos los campos del formulario tienen **etiqueta visible** encima (no solo placeholder)                                                       | WCAG 3.3.2       | `[ ]`  | `[x ]` |
|  9  | Los errores de formulario aparecen **junto al campo** y sin borrar lo escrito                                                                  | H9 / WCAG 3.3.1  | `[ ]`  | `[x ]` |
| 10  | Se muestran los estados **cargando (skeleton), vacío y error** (no solo el "camino feliz")                                                     | H1 (Visibilidad) | `[x ]` | `[ x]` |
| 11  | Hay forma clara de **volver o cancelar** (ej. cancelar eliminación en página, quitar filtro)                                                   | H3 (Control)     | `[x ]` | `[ ]`  |
| 12  | `Presupuesto` muestra **límite por cada categoría** (no un tope global inventado) y se lee de un vistazo                                       | H6 / H7 / HU-03  | `[ ]`  | `[x ]` |

**Cómo usarlo:** revisa tu versión 1 contra los 12 puntos (`Rev. 1`), haz tus 1–2 iteraciones en Figma Make para arreglar lo que falló, y vuelve a marcar `Rev. 2` buscando llegar a **12/12**.

## Enlaces de Figma

- https://steep-broom-03071298.figma.site/movimientos.html
- https://coin-relume-94811004.figma.site/
