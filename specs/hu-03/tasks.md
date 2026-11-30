# HU-03 · Tareas

Lista de tareas para implementar `presupuesto.html`.

Origen: [spec.md](spec.md) (R1..R25) y [plan.md](plan.md). Ejecutar en orden. Cada tarea toca como máximo 1 archivo y se marca solo si su verificación pasa. En todas, `node --test` queda en verde. Lo que no se pueda comprobar se anota como "no verificado".

## Lógica y estado

- [x] **T1 · Campo `definido` en el tipo del resumen**
  - Archivo: `js/modelos/tipos.js`
  - Requisitos: R18
  - Verificación: `ResumenPresupuesto` declara `@property {boolean} definido`. `node --test` en verde.

- [x] **T2 · Porcentaje truncado, validación de límite y `definido`**
  - Archivo: `js/logica/presupuesto.js`
  - Requisitos: R10, R16, R17, R18, R21, R23
  - Verificación: exporta `porcentajeTruncado` y `validarLimite`, y cada resumen incluye `definido`. Los umbrales no cambian y las pruebas actuales pasan.

- [x] **T3 · Pruebas de la lógica**
  - Archivo: `tests/presupuesto.test.js`
  - Requisitos: R10, R16, R17, R18, R21, R23
  - Verificación: `node --test` en verde con estos casos: `645.5/600 → 107.5`, `170/200 → 85`, `159.92/200 → 79.9`, `200.01/200 → 100`, límite `0 → 0`; todas las entradas válidas e inválidas de la sección 5 de la spec; un `0` guardado da `definido: true` y la falta de registro da `false`.

- [x] **T4 · No pisar el mes nuevo al terminar un guardado**
  - Archivo: `js/estado/presupuesto.js`
  - Requisitos: R3, R4, R22
  - Verificación: `guardarPresupuestos` recarga solo si `store.obtener().mes` sigue siendo el mes guardado. `node --test` en verde.

- [x] **T5 · Pruebas del guardado**
  - Archivo: `tests/estado.test.js`
  - Requisitos: R3, R4, R22
  - Verificación: una prueba cambia de mes antes de que responda el guardado y el store conserva el mes nuevo; falla si se revierte T4. Otra comprueba que guardar una categoría conserva los otros 5 límites. `node --test` en verde.

## API, estilos y componente

- [x] **T6 · Presupuesto en la API del navegador**
  - Archivo: `js/pantallas/api-navegador.js`
  - Requisitos: R5, R6, R22
  - Verificación: expone `listarPresupuestos` y `guardarPresupuestos`, pasa `fallar` con `?fallo=movimientos` o `?fallo=presupuesto`, y el JSDoc los declara. `node --test` en verde. El efecto en pantalla se comprueba en T14.

- [x] **T7 · Regla `[hidden]` y estilos del selector de mes**
  - Archivo: `styles/components.css`
  - Requisitos: R3, R9
  - Verificación: contiene `[hidden] { display: none !important; }` y las reglas `.mes`, `.mes__actual`, `.mes__anterior` y `.mes__siguiente`, iguales a las de `movimientos.html`. `0` colores hex en el archivo.

- [x] **T8 · Quitar los estilos `.mes` duplicados**
  - Archivo: `movimientos.html`
  - Requisitos: R3
  - Verificación: el `<style>` ya no tiene reglas `.mes` y conserva las demás. En el navegador, el selector se ve igual a `360 px`.

- [x] **T9 · `<cc-barra-presupuesto>`: datos, solo lectura y edición**
  - Archivo: `js/componentes/cc-barra-presupuesto.js`
  - Requisitos: R6, R12–R18, R20, R21, R25
  - Verificación: un script temporal en Node, con `HTMLElement` simulado y fuera del repo, comprueba el HTML generado: Comida `107.5 %` y "Te pasaste por S/ 45.50"; Transporte `85 %`, "Quedan S/ 30.00" y "Cerca del límite"; límite `0` con "Sin límite definido", el gasto y `0 %`; sin botón con `editable = false`; con `editando`, `<form novalidate>`, `<label for>`, `inputmode="decimal"`, "Guardar" y "Cancelar". Los eventos `cc-guardar-limite` y `cc-cancelar-limite` y el método de error se comprueban en T15.

- [x] **T10 · Vitrina con barras editables**
  - Archivo: `componentes-negocio.html`
  - Requisitos: R18
  - Verificación: asigna `editable = true`. En el navegador, las 3 barras muestran "Editar límite" y el clic registra `cc-editar-limite`.

- [x] **T11 · Contrato del componente**
  - Archivo: `docs/componentes-negocio.md`
  - Requisitos: R12–R18, R20, R21, R25
  - Verificación: las propiedades, métodos, eventos y textos documentados coinciden uno a uno con los de T9.

- [x] **T12 · Mapeo del campo `definido`**
  - Archivo: `docs/api/mapeo-v1.md`
  - Requisitos: R18
  - Verificación: la tabla de `ResumenPresupuesto` incluye `definido` y aclara que no viaja por la API.

## Pantalla

- [x] **T13 · Estructura de la página**
  - Archivo: `presupuesto.html`
  - Requisitos: R3, R4, R7, R8, R9, R22
  - Verificación: tiene las zonas `data-zona` del plan, dos regiones `role="status"` fuera de la lista, `<nav aria-label>` con `aria-current="page"` en Presupuesto, skip link, `h1`, `h2` "Límites por categoría" y la llamada a `montarPresupuesto()`. `0` colores hex.

- [x] **T14 · Pantalla: ruta, carga y estados**
  - Archivo: `js/pantallas/presupuesto.js`
  - Requisitos: R1–R11
  - Verificación: en el navegador, con almacenamiento limpio: sin hash o con `#/2026-13` se corrige a `#/2026-11`; "Mes anterior", `F5` y Atrás mantienen ruta y selector; `2026-11` muestra 6 tarjetas con los valores de la sección 5 de la spec; `2026-12` muestra el mensaje de vacío y el aviso de solo lectura, sin botones de edición; `?fallo=presupuesto` muestra `role="alert"` y "Reintentar"; al volver de registrar un gasto, el consumo cambia. El vacío del mes en curso (R7) se prueba vaciando `2026-11` en `cuentaclara.v1.presupuestos`.

- [x] **T15 · Pantalla: edición, guardado y foco**
  - Archivo: `js/pantallas/presupuesto.js`
  - Requisitos: R18–R25
  - Verificación: en el navegador: solo una tarjeta en edición; "Cancelar" y `Escape` devuelven el foco a "Editar límite"; `12.345` y vacío muestran el error, conservan el texto y enfocan el campo; guardar con "Guardar" y con `Enter` recalcula sin recargar, enfoca "Editar límite" y anuncia en `role="status"`; guardar `0` deja "Sin límite definido" y el mes en `lista`. El fallo de guardado (R25) se prueba haciendo que `Storage.prototype.setItem` lance un error desde la consola.

## Cierre

- [x] **T16 · Auditoría y reporte**
  - Archivo: ninguno (solo lectura)
  - Requisitos: R1–R25
  - Verificación: `revisor-a11y` sin hallazgos bloqueantes abiertos (cada corrección se hace como tarea aparte de 1 archivo); `node --test` en verde; `0` colores hex fuera de `styles/tokens.css`; reporte en tabla (criterio · cumple / no cumple / no verificado · evidencia) que cita archivo y línea para HU03-1 a HU03-7 y R1 a R25.

- [x] **T16a · Corrección de auditoría: foco (punto 5)**
  - Archivo: `js/pantallas/presupuesto.js`
  - Requisitos: R22, requisitos no funcionales
  - Verificación: si falla la recarga tras guardar, el foco va a "Reintentar"; `visibilitychange` no repinta con una edición válida abierta. `node --test` en verde.

- [x] **T16b · Corrección de auditoría: anuncio del mes vacío (punto 8)**
  - Archivo: `presupuesto.html`
  - Requisitos: R7, R8
  - Verificación: el mensaje de vacío está dentro de una región `role="status"` presente desde la carga. `node --test` en verde.

- [x] **T17 · Prueba manual y commit final (reservada para mí)**
  - Archivo: ninguno
  - Requisitos: R1–R25, requisitos no funcionales
  - Verificación:
    - [ ] A `360 px`: sin scroll horizontal, también con montos de `S/ 10 000.00`; objetivos táctiles `≥ 44 px`.
    - [ ] A `≥ 1024 px`: la pantalla es usable.
    - [ ] Solo teclado: orden de foco correcto, foco visible y no tapado, `Enter` y `Escape` funcionan.
    - [ ] Lighthouse Accessibility `≥ 95` en `presupuesto.html`.
    - [ ] Commit con el formato `[TIPO] - HU-03: qué cambió` (`ADD`, `UPDATE`, `DELETE` o `MODIFY`). Sin `git push`.
