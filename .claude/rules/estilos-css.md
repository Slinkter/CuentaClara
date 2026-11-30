---
paths:
  - "styles/**/*.css"
  - "**/*.html"
---

# Estilos CSS

- Los colores hex (`#rgb`, `#rrggbb`) solo se definen en `styles/tokens.css`. Fuera de ahí, usa `var(--token)`. El hook `guardian-tokens.mjs` bloquea lo demás.
- Tokens en 3 capas: primitivos → semánticos → componentes. Los componentes consumen semánticos, nunca primitivos.
- Mobile-first: estilos base a `360 px`. Usa `min-width` para subir a `≥ 1024 px`.
- Objetivos táctiles `≥ 44 px` (botones, chips, filas de movimiento). Botón primario de `48 px` de alto en la zona inferior.
- Inputs con `font-size ≥ 1rem`.
- Sin scroll horizontal a `360 px`. Verifica con `overflow-x` del body en pruebas manuales.
- Estados (activo, error, aviso) se distinguen con texto, borde o símbolo, nunca solo con color.
- Prefijo `cc-` en custom elements y `@keyframes`. Las clases de `components.css` siguen BEM (`bloque__elemento--variante`), sin prefijo.
