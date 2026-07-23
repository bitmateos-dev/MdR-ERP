# AUD-008 — Estabilización de Caja

Versión: `4.0.1-stable-rc18`

## Cambios

- Caja utiliza `CajaRepository` y `CajaService` como fuente única.
- La interfaz deja de calcular importes desde `CRM_DATA`.
- Los pagos mixtos contabilizan correctamente el efectivo real.
- Las propinas se separan de la venta neta.
- Se añade resumen de sesión con ventas, propinas, cobros por método, entradas, salidas y efectivo teórico.
- Las ventas son idempotentes por pedido.
- Los pagos incoherentes se rechazan.
- El cierre conserva el resumen económico y calcula la diferencia de arqueo.
- Los movimientos manuales quedan auditados con usuario y fecha.

## Criterios validados

- Apertura única por sucursal.
- Venta mixta.
- Propinas separadas.
- Entrada y retiro manual.
- Efectivo teórico correcto.
- Cierre y diferencia.
- Bloqueo de movimientos tras el cierre.
- Rechazo de pagos cuya suma no coincide con el total cobrado.
