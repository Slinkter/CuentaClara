# CuentaClara

App web personal para registrar gastos e ingresos y controlar un presupuesto mensual en soles. HTML, CSS y JavaScript con módulos ES: sin frameworks, sin npm y sin build.

## Abrir con Live Server

1. Abre la carpeta del proyecto en VS Code con la extensión **Live Server** instalada.
2. En el explorador, haz clic derecho sobre un `.html` y elige **Open with Live Server**.

No abras los archivos con doble clic: los módulos ES y los datos de `datos/` necesitan un servidor.

| Página | Qué muestra |
|---|---|
| `movimientos.html` | Movimientos del mes, totales y filtro por categoría. |
| `registrar.html` | Registrar, editar y eliminar un movimiento. |
| `presupuesto.html` | Límite y consumo por categoría de gasto. |
| `componentes.html` | Vitrina del design system. |
| `componentes-negocio.html` | Vitrina de `<cc-movimiento>` y `<cc-barra-presupuesto>`. |

Para ver el estado de error, añade `?fallo=movimientos` a `movimientos.html` o `?fallo=presupuesto` a `presupuesto.html`, antes del `#`.

## Datos de prueba

Los 24 movimientos semilla están en `2026-10` y `2026-11`.

- `presupuesto.html#/2026-11`: Transporte al `85 %` ("Cerca del límite") y Comida al `107.5 %` ("Te pasaste por S/ 45.50").
- `movimientos.html#/2026-11/comida`: los gastos de Comida que suman los `S/ 645.50` de ese caso.

Lo guardado en el navegador tiene prioridad sobre las semillas. Para volver a ellas, borra los datos del sitio. Solo se editan movimientos y límites del mes en curso, según la fecha del equipo.

## Verificación

Desde la raíz del proyecto, con Node.js 20.11 o superior:

```
node --test
node scripts/verificar-cuentaclara.mjs
```

El primero ejecuta las pruebas de `tests/`. El segundo revisa los entregables y las reglas del código, imprime `PASS` o `FAIL` y sale con código `1` si algo falla.

## Estado

| Historia | Pantalla | Estado |
|---|---|---|
| HU-01 · Movimientos del mes | `movimientos.html` | Completada |
| HU-02 · Registrar, editar y eliminar | `registrar.html` | Completada |
| HU-03 · Presupuesto por categoría | `presupuesto.html` | Completada |

## Índice de `docs/`

| Archivo | Contenido |
|---|---|
| [historias-de-usuario.md](docs/historias-de-usuario.md) | Requisitos y criterios de HU-01 a HU-03. |
| [api/contrato-v1.md](docs/api/contrato-v1.md) | Contrato de la API simulada. |
| [api/mapeo-v1.md](docs/api/mapeo-v1.md) | Mapeo entre DTO y modelos. |
| [design-system.md](docs/design-system.md) | Tokens, componentes y accesibilidad. |
| [componentes-negocio.md](docs/componentes-negocio.md) | Contrato de los custom elements. |
| [ux.md](docs/ux.md) | Decisiones de experiencia de usuario. |
| [glosario.md](docs/glosario.md) | Términos del dominio. |
| [prompts.md](docs/prompts.md) | Prompts principales y su evaluación. |
| [bitacora-hitl.md](docs/bitacora-hitl.md) | Correcciones y rechazos a la IA. |
| [wireframes/](docs/wireframes/) | 3 wireframes y sus prompts. |
| [otros/](docs/otros/) | Plantillas. |

## Índice de `specs/hu-03/`

| Archivo | Contenido |
|---|---|
| [spec.md](specs/hu-03/spec.md) | Requisitos R1 a R25. |
| [plan.md](specs/hu-03/plan.md) | Plan técnico. |
| [tasks.md](specs/hu-03/tasks.md) | Tareas y su verificación. |
| [decisiones.md](specs/hu-03/decisiones.md) | Decisiones tomadas durante la ejecución. |
| [preguntas.md](specs/hu-03/preguntas.md) | Preguntas de la entrevista. |
