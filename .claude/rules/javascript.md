---
paths:
  - "js/**/*.js"
  - "tests/**/*.js"
---

# JavaScript

- Módulos ES. Primera línea de cada archivo en `js/`: `// @ts-check`. Funciones exportadas con JSDoc.
- Sin dependencias npm ni build. Imports relativos con extensión `.js`.
- Acceso a datos solo vía `js/api/cuentaclara-api.js`. Nunca `localStorage` desde páginas, pantallas ni componentes.
- Fechas y montos: fechas en `js/utils/fecha.js` (puras, sin zona horaria) y reglas de negocio en `js/logica/`. No dupliques formato ni validación.
- Texto de usuario que llega al DOM pasa por `esc()`. Nunca `innerHTML` con datos sin escapar.
- Eventos personalizados con prefijo `cc-` (ej. `cc-movimiento-eliminado`).
- Validaciones de monto, fecha y descripción viven en `js/logica/` y se reutilizan al editar.
- Tests con `node --test` en `tests/`. Cada regla de negocio nueva tiene un test que falla si se rompe.
- Lógica de presupuesto con umbrales `0.8` y `1.0`. Mismo cálculo en avisos y barras.
