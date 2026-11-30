# CuentaClara

App web personal para registrar gastos e ingresos y controlar un presupuesto mensual en soles. La usa Diego, diseñador freelance, desde el celular con una mano.

## 1. Contexto tecnológico
- Stack: HTML, CSS y JavaScript con módulos ES (`<script type="module">`). Sin frameworks, sin npm, sin build. JSDoc con `// @ts-check` en todo `js/`.
- Comandos: pruebas con `node --test`. Verificación de entrega con `node scripts/verificar-cuentaclara.mjs`. La UI se abre con Live Server. Si aparece otro comando, agrégalo aquí.
- Entorno: Windows. Rutas con `\` en comandos de shell, `/` en código.

## 2. Contexto arquitectónico
- Estructura: `styles/` (tokens, componentes), `js/` (contratos, modelos, lógica, api, estado, componentes, rutas, pantallas), `docs/` (fuentes de verdad), `*.html` en la raíz.
- Capas y dependencias, en una dirección: `styles/tokens.css` → `styles/components.css` → `js/contratos/` + `js/modelos/` + `js/utils/` (fechas puras, en `js/utils/fecha.js`) → `js/logica/` + `js/api/` + `js/estado/` → `js/componentes/` → `js/rutas.js` + `js/pantallas/` + `*.html`. Ninguna capa importa de una capa superior.
- Decisiones: las páginas nunca tocan `localStorage`; todo pasa por `js/api/cuentaclara-api.js` (API simulada, acepta `?fallo=movimientos` y `?fallo=presupuesto`). Custom elements sin Shadow DOM: `<cc-movimiento>`, `<cc-barra-presupuesto>`.
- Fuente de verdad: `docs/historias-de-usuario.md` (requisitos y criterios `HU01-x`, `HU02-x`, `HU03-x`), `docs/api/contrato-v1.md` (API), `docs/design-system.md` (tokens y componentes).

## 3. Contexto de ingeniería
- Convenciones: prefijo `cc-` en componentes y eventos. Texto de usuario escapado con `esc()`. Solo `<a>`, `<button>` y controles nativos para interacción.
- Calidad: WCAG 2.2 AA. Objetivos táctiles `≥ 44 px`. Diseño mobile-first a `360 px` sin scroll horizontal. Lighthouse Accessibility `≥ 95`. Cero colores hex fuera de `styles/tokens.css` (lo verifica `.claude/hooks/guardian-tokens.mjs`).
- Verificación: `node --test` en verde. Auditoría con el subagente `revisor-a11y`. Pruebas manuales a `360 px` anotadas en el reporte.
- Terminado significa: cada criterio de la HU citado con línea de código; 0 hex fuera de tokens; `node --test` en verde; pruebas manuales listadas como "no verificado" si no se hicieron.

## 4. Contexto de negocio
- Usuarios: Diego registra gastos en el celular, con una mano, justo después de pagar. Revisa el resumen mensual en laptop (`≥ 1024 px`).
- Glosario: términos del dominio en `@docs/glosario.md`.
- Reglas de negocio que el código debe respetar:
  - Monto: mayor que `0`, hasta `S/ 10 000`, máximo `2` decimales.
  - Fecha: hoy o anterior, dentro de los últimos `60` días, formato `YYYY-MM-DD`.
  - Categorías fijas. Gastos: `Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`. Ingresos: `Trabajo`, `Otros ingresos`.
  - Descripción: obligatoria, máximo `60` caracteres.
  - Presupuesto: al `80 %` se muestra `"Cerca del límite"`; al pasar el `100 %`, `"Te pasaste por S/ X"`. Siempre en texto, nunca solo color.
  - Solo se editan o eliminan movimientos del mes en curso. La eliminación se confirma en la página, nunca con `window.confirm()`.
- Tono: español de Perú. Moneda `S/ 25.50` con punto decimal y espacio en miles (`S/ 10 000`).

## 5. Contexto operativo
- Forma de trabajo: plan antes de editar más de 1 archivo. Cambios acotados. Reporte final en tabla: criterio · cumple / no cumple / no verificado · evidencia. Usa `/nueva-pantalla` y el subagente `revisor-a11y`.
- Git: commits con formato `[TIPO] - HU-0X: qué cambió`, con `TIPO` en `ADD`, `UPDATE`, `DELETE` o `MODIFY`. Nunca `git push`.
- Límites: no tocar `.env`. Pedir aprobación antes de `git commit`, `git add` o editar `componentes.html`.
- Al compactar: conservar reglas de negocio, lista "Terminado significa", ruta de la fuente de verdad y el formato de commit.
