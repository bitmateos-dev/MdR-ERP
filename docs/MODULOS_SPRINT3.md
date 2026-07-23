# Mesón CRM 2.0 — Sprint 3

## Áreas migradas

- TPV
- Cocina KDS
- Caja
- Inventario

Las cuatro áreas se registran ahora en `CRMModules` y el router solo invoca el contrato común del módulo. La implementación operativa existente se conserva como capa de compatibilidad durante la migración progresiva.

## Ciclo de vida ampliado

El registro de módulos incorpora:

- `beforeRender(context)`
- `render(context)`
- `afterRender(context)`
- `beforeLeave(context)`
- `afterLeave(context)`

Esto permite preparar datos antes de pintar una vista, conectar eventos tras insertarla en el DOM y liberar recursos al abandonarla.

## Compatibilidad

Los datos de versiones anteriores siguen almacenándose mediante `StorageManager`. No se cambia el esquema de clientes, reservas, pedidos, caja o inventario.

## Deuda técnica pendiente

Las operaciones internas de TPV, Cocina y Caja aún amplían temporalmente `MesonCRM.prototype`. En el Sprint 4 podrán trasladarse a controladores/servicios propios sin afectar al router.
