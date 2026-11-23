---
paths:
  - "**/*.html"
---

# HTML y accesibilidad

- Criterio de aceptación: WCAG 2.2 AA. Lighthouse Accessibility `≥ 95`.
- Interacción solo con `<a>`, `<button>` y controles nativos (`<input>`, `<select>`). Nada de `div` con `onclick`.
- Cada campo tiene `<label for>` visible. El placeholder no sustituye la etiqueta.
- Errores de formulario: `aria-invalid="true"`, `aria-describedby` apuntando al mensaje, `aria-live="polite"`. Sin borrar lo escrito. Foco en el primer campo con error.
- Confirmaciones de guardado o eliminación: `role="status"`. Errores de carga: `role="alert"` con botón `Reintentar`.
- Carga: skeleton con `aria-hidden="true"`, texto accesible visible y `aria-busy="true"` en el contenedor.
- Barras de presupuesto: `role="progressbar"` con `aria-valuenow`, `aria-valuemin`, `aria-valuemax` y `aria-label`.
- Navegación: `<nav aria-label>`. Teclado completo. `Escape` cancela la confirmación de eliminación y devuelve el foco al botón `Eliminar`.
- Estado activo de filtros con `aria-pressed`, nunca solo por color.
- Texto de avisos literal de las reglas de negocio (`"Cerca del límite"`, `"Te pasaste por S/ X"`).
