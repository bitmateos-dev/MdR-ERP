# Aceptación RC22 — Flujo operativo integral

## Flujo validado

Reserva confirmada → mesa reservada → cliente sentado → cuenta abierta → comanda a cocina → preparación → listo → servido → cobro → caja → inventario → reserva finalizada → limpieza → mesa libre.

## Controles

- No permite doble cobro.
- El inventario se consume una sola vez.
- Caja registra una sola venta.
- La mesa conserva estados coherentes.
- La reserva queda vinculada al pedido final.
- El estado original se restaura al finalizar la prueba.
