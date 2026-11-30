# HU-03 · Preguntas antes de la spec

Marca una opción por pregunta con `[x]`. Si ninguna te sirve, escribe tu decisión en **Respuesta / comentario**.

## Hallazgos previos

- **Wireframes intercambiados:** `docs/wireframes/03-presupuesto.png` muestra "Registrar movimiento". El wireframe de Presupuesto está en `docs/wireframes/02-registrar.png` y se usa como referencia. No se renombró ningún archivo en ese momento; después se intercambiaron los nombres y hoy cada archivo coincide con su contenido.
- **Datos de prueba:** en `datos/`, para `2026-11`, Transporte lleva S/ 170.00 de S/ 200.00 (85 %) y Comida lleva S/ 645.50 de S/ 600.00. Los montos del wireframe son distintos y no se usarán como datos de prueba.

---

## 1. Mes en estado `vacio`: ¿cómo se crea el primer límite?

- [x ] **a)** Mensaje informativo y debajo las 6 tarjetas con "Sin límite definido", cada una con "Editar límite".
- [ ] **b)** Solo el mensaje con un botón "Configurar límites", que abre las 6 tarjetas.
- [ ] **c)** Igual que (a), más un botón "Copiar límites del mes anterior".

**Respuesta / comentario:**

## 2. ¿En qué meses se pueden editar los límites?

La regla del mes en curso en `CLAUDE.md` habla solo de movimientos, y la API acepta guardar límites en cualquier mes. Con (a) o (b), un mes pasado en estado `vacio` no ofrece edición.

- [ x] **a)** Solo en el mes en curso. Los demás quedan en solo lectura, con un aviso en texto. La restricción está solo en la interfaz y la API no cambia.
- [ ] **b)** En el mes en curso y en los futuros. Los pasados quedan en solo lectura.
- [ ] **c)** En cualquier mes.

**Respuesta / comentario:**

## 3. ¿Cómo se guardan los límites?

- [x ] **a)** Por categoría. "Editar límite" abre un campo dentro de la tarjeta, con "Guardar" y "Cancelar" (`Escape` también cancela). Solo hay una tarjeta abierta a la vez. Usa el evento `cc-editar-limite` que ya existe.
- [ ] **b)** Un formulario de 6 campos con un botón global "Guardar límites".

**Respuesta / comentario:**

## 4. ¿Qué significa un límite de `0` o un campo vacío?

Hoy un límite `0` se muestra como "Sin límite definido", con 0 % y estado normal, aunque haya gasto.

- [x] **a)** `0` quita el límite y se mantiene el comportamiento actual. Un campo vacío es un error de validación. Si las 6 categorías quedan en `0`, el mes sigue en `lista`, porque ya tiene registros guardados.
- [ ] **b)** `0` significa "no quiero gastar nada", así que cualquier gasto muestra "Te pasaste por S/ X". Requiere cambiar la lógica y sus pruebas.

**Respuesta / comentario:**

## 5. ¿Cómo se muestra el porcentaje?

El componente actual redondea a enteros, así que Comida aparece como `108 %`, pero tus datos de prueba dicen `107.6 %`. Con enteros, 79.6 % se ve como `80 %` sin aviso, y 100.4 % se ve como `100 %` con "Te pasaste".

- [ x] **a)** Hasta 1 decimal, truncado: `85 %` y `107.5 %`. Evita mostrar `80 %` sin aviso, pero Comida (107.583 %) no daría `107.6 %`, y 100.04 % se vería como `100 %`.
- [ ] **b)** Hasta 1 decimal, redondeado: `85 %` y `107.6 %`. Coincide con tus datos, pero 79.96 % se vería como `80 %` sin aviso.
- [ ] **c)** Entero redondeado, como hoy: `108 %`. En la spec, `107.6 %` quedaría solo como valor calculado.

**Respuesta / comentario:**
