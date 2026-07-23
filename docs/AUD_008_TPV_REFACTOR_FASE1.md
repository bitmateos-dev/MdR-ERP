# AUD-008 — Refactor TPV, fase 1

## Objetivo
Extraer la persistencia y la coordinación de negocio de `tpv.js` sin cambiar todavía su interfaz visual.

## Archivos nuevos
- `src/modules/tpv/tpv.repository.js`
- `src/modules/tpv/tpv.service.js`

## Resultado
- Cuentas abiertas y pedidos pasan por `TPVRepository`.
- Guardar cuenta, enviar a cocina y cobrar pasan por `TPVService`.
- El cobro valida Caja, descuenta Inventario, registra pedido, registra movimiento de Caja y cierra la cuenta.
- Ante cualquier error se restauran cuentas, pedidos, caja, productos y movimientos de inventario.

## Pendiente
- Sustituir eventos inline por eventos delegados.
- Separar vista y ticket.
- Retirar gradualmente el archivo raíz `tpv.js`.
