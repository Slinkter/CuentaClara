# Prompt para Figma Make: CuentaClara

## 1. Contexto

CuentaClara es una app web personal de gastos y presupuesto mensual en soles (S/).

## 2. Usuario

Diego, diseñador freelance, registra gastos con una mano desde el celular tras pagar.

## 3. Pantallas y flujo

3 pantallas conectadas, 360 px de ancho.

### 3.1 Movimientos del mes (`movimientos.html`)

- Selector de mes (Noviembre 2026).
- Resumen con total de gastos, ingresos y saldo.
- Chips de filtro por categoría: Todas, Comida, Transporte, Vivienda, Servicios, Ocio, Otros, Trabajo, Otros ingresos.
- Lista de movimientos.
- Botón principal fijo abajo: **+ Registrar gasto**.

### 3.2 Registrar / Editar movimiento (`registrar.html`)

- Selector Gasto / Ingreso.
- Monto en S/.
- Categoría.
- Fecha (formato YYYY-MM-DD).
- Descripción con contador 0/60.
- Botón primario **Guardar movimiento**, ubicado en la zona del pulgar.
- Editar y eliminar, con confirmación en página.

### 3.3 Presupuesto por categoría (`presupuesto.html`)

- Selector de mes.
- Tarjetas por categoría con barra de avance.
- Monto usado frente al límite.
- Campo o acción para editar el límite.
- Avisos en texto:
  - "Cerca del límite" cuando el avance es ≥ 80 %.
  - "Te pasaste por S/ 45.00" cuando el avance es > 100 %.

## 4. Contenido real

Movimientos reales de Diego (gastos e ingresos). Ejemplos:

- Gastos:
  - "Menú ejecutivo Miraflores · Comida · -S/ 18.50"
  - "Metropolitano · Transporte · -S/ 3.20"
- Ingreso:
  - "Diseño landing cliente · Trabajo · +S/ 1 200.00"

Prohibido usar "Lorem ipsum".

## 5. Fidelidad y restricciones

- Baja fidelidad, en escala de grises.
- Ancho de 360 px.
- Sin colores de marca ni degradados.
- Es una app web móvil, no una landing.

## 6. Estados y accesibilidad

- Bloques punteados debajo con estados:
  - Cargando (skeleton).
  - Vacío por filtro.
  - Error.
- Objetivos táctiles de al menos 44 px.
- Etiquetas visibles sobre cada campo.
- Estados con texto + ícono, no solo color.
