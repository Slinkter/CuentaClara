# HU-03 · Plan técnico

## Contexto

`specs/hu-03/spec.md` define `presupuesto.html` (R1..R25), que aún no existe. Este plan describe cómo construirlo.

Ya existen y se reutilizan: `leerRutaPresupuesto`, `desplazarMes`, `rutas.presupuesto` (`js/rutas.js`); `cargarPresupuesto`, `guardarPresupuestos` (`js/estado/presupuesto.js`); `crearStore`; `resumenPresupuestosDelMes`; `leerMonto` y `formatearSoles` (`js/utils/moneda.js`); `esc`, `emitir`; `etiquetaMes`, `mesDe`, `hoyIso`; `MONTO_MAX`; clases `.card`, `.progress`, `.field`, `.state`, `.skeleton`, `.alert`, `.split`, `.app-nav`. El patrón de pantalla es `js/pantallas/movimientos.js`.

## 1. Cambios por archivo

| Archivo | Cambio | Requisitos |
|---|---|---|
| `presupuesto.html` (nuevo) | Estructura con zonas `data-zona`: mes, aviso (`role="status"`), carga (`role="status"`), solo lectura, vacío, lista (`.split`). Encabezado, `h1`, `h2` "Límites por categoría", skip link, `.app-nav` con `aria-current`, sin `.action-bar`. | R3, R4, R7–R9, R22 |
| `js/pantallas/presupuesto.js` (nuevo) | `montarPresupuesto({ raiz, hoy, api })`: ruta, store, pintado, edición, guardado, foco y recarga. | R1–R9, R11, R18–R25 |
| `js/componentes/cc-barra-presupuesto.js` | Porcentaje truncado, "Quedan S/ X", gasto visible sin límite, propiedad `editable` (por defecto `false`), modo `editando` con formulario, método para mostrar errores y "Guardando…" sin redibujar. | R6, R12–R18, R21, R25 |
| `js/logica/presupuesto.js` | Funciones puras `porcentajeTruncado` y `validarLimite`. Campo `definido` en cada resumen. Umbrales sin cambios. | R16, R18, R21, R23 |
| `js/modelos/tipos.js` | `definido: boolean` en `ResumenPresupuesto`. | R18 |
| `js/estado/presupuesto.js` | Tras guardar, recargar solo si el store sigue en el mes guardado. | R3, R4, R22 |
| `js/pantallas/api-navegador.js` | Exponer `listarPresupuestos` y `guardarPresupuestos`; aceptar `?fallo=presupuesto`; ampliar el JSDoc. | R5, R6, R22 |
| `styles/components.css` | Regla `[hidden] { display: none !important; }`. Mover aquí los estilos `.mes` de `movimientos.html`. | R3, R9 |
| `movimientos.html` | Quitar los estilos `.mes` que se movieron. | R3 |
| `componentes-negocio.html` | `editable = true` en las barras de la vitrina, para conservar el botón y el evento. | R18 |
| `docs/componentes-negocio.md`, `docs/api/mapeo-v1.md` | Propiedades, eventos y render nuevos; campo `definido`. | R12–R18 |
| `tests/presupuesto.test.js`, `tests/estado.test.js` | Casos de la sección 4. | R10, R16, R18, R21, R22 |

`componentes.html`, la API simulada, el contrato y `js/rutas.js` no cambian.

## 2. Decisiones técnicas

### Ruta y mes (R1–R3)
- `aplicarRuta()` llama a `leerRutaPresupuesto(location.hash, mesDe(hoy))` y compara con `new URL(rutas.presupuesto(mes), location.href).hash`. Si difieren, usa `history.replaceState` con el hash relativo, que conserva `?fallo=`.
- El selector replica el de `movimientos.html`: enlaces "Mes anterior" y "Mes siguiente" con `desplazarMes(mes, ±1)`, y el texto de `etiquetaMes(mes)`. Se crean una sola vez para no perder el foco. `hashchange` cubre clics y botón Atrás.
- Si el mes no cambió, solo se repinta. El skip link usa `preventDefault` para no pisar el hash.
- `hoy` se lee en cada uso. `editable = mes === mesDe(hoy)`, y se vuelve a comprobar al guardar. Si cambió el mes, se repinta en solo lectura y se anuncia, sin guardar.

### Renderizado (R4–R17)
- En `lista` y `vacio` se pintan los 6 `store.resumenes` en el orden que ya entrega la lógica. Los 6 elementos `<cc-barra-presupuesto>` se conservan y solo se les reasigna `resumen`.
- `cargando`: skeleton `aria-hidden`, "Cargando presupuesto…" en su región `role="status"` y `aria-busy` en la lista. Las respuestas viejas ya las descarta `cargarPresupuesto`.
- `porcentajeTruncado`: `Math.floor(centimosGastados * 1000 / centimosLimite) / 10`, con `0` si el límite es `0`. Parte de enteros para evitar errores de coma flotante. Alimenta el texto, la barra y los atributos ARIA (`aria-valuenow` con tope `100`). El estado sigue saliendo de `calcularEstadoPresupuesto`.
- "Quedan S/ X" se calcula en céntimos y solo aparece con límite mayor que `0` y sin exceso.
- R11: `pageshow` con `persisted` vuelve a llamar a `cargarPresupuesto`. `visibilitychange` repinta si cambió el día.

### Edición accesible, también en `vacio` (R7, R8, R18–R21)
- `vacio` ya trae 6 resúmenes con límite `0`: se usan las mismas tarjetas, más el mensaje informativo. En el mes en curso son editables; en otros meses, no.
- La pantalla guarda una sola `categoriaEnEdicion`. Ante `cc-editar-limite`, cierra la anterior, activa `editando` en la nueva y enfoca el campo.
- El componente dibuja `<form novalidate>` con `.field`: `<label for>` con la categoría (id único por categoría), `<input type="text" inputmode="decimal">`, "Guardar" (`submit`, así funciona `Enter`) y "Cancelar" (`type="button"`). Emite `cc-guardar-limite { categoria, texto }` y `cc-cancelar-limite { categoria }`.
- El valor inicial es el límite si `definido`, y vacío si no hay registro. Sin ese campo, un `0` guardado y la falta de registro serían indistinguibles.
- `validarLimite(texto)` usa `leerMonto` (que rechaza vacío, texto, coma y más de 2 decimales) y exige `0 ≤ x ≤ MONTO_MAX`. Devuelve el límite o el mensaje de error.
- Error de campo: contenedor `aria-live="polite"` presente desde que se abre el formulario, `aria-describedby`, `aria-invalid="true"` y foco en el campo. No se redibuja, así que lo escrito se conserva.

### Foco (R18–R22)

| Momento | Foco |
|---|---|
| Abrir edición | Campo |
| "Cancelar" o `Escape` | "Editar límite" de la misma tarjeta, después de redibujarla |
| Guardado correcto | "Editar límite" de la misma tarjeta (R22) |
| Error de validación o de guardado | Campo |
| "Reintentar" | Nuevo "Reintentar"; si la carga funciona, `<main>` |

`Escape` se escucha en `document`, como en movimientos, y se ignora mientras se guarda. `docs/design-system.md` §7 pide enfocar el `role="status"` tras guardar; prevalece la spec (R22).

### Guardado y anuncios (R22–R25)
- Se llama a `guardarPresupuestos(store, api, mes, [{ categoria, limite }])`. Mientras tanto: botones deshabilitados, "Guardando…", y no se abre otra tarjeta.
- La región `role="status"` está en el HTML, fuera de la lista. Anuncia "✓ Límite de Comida guardado." y añade el `avisoTexto` si lo hay. Así se anuncia el cruce de umbral sin sumar el `role="alert"` que sugiere `docs/design-system.md` §5. El mensaje se limpia al cambiar de mes o abrir otra edición.
- Fallo al guardar: `<p role="alert">` dentro de la tarjeta, que sigue en edición. "Guardar" sirve para reintentar.

### Error de carga (R5)
- `api-navegador.js` pasa `fallar: "presupuesto"` a `crearApi`. En estado `error` la lista muestra `role="alert"` y "Reintentar", sin tarjetas. Con `?fallo=presupuesto` en la URL, el reintento vuelve a fallar, como se espera. Para ver la recuperación se necesita una API de prueba o quitar el parámetro y recargar.

## 3. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| `[hidden]` no oculta elementos con clases que fijan `display` (`.cluster`, `.mes`, `.list-row`). | Regla global `[hidden]`. Revisar que movimientos y registrar se vean igual. |
| Al guardar, el estado pasa por `cargando`: el skeleton reemplazaría las tarjetas y se perdería el foco. | Mientras se guarda, la pantalla no pinta `cargando` si ya muestra ese mes. Después reasigna `resumen` y enfoca. |
| Recálculo inmediato: la recarga posterior al guardado puede fallar aunque el límite ya esté guardado. | Mostrar el estado `error` con "Reintentar" y anunciar que el límite sí se guardó. |
| Cambiar de mes durante un guardado: hoy `guardarPresupuestos` recarga el mes viejo y pisa el nuevo. | Corregirlo en `js/estado/presupuesto.js`, con prueba. La pantalla no mueve el foco si el mes cambió. |
| Doble envío. | Bandera `guardando` y botones deshabilitados. |
| `360 px`: campo, botones, montos o el aviso largo provocan scroll horizontal. | `.field__control` al 100 %, botones en `.cluster`, `.split` de 1 columna. Probar con `S/ 10 000.00` en ambos montos; si desborda, usar `minmax(0, 1fr)`. |
| La barra de navegación fija tapa el control enfocado o el teclado móvil oculta "Guardar". | `.page-con-nav` y `scroll-padding-block-end`. Probar en celular. |
| Mover `.mes` rompe el selector de movimientos. | Mover las reglas sin cambiarlas y revisar `movimientos.html` a `360 px`. |
| `editable` por defecto `false` deja la vitrina sin botón. | Activarlo en `componentes-negocio.html`. |
| Datos antiguos en el navegador ocultan las semillas. | Pruebas manuales con almacenamiento limpio. |

## 4. Verificación

- `node --test` en verde, con casos nuevos:
  - `porcentajeTruncado`: `645.5/600 → 107.5`, `170/200 → 85`, `159.92/200 → 79.9`, `200.01/200 → 100`, límite `0 → 0`.
  - `validarLimite`: las entradas válidas e inválidas de la sección 5 de la spec.
  - `definido`: distingue un `0` guardado de la falta de registro.
  - Estado: guardar y cambiar de mes antes de la respuesta conserva el mes nuevo.
- 0 hex fuera de `styles/tokens.css`.
- Manual a `360 px` y `≥ 1024 px` con Live Server: teclado, `Escape`, mes vacío y de solo lectura, `F5`, Atrás, `?fallo=presupuesto`, y revisión de movimientos, registrar y la vitrina. Lo no hecho se anota como "no verificado".
- Subagente `revisor-a11y` y Lighthouse Accessibility `≥ 95`.
