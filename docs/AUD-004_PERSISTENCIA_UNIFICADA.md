# AUD-004 — Persistencia unificada

## Objetivo
Centralizar la lectura, escritura y eliminación de datos persistentes mediante `CRMStorage`.

## Cambios
- Se incorpora una única fachada de persistencia en `storage.js`.
- `StorageManager` delega todas sus operaciones en `CRMStorage`.
- Servicios, repositorios, componentes y módulos activos dejan de acceder directamente a `localStorage`.
- Se añaden manejo uniforme de errores, eventos de cambio, métricas y diagnóstico.
- Se preservan todas las claves existentes; no hay migración destructiva de datos.

## Compatibilidad
El adaptador físico sigue siendo `localStorage` durante la etapa local. La fachada permite sustituirlo posteriormente por IndexedDB o una API sin modificar cada módulo.

## Criterios de aceptación
- Todos los scripts cargados por `index.html` usan `CRMStorage` o `StorageManager`.
- Los únicos accesos directos permitidos son internos a la propia fachada.
- Las claves existentes continúan siendo legibles.
- La sintaxis JavaScript y las rutas de scripts son válidas.
