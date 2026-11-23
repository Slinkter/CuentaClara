# Contrato API v1 · CuentaClara (borrador)

API simulada en `js/api/cuentaclara-api.js`. Las pantallas no usan `localStorage` directo.

## Parámetros de prueba
- `?fallo=movimientos`: la lectura de movimientos falla. La pantalla muestra error con `Reintentar`.
- `?fallo=presupuesto`: la lectura de presupuesto falla. Mismo comportamiento.

## Operaciones (por definir en detalle)
- Listar movimientos por mes (`YYYY-MM`) y categoría opcional.
- Obtener un movimiento por `id`. Usado por `registrar.html#/editar/<id>`.
- Crear, editar y eliminar movimiento. Solo mes en curso para editar y eliminar.
- Listar límites de presupuesto por mes.
- Guardar límite por categoría (`0 ≤ monto ≤ S/ 10 000`, máximo `2` decimales).

Los montos consumidos no se guardan: se calculan a partir de los gastos del mes.
