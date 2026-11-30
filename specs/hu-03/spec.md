# HU-03 · Presupuesto por categoría

Spec de `presupuesto.html`. Requisitos de origen: `docs/historias-de-usuario.md` (HU03-1 a HU03-7). API: `docs/api/contrato-v1.md`. Wireframe de referencia: `docs/wireframes/02-registrar.png` (muestra Presupuesto; los nombres de `02` y `03` están intercambiados). El texto de esta spec prevalece sobre el wireframe.

## 1. Problema y objetivo

**Problema:** a fin de mes, Diego no sabe en qué se le fue la plata ni si pasó su presupuesto.

**Objetivo:** Diego define un límite mensual para cada categoría de gasto y ve cuánto lleva consumido, con avisos en texto, para frenar antes de pasarse. Lo usa desde el celular con una mano (`360 px`) y en laptop (`≥ 1024 px`).

## 2. Alcance

### Incluye

- Selector de mes sincronizado con `presupuesto.html#/YYYY-MM`.
- Las 6 categorías de gasto en orden fijo (`Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`), cada una con `<cc-barra-presupuesto>`.
- Límite, gastado, restante o excedido, porcentaje y aviso por categoría.
- Edición y guardado por categoría, solo en el mes en curso.
- Meses distintos del mes en curso en solo lectura.
- Estados de carga, vacío, lista y error.
- Cambios en `<cc-barra-presupuesto>` (porcentaje, restante, solo lectura, edición en la tarjeta) y su actualización en `docs/componentes-negocio.md`.
- Acceso de la pantalla a `listarPresupuestos`, `guardarPresupuestos` y `?fallo=presupuesto` mediante la API simulada (`js/pantallas/api-navegador.js` hoy solo expone movimientos).

### No incluye

- Botón global para guardar los 6 límites a la vez.
- Copiar límites de otro mes.
- Edición de límites en meses pasados o futuros.
- Cambios en el contrato de la API. La restricción del mes en curso vive solo en la interfaz.
- Cambios en los umbrales ni en el significado del límite `0` en `js/logica/presupuesto.js`.
- Tarjeta "Presupuesto mensual total" del wireframe (ningún criterio HU03 la pide).
- Presupuestos de ingresos, tope global, gráficos y notificaciones.
- Registrar, editar o eliminar movimientos (HU-02).

## 3. Requisitos

"Mes en curso" es el mes de la fecha de hoy. "Porcentaje mostrado" es el porcentaje truncado a 1 decimal como máximo, sin `.0` final.

| Id | Dado | Cuando | Entonces |
|---|---|---|---|
| R1 | La URL no tiene hash | Diego abre `presupuesto.html` | Se muestra el mes en curso y la URL se corrige a `#/YYYY-MM` con `history.replaceState` (HU03-1). |
| R2 | El hash es inválido (ej. `#/2026-13`, `#/abc`) | Se abre o cambia la ruta | Se muestra el mes en curso y la URL se corrige con `history.replaceState`, usando `js/rutas.js` (HU03-1). |
| R3 | La pantalla está abierta | Diego cambia el mes en el selector | La URL cambia a `#/YYYY-MM` y se cargan límites y gastos de ese mes. La ruta sobrevive a `F5`, y el botón Atrás vuelve al mes anterior visitado, con el selector sincronizado (HU03-1). |
| R4 | Hay una carga en curso | Se espera la respuesta de la API | Se ve un skeleton con `aria-hidden="true"` y el texto "Cargando presupuesto…", con `aria-busy="true"`. Al terminar, `aria-busy` deja de ser `true`. Si Diego cambió de mes, solo se pinta la respuesta del último pedido (HU03-5). |
| R5 | La API falla (ej. `?fallo=presupuesto`) | Termina la carga | Se muestra una alerta `role="alert"` con el botón "Reintentar", sin tarjetas. Al activar el botón se repite la carga del mismo mes (HU03-5). |
| R6 | El mes tiene al menos un registro de límite | Termina la carga | Se muestran las 6 tarjetas en orden fijo, cada una con nombre, límite, gastado, restante o excedido, porcentaje mostrado y barra (HU03-2). |
| R7 | El mes en curso no tiene límites guardados (`vacio`) | Termina la carga | Se muestra un mensaje informativo de que aún no hay límites y, debajo, las 6 tarjetas con "Sin límite definido", su gasto real y el botón "Editar límite" (HU03-5, pregunta 1). |
| R8 | Un mes distinto del mes en curso no tiene límites (`vacio`) | Termina la carga | Se muestra el mensaje informativo, el aviso de solo lectura y las 6 tarjetas con "Sin límite definido" y su gasto real, sin "Editar límite" (pregunta 2). |
| R9 | El mes seleccionado no es el mes en curso | Se muestra la pantalla | Un texto visible indica que el mes es de solo lectura y que los límites solo se editan en el mes en curso. Ninguna tarjeta ofrece edición (pregunta 2). |
| R10 | Hay gastos e ingresos en el mes | Se calculan los consumos | Cada categoría suma solo sus gastos del mes seleccionado, en céntimos. Los ingresos se ignoran (HU03-6). |
| R11 | Diego registró, editó o eliminó un gasto | Abre o recarga `presupuesto.html`, o vuelve a ella con el botón Atrás (incluida la caché de retroceso, `pageshow` con `persisted`) | Montos, porcentajes y avisos reflejan los movimientos actuales (HU03-6). |
| R12 | Una categoría tiene límite mayor que `0` y gasto menor o igual al límite | Se dibuja la tarjeta | Se muestra "Quedan S/ X", con X = límite − gastado (HU03-2). |
| R13 | Una categoría consume menos del `80 %` | Se dibuja la tarjeta | Estado normal: sin texto de alerta. Se mantiene el badge `✓ Normal` (HU03-3). |
| R14 | Una categoría consume del `80 %` al `100 %`, ambos incluidos | Se dibuja la tarjeta | Se muestra el texto exacto "Cerca del límite" con ícono y badge (HU03-3). |
| R15 | Una categoría consume más del `100 %` | Se dibuja la tarjeta | Se muestra el texto exacto "Te pasaste por S/ X", con X = gastado − límite, con ícono y badge de alerta. El aviso cuenta como el monto excedido (HU03-2, HU03-3). |
| R16 | Un porcentaje tiene más de 1 decimal | Se muestra en texto y en `aria-label` o `aria-valuetext` | Se trunca, no se redondea: `107.583…` se ve como `107.5 %`, `79.96` como `79.9 %` y `85` como `85 %`. El estado se calcula con céntimos exactos, no con el valor truncado (pregunta 5). |
| R17 | Una categoría tiene límite `0` o no tiene registro | Se dibuja la tarjeta, aunque tenga gasto | Se muestra "Sin límite definido" y el monto gastado, `0 %`, estado normal, sin restante ni excedido (pregunta 4). |
| R18 | El mes en curso está en `lista` o `vacio` | Diego activa "Editar límite" | Dentro de la tarjeta aparecen un campo con etiqueta visible que incluye la categoría, `inputmode="decimal"`, y los botones "Guardar" y "Cancelar". El campo trae el límite actual (vacío si no hay registro) y recibe el foco (HU03-4, pregunta 3). |
| R19 | Una tarjeta está en edición | Diego activa "Editar límite" en otra | La primera se cierra sin guardar y solo la segunda queda en edición (pregunta 3). |
| R20 | Una tarjeta está en edición | Diego activa "Cancelar" o presiona `Escape` | Se cierra sin guardar, el límite no cambia y el foco vuelve a su botón "Editar límite" (pregunta 3). |
| R21 | Una tarjeta está en edición | Diego guarda un valor vacío, no numérico, negativo, mayor que `10 000` o con más de 2 decimales | No se guarda. El error aparece junto al campo, con `aria-invalid="true"`, `aria-describedby` y `aria-live="polite"`. Se conserva lo escrito y el foco queda en el campo (HU03-4, pregunta 4). |
| R22 | El valor es válido (`0` a `10 000`, máximo 2 decimales) | Diego activa "Guardar" o presiona `Enter` | Se guarda solo esa categoría con `guardarPresupuestos(mes, [{ categoria, limite }])`. Las demás conservan su límite. La barra y el aviso se recalculan sin recargar la página, la edición se cierra, el foco vuelve a "Editar límite" y una región `role="status"` anuncia el guardado con el nombre de la categoría (HU03-4). |
| R23 | Diego guarda `0` | La API confirma | La categoría pasa a "Sin límite definido" (pregunta 4). |
| R24 | El mes estaba en `vacio` | Diego guarda su primer límite, incluso `0` | El mes pasa a `lista`. Si luego las 6 categorías quedan en `0`, sigue en `lista` (pregunta 4). |
| R25 | La API rechaza el guardado | Diego guarda un valor válido | Se muestra el mensaje en una alerta `role="alert"`. La tarjeta sigue en edición con lo escrito y el límite anterior no cambia. Diego puede reintentar o cancelar (HU03-4). |

## 4. Requisitos no funcionales

- **Accesibilidad:** WCAG 2.2 AA y Lighthouse Accessibility `≥ 95`. Todo funciona con teclado y el foco es visible.
- **Barras:** `role="progressbar"` con `aria-valuenow` (tope `100`), `aria-valuemin="0"`, `aria-valuemax="100"` y `aria-label` con la categoría. Sobre `100 %`, `aria-valuetext` indica el porcentaje mostrado y que está excedido.
- **Sin depender del color:** cada estado se distingue por texto, ícono y patrón de barra (`docs/design-system.md`).
- **Anuncios y foco:** la región `role="status"` existe desde la carga y no se destruye al redibujar la lista. El guardado no puede perder el foco, aunque la recarga del estado pase por `cargando`.
- **Responsive:** mobile-first a `360 px` sin scroll horizontal; usable en `≥ 1024 px`. Objetivos táctiles `≥ 44 px`. Campo con `font-size ≥ 1rem`.
- **Estilos:** `0` colores hex fuera de `styles/tokens.css`.
- **Arquitectura:** HTML, CSS y módulos ES, con `// @ts-check` en `js/`. La pantalla no toca `localStorage`. `<cc-barra-presupuesto>` no usa Shadow DOM ni CSS propio, no importa la API ni el store, y avisa con eventos `cc-*`. Se respeta la dirección de dependencias de las capas.
- **Seguridad:** todo texto de datos o escrito por el usuario que se inserte como HTML pasa por `esc()`.
- **Interacción:** solo `<a>`, `<button>` y controles nativos. No se usa `window.confirm()`.
- **Formato y tono:** español de Perú; montos como `S/ 25.50` y `S/ 10 000.00`, con `formatearSoles`.

## 5. Datos de prueba

Semillas de `datos/movimientos.json` y `datos/presupuestos.json`, con hoy fijado en un día de `2026-11` que no sea anterior a los movimientos de la semilla. Los datos ya guardados en el navegador tienen prioridad sobre las semillas: para las pruebas manuales, parte de un almacenamiento limpio.

### Mes `2026-11`

| Categoría | Límite | Gastado | Restante / excedido | Porcentaje exacto | Porcentaje mostrado | Aviso |
|---|---|---|---|---|---|---|
| Comida | S/ 600.00 | S/ 645.50 | Excedido S/ 45.50 | 107.583… % | `107.5 %` | "Te pasaste por S/ 45.50" |
| Transporte | S/ 200.00 | S/ 170.00 | Quedan S/ 30.00 | 85 % | `85 %` | "Cerca del límite" |
| Vivienda | S/ 800.00 | S/ 600.00 | Quedan S/ 200.00 | 75 % | `75 %` | Sin alerta |
| Servicios | S/ 150.00 | S/ 89.00 | Quedan S/ 61.00 | 59.333… % | `59.3 %` | Sin alerta |
| Ocio | S/ 150.00 | S/ 65.00 | Quedan S/ 85.00 | 43.333… % | `43.3 %` | Sin alerta |
| Otros | S/ 100.00 | S/ 25.00 | Quedan S/ 75.00 | 25 % | `25 %` | Sin alerta |

Comida se pidió como `107.6 %`: ese es el valor exacto redondeado. Con la decisión de truncar (pregunta 5), la pantalla muestra `107.5 %`.

### Casos límite (límite S/ 200.00)

| Gastado | Porcentaje mostrado | Resultado |
|---|---|---|
| S/ 159.92 | `79.9 %` | Normal |
| S/ 160.00 | `80 %` | "Cerca del límite" |
| S/ 200.00 | `100 %` | "Cerca del límite" |
| S/ 200.01 | `100 %` | "Te pasaste por S/ 0.01" (efecto aceptado del truncado) |

### Entradas del campo de límite

- Válidas: `0`, `0.5`, `600`, `600.25`, `10000`, `10 000`.
- Inválidas: vacío, solo espacios, `-1`, `10000.01`, `12.345`, `12,50`, `abc`.

## 6. Criterio de terminado

- Cada criterio HU03-1 a HU03-7 y cada requisito R1 a R25 está citado con archivo y línea de código.
- `node --test` en verde, con pruebas para el truncado del porcentaje (incluidos los casos límite), la validación del límite y el guardado por categoría.
- `0` colores hex fuera de `styles/tokens.css`.
- Auditoría con el subagente `revisor-a11y` sin hallazgos bloqueantes abiertos, y Lighthouse Accessibility `≥ 95`.
- `docs/componentes-negocio.md` describe el comportamiento nuevo de `<cc-barra-presupuesto>`. Cualquier cambio en `componentes.html` requiere aprobación previa.
- Pruebas manuales a `360 px` y `≥ 1024 px` (teclado, `?fallo=presupuesto`, mes vacío, mes de solo lectura, recarga, botón Atrás) anotadas en el reporte. Las no realizadas figuran como "no verificado".
- Reporte final en tabla: criterio · cumple / no cumple / no verificado · evidencia.

## 7. Preguntas resueltas en la entrevista

| # | Pregunta | Respuesta |
|---|---|---|
| 1 | ¿Cómo se crea el primer límite en un mes `vacio`? | Mensaje informativo y debajo las 6 tarjetas con "Sin límite definido", cada una con "Editar límite" (en meses editables, ver pregunta 2). |
| 2 | ¿En qué meses se pueden editar los límites? | Solo en el mes en curso. Los demás son de solo lectura, con aviso en texto. Restricción solo en la interfaz; la API no cambia. |
| 3 | ¿Cómo se guardan los límites? | Por categoría, en la misma tarjeta, con "Guardar" y "Cancelar" (`Escape` cancela). Una sola tarjeta abierta a la vez. Usa el evento `cc-editar-limite`. |
| 4 | ¿Qué significan `0` y un campo vacío? | `0` quita el límite. Vacío es error de validación. Con las 6 en `0`, el mes sigue en `lista`. |
| 5 | ¿Cómo se muestra el porcentaje? | Hasta 1 decimal, truncado. |
