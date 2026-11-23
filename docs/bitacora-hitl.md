# Bitácora Human-in-the-Loop (HITL) · CuentaClara

Registro de decisiones reales donde **corregí** o **rechacé** lo que propuso la IA (Figma AI o Claude Code) durante la construcción de **CuentaClara**, indicando evidencia, regla violada y acción tomada.

> **Leyenda de decisiones:** `✏️ Corregir` · `❌ Rechazar` · `✅ Aprobar`  
> **Puntos de control:** `Wireframe` · `Plan` · `Diff` · `Verificación manual`

| # | Fecha / Paso | Punto de control | Pantalla / Archivo | Qué propuso la IA (evidencia) | Decisión | Por qué (regla / criterio / heurística) | Acción / prompt aplicado |
| :-: | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| 1 | *(ej. Día 1 · Paso 2)* | `Wireframe` | `01-movimientos.png` | *(ej. Puso colores de marca y ocultó el estado vacío)* | `✏️ Corregir` | *(ej. Baja fidelidad en grises + H1 visibilidad de estados)* | *(ej. Prompt iteración I-1: agregar bloque punteado de estado vacío)* |
| 2 | | `Plan` / `Diff` | | | `✏️` / `❌` | | |
| 3 | | `Plan` / `Diff` | | | `✏️` / `❌` | | |
| 4 | | `Diff` / `Verificación` | | | `✏️` / `❌` | | |
| 5 | *(opcional)* | | | | | | |

---

## Resumen y aprendizaje

- **Total de correcciones pedidas (`✏️`):** ___
- **Total de cambios rechazados (`❌`):** ___
- **Reglas nuevas que agregué a `CLAUDE.md` o `.claude/rules/` para no repetir errores:**
  1. *(ej. "Eliminar siempre usa confirmación en la página; nunca `window.confirm()`.")*
  2. *(ej. "Todo movimiento de un mes anterior es solo lectura en UI y en API simulada.")*