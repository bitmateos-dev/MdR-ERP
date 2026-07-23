# Auditoría de calidad — Mesón CRM 2.0

## Resultado

La aplicación conserva una arquitectura híbrida: el registro modular y los servicios 2.0 conviven con un `app.js` heredado de gran tamaño. La base es funcional, pero la migración todavía no está terminada.

## Hallazgos críticos corregidos

1. **Métodos duplicados en `app.js`**: `nuevoProducto`, `verProducto` y `editarProducto` estaban definidos dos veces. JavaScript conservaba únicamente la última implementación, dejando código muerto y comportamiento ambiguo.
2. **Persistencia incompleta en inventario**: crear, editar o eliminar productos modificaba `CRM_DATA`, pero no garantizaba el guardado inmediato. Ahora las tres operaciones persisten y emiten eventos.
3. **Permisos incompletos en inventario**: se añadieron comprobaciones para crear, editar y eliminar.
4. **Toast con HTML no escapado**: los mensajes se insertaban mediante `innerHTML`. Ahora se construyen con nodos DOM y `textContent`.
5. **Ciclo de vida de módulos frágil**: un error en un hook podía interrumpir navegación sin información estructurada. Ahora se captura, registra y emite `module:error`.
6. **Moneda incoherente**: formularios de inventario mostraban dólares. Se normalizó a euros.
7. **Código muerto**: se eliminó el esqueleto global `InventoryManager` no utilizado.

## Deuda técnica pendiente

- `app.js` sigue siendo el principal riesgo de mantenimiento y debe dividirse por dominios.
- Hay numerosos manejadores `onclick` en HTML generado; conviene migrarlos a delegación de eventos.
- Las plantillas interpolan datos directamente en HTML. Debe añadirse una estrategia común de escape/sanitización.
- Las credenciales de demostración siguen en frontend; no son aptas para producción.
- Faltan pruebas automatizadas de navegación, CRUD y persistencia.
- Los módulos actuales son en parte adaptadores de métodos legacy, no implementaciones totalmente independientes.

## Prioridad recomendada

1. Extraer Inventario y Clientes completamente de `app.js`.
2. Crear una utilidad segura de plantillas y eliminar HTML en línea no controlado.
3. Añadir pruebas de humo con navegador para login, navegación y CRUD.
4. Sustituir credenciales frontend por backend y sesiones seguras antes de uso real.
