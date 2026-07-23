# MdR ERP 4.0.1 Stable RC1 — Personal

## BUG-001

**Problema:** el botón «Nuevo empleado» no mostraba el formulario de alta.

## Causa raíz

El módulo reutilizaba la clase global `.modal-overlay`, cuya visibilidad depende de la clase `.active`, pero el HTML del módulo únicamente retiraba el atributo `hidden`. Además, enlazaba eventos sobre todos los elementos `[data-action]` de la aplicación y reconstruía por completo el contenido del módulo después de cada acción.

## Cambios

- Modal propio de Personal mediante `.personal-modal-overlay` y atributo `hidden`.
- Eventos delegados y limitados a `#personalRoot`.
- El alta y la edición no reconstruyen toda la pantalla.
- Actualización independiente de tabla e indicadores.
- Alta, edición, activación y desactivación mediante `PersonalService`.
- Persistencia con `PersonalRepository` y `localStorage`.
- Generación de identificadores segura mediante `window.crypto` con alternativa.
- Búsqueda y filtros sin perder eventos.

## Validación técnica

- Sintaxis validada con `node --check` en:
  - `personal.module.js`
  - `personal.service.js`
  - `personal.repository.js`
- Rutas del módulo presentes en `index.html`.

## Prueba manual recomendada

1. Entrar como administrador o gerente.
2. Abrir **Personal**.
3. Pulsar **Nuevo empleado**.
4. Crear un empleado.
5. Editarlo.
6. Desactivarlo y reactivarlo.
7. Recargar la aplicación y comprobar la persistencia.
