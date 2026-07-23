# Auditoría Sprint 9.3 — Base estable

## Alcance

Esta entrega parte de la copia estable aportada por el usuario. No modifica la interfaz ni el comportamiento actual de Proveedores.

## Correcciones realizadas

1. Se eliminó la ruta accidental `src/modules/compras/src/modules/compras/`.
2. `pedidos.service.js` se trasladó a `src/modules/compras/pedidos.service.js`.
3. Se eliminaron cargas duplicadas de `compras.module.js` y `tpv.module.js` en `index.html`.
4. Se fijó el orden de carga de Compras:
   - proveedores.repository.js
   - proveedores.service.js
   - pedidos.repository.js
   - pedidos.service.js
   - compras.module.js
5. Se comprobó la sintaxis de los JavaScript del área de Compras.
6. Se verificó que todos los scripts locales referenciados por `index.html` existen.

## Estado funcional esperado

- Inventario abre correctamente.
- Compras abre correctamente.
- Alta, edición, búsqueda y eliminación de proveedores siguen funcionando.
- La infraestructura de datos de Pedidos queda cargada, pero su interfaz no se activa todavía.

## Próximo paso

Crear `pedidos.module.js` como componente independiente y conectarlo mediante una integración mínima, sin ampliar `compras.module.js` con grandes bloques de código.
