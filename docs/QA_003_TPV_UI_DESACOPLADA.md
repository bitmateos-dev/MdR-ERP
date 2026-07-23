# QA-003 — TPV UI desacoplada

## Objetivo
Reducir el acoplamiento de `tpv.js` con el estado global sin cambiar la experiencia del usuario.

## Cambios
- Cero referencias directas a `CRM_DATA` en `tpv.js`.
- Totales calculados por `TPVService`.
- Cuentas abiertas consultadas por `TPVService`.
- Mesas disponibles consultadas mediante `TPVService` y `MesaService`.
- Nueva prueba de regresión integrada en Centro de Calidad.

## Pendiente
- Sustituir eventos inline por delegación de eventos.
- Extraer lectura del DOM del flujo de pago a un controlador de UI.
