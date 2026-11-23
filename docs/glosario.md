# Glosario · CuentaClara (borrador)

Derivado de `docs/historias-de-usuario.md`. Actualizar si cambian las historias.

- **Movimiento:** registro de un gasto o un ingreso, con monto, tipo, categoría, fecha y descripción.
- **Gasto:** movimiento de salida de dinero. Categorías: `Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`.
- **Ingreso:** movimiento de entrada de dinero. Categorías: `Trabajo`, `Otros ingresos`.
- **Categoría fija:** lista cerrada de categorías. No hay texto libre.
- **Presupuesto:** conjunto de límites mensuales de un mes, uno por cada categoría de gasto.
- **Límite mensual:** monto máximo en soles que Diego fija para una categoría de gasto en un mes (`0` a `S/ 10 000`, máximo `2` decimales).
- **Consumo:** monto gastado en una categoría durante el mes. Base del porcentaje del presupuesto.
- **Mes en curso:** mes calendario actual. Solo sus movimientos se editan o eliminan.
- **Cerca del límite (≥ 80 %):** estado y aviso en texto que aparece al llegar al `80 %` del límite y hasta el `100 %`.
- **Excedido (> 100 %):** estado que aparece al pasar el `100 %`. Su aviso es `"Te pasaste por S/ X"`, con `X` igual a la diferencia real.
- **Céntimos:** centésimas de sol. Los montos tienen máximo `2` decimales (`S/ 25.50`). El código puede guardarlos como enteros en céntimos para evitar errores de redondeo.
- **Diego:** usuario principal. Diseñador freelance que registra desde el celular.
