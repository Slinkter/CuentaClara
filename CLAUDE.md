# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del repo

CuentaClara es una app web personal (gastos, ingresos y presupuesto mensual en soles). Por ahora el repo solo tiene documentación y wireframes. No hay código, ni `package.json`, ni tests, ni comandos de build o lint. No inventes comandos: si aparecen, agrégalos aquí.

## Comandos

- Verificar herramientas (según `README.md`): `node --version`, `git --version`, `claude --version`.
- Crear la estructura de carpetas (Windows, según `README.md`): `mkdir docs, docs\wireframes, docs\api, datos, styles, js, tests, scripts, .claude\rules, .claude\skills\nueva-pantalla, .claude\agents, .claude\hooks`.

## Arquitectura prevista

El producto se define en `docs/historias-de-usuario.md`. Léelo antes de implementar. Contiene las reglas de negocio transversales y los criterios de aceptación `HU01-x`, `HU02-x`, `HU03-x`.

- Tres pantallas HTML: `movimientos.html` (HU-01), `registrar.html` (HU-02, mismo formulario para crear y editar con `#/editar/<id>`) y `presupuesto.html` (HU-03).
- Rutas compartibles por hash (`#/YYYY-MM/categoria`), manejadas por `js/rutas.js`.
- Custom elements sin Shadow DOM: `<cc-movimiento>` y `<cc-barra-presupuesto>`. El texto se escapa con `esc()`.
- Ninguna pantalla accede a `localStorage` directo. Todo pasa por `js/api/cuentaclara-api.js`, una API simulada que acepta `?fallo=movimientos` y `?fallo=presupuesto` para probar errores.
- Estilos: los colores hex solo viven en `styles/tokens.css`.
- Layout: diseño a `360 px` con una mano. Desktop `≥ 1024 px` para el resumen.

## Reglas de dominio que el código debe respetar

- Monto: mayor que `0`, hasta `S/ 10 000`, máximo `2` decimales.
- Fecha: hoy o anterior, dentro de los últimos `60` días, formato `YYYY-MM-DD`.
- Categorías fijas. Gastos: `Comida`, `Transporte`, `Vivienda`, `Servicios`, `Ocio`, `Otros`. Ingresos: `Trabajo`, `Otros ingresos`.
- Descripción: obligatoria, máximo `60` caracteres.
- Presupuesto: aviso `"Cerca del límite"` al `80 %`, `"Te pasaste por S/ X"` al pasar el `100 %`. El aviso va en texto, nunca solo en color.
- Editar o eliminar solo movimientos del mes en curso. La eliminación se confirma en la página, nunca con `window.confirm()`.

## Documentación de referencia

- `docs/ux.md`: principios de UX con evidencia por pantalla.
- `docs/wireframes/wireframe.md` y `docs/wireframes/prompt-figma-make.md`: prompts y checklist de wireframes.
- `docs/bitacora-hitl.md`: registro de correcciones a la IA. Las reglas nuevas que salgan de ahí deben pasar a este archivo o a `.claude/rules/`.
