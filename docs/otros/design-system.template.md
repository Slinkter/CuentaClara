# Design System de TurnoYa · definición para HU-05 y HU-06
Se escribe antes de programar. Responde cada pregunta guía; borra las preguntas al terminar.

## 1. Inventario: lo que ya existe
- ¿Qué tokens y componentes hay en `styles/`?
- ¿Qué estilos están repetidos en el `<style>` de varias páginas?
- ¿Qué necesita la agenda (wireframe `03-agenda-tablet.png`) que hoy no existe?

## 2. Flujos de usuario
Una tabla por flujo: paso · lo que hace la persona · pantalla y zona · componentes · estados posibles.
- Don Raúl · revisar el día (HU-05)
- Don Raúl · bloquear un horario (HU-06)
- Camila · reservar: ¿qué cambia por HU-06?

## 3. Layouts
- ¿Qué primitivas de layout necesitas (apilar, en línea, dos columnas)?
- ¿Desde qué ancho la agenda pasa a dos columnas? ¿Qué pasa en celular?

## 4. Componentes
Tabla: componente · nuevo / movido / existente · uso en HU-05/06.
- ¿Qué componentes de negocio vendrán después (Sesión 5) y qué clases van a usar?

## 5. Design tokens nuevos
Tabla: capa · token · valor claro · para qué. Recuerda: cada semántico nuevo también en tema oscuro.

## 6. Estados de UI
Matriz: elemento × default, hover, focus, seleccionado, deshabilitado, cargando, vacío, error.

## 7. Reglas de accesibilidad y responsividad
- ¿Cómo se entiende el estado de un turno sin ver colores?
- ¿Qué se anuncia a lectores de pantalla y con qué rol?
- ¿Dónde va el foco al elegir un turno?
- ¿En qué tamaños se prueba?
