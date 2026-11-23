# Bitácora Human-in-the-Loop (HITL) · CuentaClara

Registro de decisiones reales donde **corregí** o **rechacé** lo que propuso la IA (Figma AI o Claude Code) durante la construcción de **CuentaClara**, indicando evidencia, regla violada y acción tomada.

> **Leyenda de decisiones:** `✏️ Corregir` · `❌ Rechazar` · `✅ Aprobar`  
> **Puntos de control:** `Wireframe` · `Plan` · `Diff` · `Verificación manual`

|  #  | Fecha / Paso               | Punto de control | Pantalla / Archivo                                | Qué propuso la IA (evidencia)                                                      |   Decisión    | Por qué (regla / criterio / heurística)                                                                              | Acción / prompt aplicado                                                                                                                                                                                                                                                                     |
| :-: | :------------------------- | :--------------- | :------------------------------------------------ | :--------------------------------------------------------------------------------- | :-----------: | :------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  1  | Primer prompt · Figma Make | `Wireframe`      | prompt inicial (`propmt-figma-make.md`)           | Generó app completa con diseño, íconos y colores (parecía app final, no wireframe) | `❌ Rechazar` | Baja fidelidad en grises, sin colores ni íconos decorativos; "es un wireframe, no una landing ni diseño final"       | Rechazar la salida y rehacer el prompt con restricciones de fidelidad (§5) y de contenido real (§4)                                                                                                                                                                                          |
|  2  | Wireframe · Figma Make     | `Wireframe`      | 3 pantallas (movimientos, registrar, presupuesto) | Puso bloques de estados (cargando, sin resultados, error) dentro de cada pantalla  | `✏️ Corregir` | Los estados no son parte de cada pantalla y ensucian el wireframe; la §6 decía "debajo", ambiguo                     | Mover estados a página aparte "Estados" en el mismo archivo; ajustar §6 del prompt                                                                                                                                                                                                           |
|  3  | Iteración · Figma Make     | `Wireframe`      | `presupuesto.html`                                | Mostró un límite global de S/ 1 550 en vez de un límite por categoría              | `✏️ Corregir` | Requisito: límite mensual editable por cada una de las 6 categorías de gasto, con avisos en texto con montos exactos | Prompt de corrección: quitar límite global; límite editable por categoría (Comida S/ 600, Transporte S/ 200, Vivienda S/ 800, Servicios S/ 250, Ocio S/ 150, Otros S/ 100); Comida S/ 645.50 con "Te pasaste por S/ 45.50"; Transporte S/ 170.00 con "Cerca del límite"; no cambiar nada más |
|  4  | _(opcional)_               |                  |                                                   |                                                                                    |               |                                                                                                                      |                                                                                                                                                                                                                                                                                              |

---

## Resumen y aprendizaje

- **Total de correcciones pedidas (`✏️`):** \_\_\_
- **Total de cambios rechazados (`❌`):** \_\_\_
- **Reglas nuevas que agregué a `CLAUDE.md` o `.claude/rules/` para no repetir errores:**
    1. _(ej. "Eliminar siempre usa confirmación en la página; nunca `window.confirm()`.")_
    2. _(ej. "Todo movimiento de un mes anterior es solo lectura en UI y en API simulada.")_
