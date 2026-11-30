# Mapeo DTO ↔ Modelo · v1

Los DTO (contrato, `snake_case`, céntimos, MAYÚSCULAS) se traducen a modelos (`camelCase`, soles, minúsculas) en `js/contratos/mapeadores.js`. Los tipos de los modelos están en `js/modelos/tipos.js` y los de los DTO en `js/contratos/dto.js`.

## Reglas generales

| Concepto | DTO | Modelo | Traducción |
|---|---|---|---|
| Propiedades | `snake_case` | `camelCase` | `creado_en` → `creadoEn` |
| Monto | `monto_centimos` (entero) | `monto` (soles, número) | DTO → Modelo: `monto_centimos / 100`. Modelo → DTO: `Math.round(monto * 100)` |
| Límite | `limite_centimos` (entero) | `limite` (soles, número) | Igual que el monto |
| Fecha | `YYYY-MM-DD` | `YYYY-MM-DD` (string) | Se conserva igual |
| Enumeraciones | MAYÚSCULAS con `_` | minúsculas con `-` | `"OTROS_INGRESOS"` ↔ `"otros-ingresos"` |

## Movimiento

| DTO | Modelo | Notas |
|---|---|---|
| `id` | `id` | Igual. |
| `tipo: "GASTO"` | `tipo: "gasto"` | Minúsculas. |
| `tipo: "INGRESO"` | `tipo: "ingreso"` | Minúsculas. |
| `categoria: "COMIDA"` | `categoria: "comida"` | Igual para `TRANSPORTE`, `VIVIENDA`, `SERVICIOS`, `OCIO`, `OTROS`, `TRABAJO`. |
| `categoria: "OTROS_INGRESOS"` | `categoria: "otros-ingresos"` | `_` pasa a `-`. |
| `monto_centimos: 1850` | `monto: 18.5` | `÷ 100`. |
| `fecha` | `fecha` | Sin cambios. |
| `descripcion` | `descripcion` | Sin cambios. |
| `creado_en` | `creadoEn` | Sin cambios de valor. |

Modelo → `CrearMovimientoDTO` y `ActualizarMovimientoDTO`: se omiten `id` y `creadoEn`. La categoría y el tipo pasan a MAYÚSCULAS, `-` pasa a `_`, y `monto` pasa a `Math.round(monto * 100)`.

## Presupuesto

| DTO | Modelo | Notas |
|---|---|---|
| `categoria` | `categoria` | Solo categorías de gasto. Misma regla de enumeraciones. |
| `limite_centimos` | `limite` | `÷ 100`. |

`GuardarPresupuestosDTO` se arma desde un arreglo de `Presupuesto`: `{ presupuestos: [ { categoria, limite_centimos } ] }`.

## ResumenPresupuesto (solo modelo)

No viaja por la API. Lo calcula la lógica (Capa 3) a partir de gastos y límites.

| Campo | Cálculo |
|---|---|
| `categoria` | Categoría de gasto. |
| `limite` | Límite en soles. |
| `gastado` | Suma de gastos del mes en esa categoría, en soles. |
| `porcentaje` | `gastado / limite × 100`. Si `limite` es `0`, no aplica. |
| `estado` | `"normal"` (< 80 %), `"cerca"` (80 % a 100 %), `"excedido"` (> 100 %). |
| `definido` | `true` si hay registro de límite, aunque sea `0`. Distingue un `0` guardado de la falta de registro. No viaja por la API. |

## Errores

| DTO | Modelo (`ErrorApi`) |
|---|---|
| `error.codigo` | `codigo` |
| `error.mensaje` | `mensaje` |
| `error.detalles[].campo` | `detalles[].campo` |
| `error.detalles[].mensaje` | `detalles[].mensaje` |

Si una respuesta de la API no cumple el contrato (monto no entero, fecha mal formada, categoría desconocida o campo faltante), el mapeador lanza `ErrorDeContrato` con el nombre del campo.
