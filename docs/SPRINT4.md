# Mesón CRM 2.0 — Sprint 4

## Cambios

- Reportes registrado como módulo de arquitectura 2.0.
- Configuración registrada como módulo y protegida por permisos de administración.
- Servicio de auditoría local para navegación y renderizado de módulos.
- Router desacoplado de las implementaciones de Reportes y Configuración.
- Versión del núcleo actualizada a `2.0.0-sprint.4`.
- Conservación de compatibilidad con los datos de versiones 1.x.

## Estado de migración

Módulos registrados: Dashboard, Clientes, Reservas, Mesas, Inventario, TPV, Cocina, Caja, Reportes y Configuración.

Las áreas Menú, Pedidos, Sucursales, Finanzas y Personal continúan temporalmente en la capa heredada. Esta convivencia es intencionada para evitar regresiones mientras se completa la extracción progresiva.

## Auditoría

`CRMAudit` mantiene hasta 250 eventos en `localStorage`, bajo la clave `meson_crm_audit_v2`. No sustituye una auditoría de servidor, pero prepara el contrato que utilizará el backend futuro.
