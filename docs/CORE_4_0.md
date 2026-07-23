# Mesón CRM — Core 4.0

## Componentes incorporados

- Configuración central versionada (`CRMConfig`).
- Registro persistente y contextual (`CRMLogger`).
- DataStore transaccional con commit y rollback (`CRMDataStore`).
- Servicios de dominio para Clientes, Reservas, TPV, Inventario y Caja (`CRMServices`).
- Componentes reutilizables para tablas y modales (`CRMDataGrid`, `CRMModal`).
- API de salud del núcleo (`CRMCore.health()`).

## Compatibilidad

El Core 4.0 se carga antes de los módulos existentes y conserva las APIs antiguas. Los módulos actuales pueden migrarse progresivamente sin interrumpir el funcionamiento del CRM.

## Flujo transaccional

Las operaciones críticas pueden ejecutarse con `CRMDataStore.transaction(etiqueta, funcion)`. Si se produce un error, el estado vuelve automáticamente a la copia anterior y se registra la incidencia.

## Fase 2 — Integración operativa

- Permisos granulares por acción (`recurso:operación`) y ámbito de sucursal.
- Servicios de dominio con validación, autorización y transacciones.
- Centro global de notificaciones con historial, lectura y limpieza.
- Automatizaciones centrales para ventas, inventario, permisos y errores de módulos.
- Compatibilidad mantenida con los renderizadores y módulos heredados.
