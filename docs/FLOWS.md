# Flujos operativos

## Servicio completo

1. Reserva confirmada.
2. Mesa reservada.
3. Cliente sentado y cuenta abierta.
4. Comanda enviada a cocina.
5. KDS: pendiente → preparación → lista → servida.
6. TPV valida caja, pagos e inventario.
7. Caja registra una sola venta.
8. Inventario se consume una sola vez.
9. Reserva queda finalizada.
10. Mesa pasa a limpieza y vuelve a libre.

## Garantías

- No se permite reenviar una comanda activa.
- No se permite cobrar dos veces.
- Los fallos de inventario o caja revierten el cobro.
- Los cambios importantes emiten eventos para desacoplar módulos.
