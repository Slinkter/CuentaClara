# Design system · CuentaClara (borrador)

## Tokens
- Archivo único de valores: `styles/tokens.css`. Único lugar con colores hex.
- Tres capas: primitivos (paleta cruda), semánticos (`--color-aviso`, `--color-fondo`) y componentes (`--boton-primario-alto: 48px`).
- Los componentes consumen solo semánticos.

## Componentes
- `<cc-movimiento>`: fila tocable con descripción, categoría, fecha legible y monto con signo y etiqueta `Gasto` / `Ingreso`.
- `<cc-barra-presupuesto>`: barra de consumo de una categoría con límite, gastado, restante o excedido, porcentaje y aviso en texto.

## Reglas visuales
- Mobile-first a `360 px`. Desktop `≥ 1024 px` para el resumen.
- Botón primario: `48 px` de alto, ancho completo, abajo.
- Áreas táctiles `≥ 44 px`.
- Estados siempre con texto, borde o símbolo, nunca solo color.
