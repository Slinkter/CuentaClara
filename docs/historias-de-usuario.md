# Historias de usuario · CuentaClara

**Producto:** CuentaClara — app web personal para registrar gastos e ingresos y controlar un presupuesto mensual.  
**Usuario principal:** Diego, diseñador freelance. Registra gastos desde el celular (`360 px`), con una mano, justo después de pagar, y revisa el resumen mensual en la laptop (`≥ 1024 px`).

### Problema.

Diego, diseñador freelance, anota sus gastos en el celular y en papel. A fin de mes
no sabe en qué se le fue la plata ni si pasó su presupuesto. CuentaClara le permite registrar
cada gasto en segundos y ver cuánto le queda por categoría.

### Usuario principal:

Diego registra gastos desde el celular, con una mano, justo después de
pagar. Revisa el resumen del mes en la laptop

[HU-01]
Movimientos
del mes
movimientos.html Lista de gastos e ingresos del mes, filtro
por categoría y total. Estados de carga,
vacío y error

[HU-02]
· Registrar,
editar y eliminar un
movimiento
registrar.html Formulario de gasto o ingreso con
validaciones y confirmación. El mismo
formulario corrige un movimiento
existente, y eliminar pide confirmación en
la página

[HU-03]
Presupuesto
por categoría
presupuesto.html Límite mensual por categoría, cuánto se
usó y avisos

## Reglas del negocio transversales

1. **Monto:** mayor que `0` y hasta `S/ 10 000`, con máximo `2` decimales.
2. **Fecha:** de hoy o anterior, dentro de los últimos `60` días (`YYYY-MM-DD`).
3. **Categorías fijas:**
    - **Gastos:** `Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`.
    - **Ingresos:** `Trabajo`, `Otros ingresos`.
4. **Descripción:** obligatoria, de `60` caracteres como máximo.
5. **Presupuesto:** al llegar al `80 %` se muestra `"Cerca del límite"`; al pasar el `100 %`, `"Te pasaste por S/ X"`. El aviso se lee en texto, no solo por color.
6. **Edición y eliminación:** solo se puede editar o eliminar un movimiento del **mes en curso**. Al editar se aplican las mismas validaciones que al registrar.

---

## HU-01 · Movimientos del mes (`movimientos.html`)

**Enfoque:** AI-Augmented · **Estado:** Completada

> **Como** Diego,  
> **quiero** ver la lista de mis gastos e ingresos del mes, filtrarlos por categoría y ver el total del mes,  
> **para** saber en qué se me está yendo el dinero en cualquier momento.

### Criterios de aceptación

- **[HU01-1] Encabezado y navegación:** Muestra el nombre de la app (`CuentaClara`), navegación clara entre `Movimientos`, `Registrar` y `Presupuesto` (`<nav aria-label>`), y selector de mes (`YYYY-MM`, por defecto el mes en curso).
- **[HU01-2] Resumen y total del mes:** Muestra el total de gastos, total de ingresos y balance del mes seleccionado (y cuando hay un filtro de categoría activo, indica claramente el subtotal filtrado), formateado en soles (`S/ 1 250.50`).
- **[HU01-3] Filtro por categoría sincronizado con la URL:** Permite filtrar por `Todas` o por cualquiera de las categorías fijas mediante botones con `aria-pressed` (estado activo nunca solo por color). Cambiar de mes o categoría actualiza la URL compartible `movimientos.html#/YYYY-MM/categoria` (ej. `movimientos.html#/2026-11/comida`) mediante `js/rutas.js`, sobrevive a recarga (`F5`) y botón Atrás, y corrige hashes inválidos con `history.replaceState`.
- **[HU01-4] Lista con `<cc-movimiento>`:** Renderiza cada movimiento usando el custom element `<cc-movimiento>` (sin Shadow DOM, texto escapado con `esc()`), mostrando descripción, categoría, fecha legible y monto con signo y etiqueta textual (`Gasto` / `Ingreso`).
- **[HU01-5] Acciones solo en el mes en curso:** En movimientos del mes en curso muestra acciones de `Editar` (enlace a `registrar.html#/editar/<id>`) y `Eliminar` (con confirmación en la página, sin `window.confirm()`, devolviendo el foco al cancelar). En meses anteriores oculta o deshabilita edición/eliminación con indicación textual clara.
- **[HU01-6] Estados de carga, vacío y error:**
    - **Cargando:** muestra skeleton (`aria-hidden="true"`) + texto accesible `"Cargando movimientos…"` y `aria-busy="true"`.
    - **Vacío:** si no hay movimientos en el mes o en la categoría filtrada, muestra mensaje claro y botón de acción (`"Ver todas las categorías"` o `"Registrar movimiento"`).
    - **Error:** si falla la API simulada (probable con `?fallo=movimientos`), muestra alerta `role="alert"` y botón `"Reintentar"`.
- **[HU01-7] Datos vía API simulada:** Ningún archivo HTML ni pantalla accede directo a `localStorage`; todos los datos pasan por `js/api/cuentaclara-api.js`.
- **[HU01-8] Accesibilidad y responsive:** Teclado completo, WCAG 2.2 AA, Lighthouse Accessibility `≥ 95`, áreas táctiles `≥ 44 px`, `0` scroll horizontal a `360 px` y `0` colores hex fuera de `styles/tokens.css`.

---

## HU-02 · Registrar, editar y eliminar un movimiento (`registrar.html`)

**Enfoque:** AI-Augmented · **Estado:** Completada

> **Como** Diego,  
> **quiero** registrar un gasto o ingreso en segundos desde mi celular, y poder corregir o eliminar uno del mes en curso si me equivoqué,  
> **para** mantener mis cuentas al día sin perder tiempo ni arrastrar errores.

### Criterios de aceptación

- **[HU02-1] Modo registro y modo edición en el mismo formulario:** `registrar.html` abre en modo crear (tipo `Gasto`, fecha `hoy` por defecto). `registrar.html#/editar/<id>` carga el movimiento existente desde la API simulada y precarga todos sus campos para editarlo.
- **[HU02-2] Tipo y categorías fijas dinámicas:** Selector accesible de tipo (`Gasto` / `Ingreso`). Al cambiar el tipo, las opciones de categoría se actualizan mostrando únicamente las válidas: Gastos (`Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`) o Ingresos (`Trabajo`, `Otros ingresos`).
- **[HU02-3] Validación de monto:** Obligatorio, mayor que `0`, máximo `S/ 10 000` y máximo `2` decimales (`inputmode="decimal"`).
- **[HU02-4] Validación de fecha:** Obligatoria en formato `YYYY-MM-DD`, igual o anterior a hoy y dentro de los últimos `60` días.
- **[HU02-5] Validación de descripción:** Obligatoria (sin solo espacios), máximo `60` caracteres, con contador visible (`0/60`).
- **[HU02-6] Regla del mes en curso al editar o eliminar:** Al editar se aplican exactamente las mismas validaciones que al registrar. Si se intenta abrir `registrar.html#/editar/<id>` de un movimiento de un mes anterior (o inexistente), muestra una alerta `role="alert"` explicando que solo se pueden editar o eliminar movimientos del mes en curso y bloquea el guardado/eliminación.
- **[HU02-7] Eliminación con confirmación en la página:** En modo edición (mes en curso), el botón `Eliminar` despliega una confirmación visible dentro de la propia página (`"¿Eliminar este movimiento?"` con botones `"Sí, eliminar"` y `"Cancelar"`, devolviendo el foco al botón `Eliminar` al cancelar o presionar `Escape`). Prohibido usar `window.confirm()`.
- **[HU02-8] Errores accesibles y confirmación de éxito:** Los errores de validación aparecen junto a cada campo con `aria-invalid="true"`, `aria-describedby` y `aria-live="polite"`, sin borrar lo que Diego escribió, moviendo el foco al primer campo con error. Al guardar o eliminar, muestra confirmación en `role="status"` y permite volver a `movimientos.html` o registrar otro.
- **[HU02-9] Accesibilidad y uso con una mano:** Etiquetas `<label for>` visibles (nunca solo placeholder), botón primario de alto `48 px` en la zona inferior, `font-size ≥ 1rem` en inputs, teclado completo, `0` scroll horizontal a `360 px` y Lighthouse Accessibility `≥ 95`.

---

## HU-03 · Presupuesto por categoría (`presupuesto.html`)

**Enfoque:** AI-First (SDD en `specs/hu-03/`) · **Estado:** Completada

> **Como** Diego,  
> **quiero** definir un límite mensual para cada categoría de gasto y ver cuánto llevo consumido con avisos claros,  
> **para** frenar a tiempo antes de pasarme de mi presupuesto del mes.

### Criterios de aceptación

- **[HU03-1] Selector de mes y ruta compartible:** Muestra los presupuestos del mes seleccionado sincronizados con `presupuesto.html#/YYYY-MM` mediante `js/rutas.js` (por defecto el mes en curso).
- **[HU03-2] Categorías de gasto y barras `<cc-barra-presupuesto>`:** Lista las 6 categorías de gasto fijas (`Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`) usando el custom element `<cc-barra-presupuesto>`, mostrando límite mensual, monto gastado en el mes, monto restante o excedido y porcentaje consumido.
- **[HU03-3] Avisos textuales independientes del color:**
    - Menor al `80 %`: estado normal (sin alerta).
    - Al llegar al `80 %` y hasta `100 %`: muestra el texto exacto `"Cerca del límite"` + ícono/badge semántico.
    - Al pasar el `100 %`: muestra el texto exacto `"Te pasaste por S/ X"` (con la diferencia real formateada en soles) + ícono/badge de alerta.
- **[HU03-4] Edición y guardado de límites:** Permite definir o actualizar el límite mensual por categoría (validando montos `≥ 0` y `≤ S/ 10 000`, máx. `2` decimales) y guardarlos vía `js/api/cuentaclara-api.js`, recalculando las barras y avisos al instante y anunciando el guardado con `role="status"`.
- **[HU03-5] Estados de carga, vacío y error:** Muestra skeleton con `aria-busy="true"` al cargar, estado informativo cuando aún no hay límites configurados y alerta `role="alert"` con `"Reintentar"` si falla la API (`?fallo=presupuesto`).
- **[HU03-6] Sincronización con movimientos reales:** Los montos consumidos se calculan en tiempo real a partir de los gastos registrados en el mes (al registrar, editar o eliminar un gasto en HU-01/HU-02, el avance y los avisos en `presupuesto.html` se actualizan automáticamente).
- **[HU03-7] Accesibilidad y responsive:** Barras con `role="progressbar"` y atributos `aria-valuenow`/`aria-valuemin`/`aria-valuemax`/`aria-label`, teclado completo, `0` scroll horizontal a `360 px`, `0` colores hex fuera de `styles/tokens.css` y Lighthouse Accessibility `≥ 95`.
