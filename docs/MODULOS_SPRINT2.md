# Mesón CRM 2.0 — Sprint 2

## Módulos migrados

- Dashboard
- Clientes
- Reservas
- Mesas

## Contrato de módulo

Cada módulo se registra mediante `CRMModules.register(nombre, modulo)` y expone como mínimo `render(context)`.
Opcionalmente puede implementar `beforeRender(context)` y `afterRender(context)`.

El router ya no conoce la implementación interna de estas cuatro vistas. Solo solicita al registro de módulos que las renderice.

## Compatibilidad

La lógica compleja de Clientes, Reservas y Mesas se conserva temporalmente en métodos `*Legacy` de `MesonCRM`. Esta capa anticorrupción permite migrar gradualmente acciones y formularios sin romper los flujos existentes. En el siguiente sprint las acciones CRUD pasarán a controladores/servicios propios.

## Flujo

`Router -> ModuleRegistry -> módulo -> servicio/compatibilidad -> HTML`
