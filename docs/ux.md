# UX · CuentaClara

**Producto:** CuentaClara, app web personal para registrar gastos e ingresos y controlar un presupuesto mensual.
**Usuario principal:** Diego, diseñador freelance. Registra gastos desde el celular (`360 px`), con una mano, justo después de pagar. Revisa el resumen mensual en la laptop (`≥ 1024 px`).

Este documento explica qué principios de UX guían el diseño de las tres pantallas y dónde se ve cada uno. Los criterios citados (`HU01-x`, `HU02-x`, `HU03-x`) están en [historias-de-usuario.md](historias-de-usuario.md). Los bocetos están en `docs/wireframes/`.

## Resumen

| Principio | Pantallas | Evidencia en pantalla | Criterios |
|---|---|---|---|
| Ley de Fitts | `movimientos.html`, `registrar.html` | Botones primarios (`+ Registrar`, `Guardar movimiento`) de `48 px` de alto, ancho completo, en la zona inferior del pulgar. Botones de cada fila de `44 px` o más. | HU01-8, HU02-9 |
| H1 · Visibilidad del estado del sistema (Nielsen) | `movimientos.html`, `presupuesto.html` | Skeleton + "Cargando…", estado vacío con acción, confirmación al guardar o eliminar, avisos de presupuesto en texto. | HU01-6, HU02-8, HU03-3, HU03-5 |
| H5 · Prevención de errores + H9 · Recuperación de errores (Nielsen) | `registrar.html` | Contador `0/60`, fechas limitadas a 60 días, validación inline sin borrar lo escrito, bloqueo de meses pasados con explicación, confirmación en página antes de eliminar. | HU02-3 a HU02-8, HU01-5 |
| Ley de Hick (extra) | `movimientos.html`, `registrar.html` | 6 categorías de gasto y 2 de ingreso fijas, sin texto libre. | HU02-2, HU01-3 |

---

## 1. Ley de Fitts

**Principio.** El tiempo para alcanzar un objetivo crece cuando está lejos o es pequeño. Los objetivos importantes deben ser grandes y estar al alcance.

**Por qué importa aquí.** Diego usa el celular con una mano, justo después de pagar. El pulgar llega con comodidad a la parte inferior de la pantalla, no a la superior.

**Qué se aplica.**

- **`movimientos.html`:** el botón primario `+ Registrar` tiene `48 px` de alto (mínimo exigido: `44 px`). En las filas del mes en curso, `Editar` y `Eliminar` son botones de `44 px` o más.
- **`registrar.html`:** `Guardar movimiento` ocupa todo el ancho y queda en la zona inferior. Mide `48 px` de alto. Los inputs usan `font-size ≥ 1rem`.
- Todas las áreas táctiles cumplen `≥ 44 px` (HU01-8) y no hay scroll horizontal a `360 px`.

**Cómo se comprueba.** A `360 px`, el botón primario está pegado abajo, mide `48 px` (DevTools, computed height) y se alcanza con el pulgar. En cada fila del mes en curso, `Editar` y `Eliminar` miden al menos `44 px` de alto.

**Resultado.** Diego registra un gasto sin cambiar de mano ni apuntar con precisión.

---

## 2. H1 · Visibilidad del estado del sistema (Nielsen)

**Principio.** El sistema informa en todo momento qué pasa, con respuestas visibles y a tiempo.

**Qué se aplica.**

- **Carga (`movimientos.html`, `presupuesto.html`):** skeleton con `aria-hidden="true"` y texto "Cargando movimientos…", con `aria-busy="true"` en el contenedor. Diego sabe que la app trabaja y no que falló.
- **Vacío (`movimientos.html`):** si el mes o la categoría filtrada no tiene datos, un mensaje claro y un botón de recuperación (`Ver todas las categorías` o `Registrar movimiento`). No queda una pantalla en blanco.
- **Error:** alerta `role="alert"` con botón `Reintentar`.
- **Confirmación (`registrar.html`):** al guardar o eliminar aparece un mensaje en `role="status"` con opción de volver a `movimientos.html` o registrar otro.
- **Presupuesto (`presupuesto.html`):** al llegar al `80 %` se lee "Cerca del límite". Al pasar el `100 %` se lee "Te pasaste por S/ X", con la diferencia real. El aviso va en texto con ícono o badge, no solo en color. Las barras usan `role="progressbar"` con `aria-valuenow`.

**Cómo se comprueba.** Con `?fallo=movimientos` y `?fallo=presupuesto` aparece la alerta con `Reintentar`. Al filtrar una categoría sin datos aparece el estado vacío con su botón. En `presupuesto.html`, una categoría con `S/ 170.00` de `S/ 200` muestra "Cerca del límite", y una con `S/ 645.50` de `S/ 600` muestra "Te pasaste por S/ 45.50".

**Resultado.** Diego siempre ve en qué estado está la app y cuánto le queda por categoría.

---

## 3. H5 · Prevención de errores + H9 · Recuperación de errores (Nielsen)

**Principio.** Mejor evitar el error que mostrar un mensaje. Si ocurre, el mensaje debe decir qué pasó y cómo corregirlo, sin castigar al usuario.

**Prevención en `registrar.html`.**

- **Contador `0/60`** en la descripción: Diego ve el límite antes de pasarse.
- **Fecha restringida** a hoy o anterior, dentro de los últimos `60` días.
- **Monto:** mayor que `0`, hasta `S/ 10 000`, máximo `2` decimales, con `inputmode="decimal"`.
- **Categorías según el tipo:** al elegir `Gasto` o `Ingreso` solo aparecen las categorías válidas.
- **Meses pasados protegidos:** solo se puede editar o eliminar un movimiento del mes en curso. En meses anteriores se oculta o deshabilita la acción con una explicación textual. Si Diego abre `registrar.html#/editar/<id>` de un mes pasado, ve una alerta `role="alert"` y se bloquea guardar y eliminar.

**Recuperación.**

- **Validación inline:** cada error aparece junto a su campo (`aria-invalid="true"`, `aria-describedby`, `aria-live="polite"`) y no borra lo que Diego escribió. El foco pasa al primer campo con error.
- **Eliminación con confirmación en la página:** "¿Eliminar este movimiento?" con `Sí, eliminar` y `Cancelar`. No usa `window.confirm()`. Al cancelar o pulsar `Escape`, el foco vuelve al botón `Eliminar`.

**Cómo se comprueba.** En `registrar.html`: escribe 61 caracteres y el contador pasa de `60/60` y marca error sin borrar el texto. Prueba una fecha de hace 61 días y un monto de `10 000.01`: ambos muestran error junto al campo. Abre `registrar.html#/editar/<id>` de un movimiento del mes pasado: aparece la alerta y no se puede guardar. Pulsa `Eliminar` y `Escape`: el foco vuelve al botón.

**Resultado.** Los errores comunes se evitan antes de ocurrir. Los que ocurren se corrigen sin reescribir el formulario.

---

## 4. Ley de Hick (extra)

**Principio.** El tiempo de decisión crece con el número de opciones.

**Qué se aplica.**

- Las categorías son fijas y pocas: `6` de gasto (`Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`) y `2` de ingreso (`Trabajo`, `Otros ingresos`).
- No hay texto libre para categorías. El selector de `registrar.html` muestra solo las del tipo elegido.
- El filtro de `movimientos.html` reutiliza las mismas categorías, más `Todas`.

**Cómo se comprueba.** En `registrar.html`, cambia entre `Gasto` e `Ingreso`: el selector muestra `6` y `2` opciones respectivamente. En `movimientos.html`, los chips son `Todas` más las `8` categorías.

**Resultado.** Elegir categoría toma un toque, y registrar un movimiento toma segundos.

---

## Verificación

La evidencia se contrasta con los wireframes (`docs/wireframes/01-movimientos.png`, `02-registrar.png`, `03-presupuesto.png`) y con los criterios de aceptación. Cada punto se comprueba en pantalla a `360 px`.
