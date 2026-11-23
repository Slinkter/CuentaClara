---
name: nueva-pantalla
description: Crea o modifica una pantalla de CuentaClara siguiendo su HU, con plan, verificación de tokens, auditoría WCAG y reporte.
argument-hint: "[HU-0X]"
disable-model-invocation: true
---

# Nueva pantalla · $ARGUMENTS

1. **Entender.** Lee la HU `$ARGUMENTS` en `docs/historias-de-usuario.md`, sus criterios `HU0X-n` y las reglas de negocio transversales. Lee `docs/design-system.md` y `docs/wireframes/` para la pantalla. Lista los criterios sin ambigüedad.

2. **Planificar (PUNTO DE CONTROL).** Lista archivos a crear o editar (HTML, `js/pantallas/`, componentes, API, tests). Muestra el plan y espera aprobación antes de editar.

3. **Implementar.** Sigue `.claude/rules/`. Usa tokens, no hex. Estados de carga, vacío y error incluidos. Pruebas en `tests/` para la lógica nueva.

4. **Verificar.**
   - Hex fuera de tokens: `guardian-tokens.mjs` debe pasar sin salida de error.
   - `node --test` en verde.
   - Subagente `revisor-a11y` sobre la pantalla.
   - Pruebas manuales a `360 px`: sin scroll horizontal, botón primario de `48 px` abajo, estados con texto.

5. **Reportar.** Tabla: criterio · cumple / no cumple / no verificado · evidencia (archivo:línea). Lista qué no se pudo verificar. No hagas `git push`. Propón el commit `[ADD|UPDATE] - HU-0X: <qué cambió>` y espera aprobación para `git commit`.
