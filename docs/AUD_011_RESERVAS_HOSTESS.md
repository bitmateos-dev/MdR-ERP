# AUD-011 — Reservas y Hostess

## Objetivo
Centralizar el ciclo de vida de las reservas y sincronizarlo con el mapa de mesas y el TPV.

## Flujo
Pendiente → Confirmada → Sentados → Finalizada.
También se permiten Cancelada y No presentado desde los estados previos correspondientes.

## Integración
- Reserva confirmada para hoy con mesa asignada: mesa `reservada`.
- Cliente sentado: mesa `ocupada` y apertura del TPV vinculada a la reserva.
- Cancelación/no presentado: libera la mesa si estaba reservada.
- Cobro: finaliza la reserva y conserva el pedido asociado.

## Pruebas
`tests/reservas-mesas.integration.test.js` valida reserva, ocupación, transición inválida y finalización.
