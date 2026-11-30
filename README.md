# CuentaClara

Trabajo final del **Módulo 1: AI Frontend Engineering** (Diploma Ingeniería de Software con IA). Docente: Jorge Lozano.

App web personal para registrar gastos e ingresos y controlar un presupuesto mensual en soles. La usa Diego, diseñador freelance: registra desde el celular, con una mano, y revisa el mes en la laptop. HTML, CSS y JavaScript con módulos ES: sin frameworks, sin npm y sin build. La API es simulada y guarda los datos en el navegador.

**Contenido:** [Cómo ejecutar](#cómo-ejecutar) · [Recorrido de revisión](#recorrido-de-revisión) · [Estado](#estado-de-las-historias) · [Evidencias del módulo](#evidencias-del-módulo) · [Arquitectura](#arquitectura-por-capas) · [Pruebas](#pruebas-y-verificación) · [Limitaciones](#verificaciones-pendientes-y-limitaciones) · [Uso de Claude Code](#uso-de-claude-code)

## Cómo ejecutar

1. Abre la carpeta del proyecto en VS Code con la extensión **Live Server** instalada.
2. Haz clic derecho sobre `movimientos.html` y elige **Open with Live Server**.

No abras los archivos con doble clic: los módulos ES y los datos de `datos/` necesitan un servidor.

| Página | Qué muestra |
|---|---|
| `movimientos.html` | HU-01: movimientos del mes, totales y filtro por categoría. |
| `registrar.html` | HU-02: registrar, editar y eliminar un movimiento. |
| `presupuesto.html` | HU-03: límite y consumo por categoría de gasto. |
| `componentes.html` | Vitrina del design system, con los estados del presupuesto. |
| `componentes-negocio.html` | Vitrina de `<cc-movimiento>` y `<cc-barra-presupuesto>`. |

### Antes de revisar: datos y fechas

- Hay 24 movimientos semilla en `2026-10` y `2026-11`.
- Lo guardado en el navegador tiene prioridad sobre las semillas. Para empezar de cero, borra los datos del sitio.
- **El «mes en curso» sale de la fecha del equipo.** Solo en ese mes se editan o eliminan movimientos y límites. Si revisas después de noviembre de 2026, los datos semilla quedan en solo lectura: registra primero un movimiento con la fecha de hoy para probar la edición, y define un límite en el mes actual.

## Recorrido de revisión

Rutas relativas a la dirección de Live Server.

| # | Abre o haz | Qué debe pasar |
|---|---|---|
| 1 | `movimientos.html#/2026-11/comida` | Gastos de Comida con subtotal `S/ 645.50`. La ruta se conserva al recargar y con Atrás. |
| 2 | `movimientos.html#/2026-10` | Mes anterior en solo lectura (con datos semilla). |
| 3 | `presupuesto.html#/2026-11` | Transporte `85 %`, «Cerca del límite». Comida `107.5 %`, «Te pasaste por S/ 45.50». El porcentaje se trunca, no se redondea. |
| 4 | `registrar.html` → guardar vacío | Errores junto a cada campo, foco en el primero y sin borrar lo escrito. |
| 5 | Registrar un gasto con la fecha de hoy | Confirmación. Aparece en Movimientos y cambia el consumo en Presupuesto. |
| 6 | Editar ese movimiento y luego `Eliminar` → `Escape` | Mismo formulario. La confirmación es en la página y el foco vuelve a `Eliminar`. |
| 7 | En Presupuesto, mes en curso, `Editar límite` | Una tarjeta en edición. `Enter` guarda y `Escape` cancela. |
| 8 | `movimientos.html?fallo=movimientos` | Alerta de error con `Reintentar`. Con el parámetro, vuelve a fallar. |
| 9 | `presupuesto.html?fallo=presupuesto` | Igual, para el presupuesto. |

El parámetro `?fallo=` va antes del `#`.

### Reglas del negocio

| Regla | Detalle |
|---|---|
| Monto | Mayor que `0`, hasta `S/ 10 000`, máximo 2 decimales, con punto decimal. |
| Fecha | Hoy o anterior, dentro de los últimos 60 días. |
| Categorías | Gastos: Comida, Transporte, Vivienda, Servicios, Ocio, Otros. Ingresos: Trabajo, Otros ingresos. |
| Descripción | Obligatoria, máximo 60 caracteres. |
| Presupuesto | Desde `80 %`, «Cerca del límite»; sobre `100 %`, «Te pasaste por S/ X». Siempre en texto. |
| Edición | Solo movimientos del mes en curso, con las mismas validaciones que al registrar. |

## Estado de las historias

| Historia | Enfoque | Estado | Commits principales |
|---|---|---|---|
| HU-01 · Movimientos del mes | AI-Augmented | Completada | `36652ec`, `35caa7a`, `3e65fc9` |
| HU-02 · Registrar, editar y eliminar | AI-Augmented | Completada | `f5d7381`, `8b6cadf` |
| HU-03 · Presupuesto por categoría | AI-First (SDD) | Completada | `6e73100`, merge `2005923`, `9490767` |

«Completada» se refiere a la implementación. Revisa las [verificaciones pendientes](#verificaciones-pendientes-y-limitaciones).

## Evidencias del módulo

| Tema | Evidencia |
|---|---|
| UX y accesibilidad | [docs/ux.md](docs/ux.md): heurísticas y leyes UX, con su pantalla. |
| Figma AI y wireframes | [docs/wireframes/](docs/wireframes/): 3 wireframes y el [prompt usado](docs/wireframes/prompts-wireframes.md). |
| Human-in-the-loop | [docs/bitacora-hitl.md](docs/bitacora-hitl.md). |
| Contexto para Claude | [CLAUDE.md](CLAUDE.md) en 5 contextos; reglas con `paths` en [.claude/rules/](.claude/rules/); skill [nueva-pantalla](.claude/skills/nueva-pantalla/SKILL.md), usada en la corrección `8b6cadf`; hooks en [.claude/hooks/](.claude/hooks/), activados en [settings.json](.claude/settings.json); subagente [revisor-a11y](.claude/agents/revisor-a11y.md). |
| Prompting agéntico | [docs/prompts.md](docs/prompts.md): 3 prompts con los 6 bloques y su puntaje. |
| AI-Augmented y AI-First | HU-01 y HU-02 en AI-Augmented. HU-03 en AI-First: [spec](specs/hu-03/spec.md), [plan](specs/hu-03/plan.md), [tasks](specs/hu-03/tasks.md), [decisiones](specs/hu-03/decisiones.md) y [preguntas](specs/hu-03/preguntas.md). |
| Design system | [docs/design-system.md](docs/design-system.md), [tokens.css](styles/tokens.css) en 3 capas y `componentes.html`. |
| Modelos y contratos | [Contrato v1](docs/api/contrato-v1.md), [mapeo](docs/api/mapeo-v1.md), [datos](datos/movimientos.json), [modelos con JSDoc](js/modelos/tipos.js), [DTO](js/contratos/dto.js) y [mapeadores con validación](js/contratos/mapeadores.js). |
| Estado y lógica | [Funciones puras](js/logica/), [API simulada](js/api/cuentaclara-api.js) y [store](js/estado/store.js). |
| Componentes de negocio | [`<cc-movimiento>`](js/componentes/cc-movimiento.js) y [`<cc-barra-presupuesto>`](js/componentes/cc-barra-presupuesto.js); [contrato](docs/componentes-negocio.md). |
| Pantallas y rutas | [rutas.js](js/rutas.js) y [js/pantallas/](js/pantallas/). Ruta compartible: `movimientos.html#/2026-11/comida`. |

Otros documentos: [historias de usuario](docs/historias-de-usuario.md), [glosario](docs/glosario.md) y [plantillas](docs/otros/).

## Arquitectura por capas

Las dependencias van en una sola dirección: ninguna capa importa de una superior.

| Capa | Ubicación |
|---|---|
| 1 · Design system | `styles/tokens.css` → `styles/components.css` |
| 2 · Modelos y contratos | `js/modelos/`, `js/contratos/`, `js/utils/` |
| 3 · Lógica, API y estado | `js/logica/`, `js/api/`, `js/estado/` |
| 4 · Componentes de negocio | `js/componentes/` (sin Shadow DOM) |
| 5 · Rutas y pantallas | `js/rutas.js`, `js/pantallas/`, `*.html` |

- Solo `js/api/cuentaclara-api.js` usa `localStorage`.
- Todo `js/` empieza con `// @ts-check`.
- Los colores hex están solo en `styles/tokens.css`.
- El texto de usuario que se inserta como HTML pasa por `esc()`.

## Pruebas y verificación

Desde la raíz, con Node.js 20.11 o superior:

```
node --test
node scripts/verificar-cuentaclara.mjs
```

- **`node --test`:** debe terminar sin fallos. Cubre monto, fecha, edición del mes en curso, totales, porcentaje, avisos, mapeadores, API simulada, store y rutas, entre otros.
- **Verificador:** revisa entregables y reglas del código, imprime `PASS` o `FAIL` y sale con código `1` si algo falla.

Las pruebas automáticas no cubren el comportamiento de las pantallas en el navegador (foco y eventos).

**Revisión manual hecha (2026-11-29):** en Chrome, con un servidor local y un `iframe` de `360 px`, se probaron los flujos principales de las 3 pantallas, los errores simulados y el orden con `Tab`, sin scroll horizontal en lo medido. Muchos clics y envíos se simularon por script.

**Correcciones posteriores (`9490767` y `3e65fc9`),** probadas en Chrome en ventana de escritorio:
- Al abrir la edición de un límite, el valor queda seleccionado y lo que se escribe lo reemplaza. Se probó con teclado.
- `Editar` es un enlace, como pide HU01-5. Con `Enter` abre el movimiento con sus datos.
- Al cancelar una eliminación con `Escape`, el foco vuelve a `Eliminar`.

## Verificaciones pendientes y limitaciones

| Punto | Estado |
|---|---|
| Lighthouse Accessibility `≥ 95` en las 3 pantallas | No verificado |
| Celular real, incluido el teclado en pantalla | No verificado |
| Lector de pantalla | No verificado |
| `Shift+Tab` y activar todas las acciones con teclado real | No verificado |
| Live Server (las pruebas usaron otro servidor local) | No verificado |

- En pantallas de menos de `576 px` de alto, el campo de descripción puede quedar tapado en parte al enfocarlo.
- Si falla una eliminación, no hay botón `Reintentar`: se repite desde `Eliminar`.

## Uso de Claude Code

El proyecto se construyó con Claude Code, como exige el curso. La declaración está en los [prompts](docs/prompts.md), la [bitácora](docs/bitacora-hitl.md) y las [decisiones de HU-03](specs/hu-03/decisiones.md). Los commits siguen el formato `[TIPO] - descripción`.
