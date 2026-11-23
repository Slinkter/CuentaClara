<!--
  Plantilla de CLAUDE.md para proyectos frontend · 5 contextos
  Reglas para llenarla:
  - Meta: menos de 100 líneas (la documentación recomienda < 200). Si crece, mueve a .claude/rules/ o a una skill.
  - Cada línea debe pasar la prueba: "¿Si la borro, Claude se equivocaría?". Si no, bórrala.
  - Escribe instrucciones verificables: "Botones de 44 px mínimo", no "botones cómodos".
  - Borra estos comentarios al terminar.
-->

# <Nombre del proyecto>
<Una o dos líneas: qué es, para quién y qué problema resuelve.>

## 1. Contexto tecnológico
<!-- Lo que Claude NO puede adivinar sobre herramientas y entorno. -->
- Stack: <lenguajes, framework y versión, librerías permitidas>
- Comandos: <cómo se instala, ejecuta, prueba y construye. Si no hay, dilo.>
- Entorno: <sistema operativo del equipo, rutas, variables de entorno necesarias>

## 2. Contexto arquitectónico
<!-- Cómo está organizado y qué decisiones no se discuten. -->
- Estructura: <carpetas que importan y qué vive en cada una; no describas archivo por archivo>
- Capas y dependencias: <qué puede usar qué; ej. páginas → componentes → tokens>
- Decisiones: <decisiones tomadas y su porqué; ej. "sin frameworks porque…">
- Fuente de verdad: <dónde están los requisitos, specs y diseños>

## 3. Contexto de ingeniería
<!-- Cómo se escribe y cómo se verifica el código. -->
- Convenciones: <nombres, formato, patrones del proyecto que difieren de lo estándar>
- Calidad: <accesibilidad, rendimiento, seguridad con criterios medibles>
- Verificación: <qué debe ejecutarse o revisarse antes de dar algo por terminado>
- Terminado significa: <lista corta y verificable>

## 4. Contexto de negocio
<!-- El dominio: lo que no está en el código. -->
- Usuarios: <quién usa qué, en qué dispositivo y contexto>
- Glosario: <términos del dominio y su significado exacto>
- Reglas de negocio: <reglas que el código debe respetar>
- Tono de los textos: <idioma, variante, registro, formatos de moneda y fecha>

## 5. Contexto operativo
<!-- Cómo trabajamos con Claude en este repositorio. -->
- Forma de trabajo: <cuándo planificar, tamaño de los cambios, cómo reportar>
- Git: <ramas, mensajes de commit, qué nunca hacer>
- Límites: <archivos que no se tocan, acciones que requieren aprobación>
- Al compactar: <qué debe conservarse siempre en el resumen>
