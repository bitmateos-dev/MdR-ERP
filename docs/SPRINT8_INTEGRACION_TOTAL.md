# Sprint 8 — Integración total

## Flujo conectado

- Una reserva confirmada puede pasar a **Sentados** y abrir directamente el TPV en su mesa y sucursal.
- La cuenta abierta conserva el identificador de la reserva.
- Al cobrar, el ticket queda vinculado a la reserva.
- La reserva cambia automáticamente a **Finalizada**.
- El cliente acumula una visita, gasto y fecha de última visita.
- Caja e inventario mantienen su integración previa.
- El núcleo publica eventos para Dashboard, auditoría, alertas y automatizaciones.

## Eventos principales

- `reservation.created`
- `reservation.updated`
- `reservation.seated`
- `sale.account.saved`
- `sale.completed`
- `inventory.low`

## Registro automático

El sistema conserva las últimas 100 acciones automáticas en `CRM_DATA.automationLog`.
Se puede abrir el registro con `Ctrl + Alt + A`.
