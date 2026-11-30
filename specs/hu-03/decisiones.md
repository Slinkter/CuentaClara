# HU-03 · Decisiones tomadas durante la ejecución

Solo lo que `spec.md` y `plan.md` no dejaban cerrado.

| Tarea | Decisión | Por qué | ¿La persona la acepta? |
|---|---|---|---|
| T2 | `validarLimite` devuelve `{ ok: true, limite }` o `{ ok: false, mensaje }`. | El plan pedía "el límite o el mensaje", sin fijar la forma. | Aceptada |
| T2 | Tres mensajes de error: «Escribe un límite. Usa 0 para quitarlo.», «Escribe un número con punto decimal y máximo 2 decimales.» y «El límite debe estar entre S/ 0 y S/ 10 000.» | La spec no fija los textos. El tercero repite el de la API. | Aceptada |
| T9 | El componente expone `editable`, `editando`, `guardando`, `mostrarError()` y `mostrarErrorGuardado()`. Los errores llevan `✖`. | El plan pedía las funciones sin nombrar todas. `✖` evita depender del color. | Aceptada |
| T9 | Sin límite, la tarjeta dice «Sin límite definido» y «Gastado: S/ X». | R17 pide ambos datos, sin fijar el texto del gasto. | Aceptada |
| T9 | Si la tarjeta se redibuja en edición, conserva lo escrito. | Evita perderlo al repintar (cambio de día o recarga por `pageshow`). | Aceptada |
| T13 | Estilo propio de la página: carga y error ocupan las dos columnas de `.split`. | En laptop quedarían en media pantalla. | Aceptada |
| T13 | Aviso: «Este mes es de solo lectura. Los límites solo se editan en el mes en curso.» Se ve también durante la carga y el error. | R9 pide el texto «cuando se muestra la pantalla», sin fijar la redacción. | Aceptada |
| T14 | Vacío: «Aún no hay límites en <mes>.» En el mes en curso añade «Define el primero con «Editar límite».» | La spec no fija el texto. En solo lectura no se invita a editar. | Aceptada |
| T15 | Si Diego cambia de mes durante un guardado, el resultado (éxito o error) se anuncia en `role="status"` y el foco no se mueve. | La tarjeta en edición ya está cerrada. Un error no puede quedar en silencio. El anuncio de éxito no dice el mes. | Aceptada |
| T15 | Si el mes en curso cambia con la pantalla abierta, se repinta en solo lectura y se anuncia «El mes en curso cambió: este mes ahora es de solo lectura.» (al guardar añade «No se guardó el límite.» y el foco va a `<main>`). | El plan pedía anunciarlo, sin texto ni foco. | Aceptada |
| T15 | Fallo de guardado: «No se pudo guardar el límite de <categoría>.» más el mensaje de la API. Si falla la recarga posterior: «✓ Límite de <categoría> guardado. No pudimos actualizar la pantalla.» y foco en «Reintentar». | Textos no definidos. El mensaje de un error de `localStorage` puede salir en inglés. | Aceptada |
| T16a | `visibilitychange` no repinta mientras haya una edición abierta en un mes que sigue editable. | Hallazgo de auditoría: repintar quitaba el foco y el error del campo. | Aceptada |
| T16b | El mensaje de vacío va dentro de un tercer `role="status"` (T13 pedía dos). | Hallazgo de auditoría: el vacío no se anunciaba. | Aceptada |
| T8, T10, T14, T15 | Las pruebas en navegador usaron un servidor estático temporal en `127.0.0.1:5599` (fuera del repo) y un iframe de `360 px`, no Live Server ni un celular. | La ventana de Chrome no se pudo reducir a `360 px`. No sustituye la prueba manual de T17. | Aceptada |
