# AUD-007 — Refactor del TPV, fase 2

## Objetivo
Separar la lógica de caja y tickets del archivo legado `tpv.js` y reforzar el cobro transaccional.

## Archivos nuevos
- `src/modules/caja/caja.repository.js`
- `src/modules/caja/caja.service.js`
- `src/modules/tpv/ticket.service.js`
- `tests/tpv-payment.integration.test.js`

## Archivos modificados
- `src/modules/tpv/tpv.service.js`
- `tpv.js`
- `caja.js`
- `index.html`
- `VERSION`
- `CHANGELOG.md`

## Resultado
- La interfaz del TPV ya no genera ni imprime tickets por sí sola.
- El TPV usa `CajaService` para validar caja abierta y registrar ventas.
- Los pagos mixtos registran su desglose, permitiendo calcular el efectivo teórico correctamente.
- Apertura, movimientos manuales y cierre de caja usan servicios centralizados.
- El flujo conserva reversión de pedidos, cuentas, caja, productos y movimientos si falla el inventario o la caja.

## Pendiente
- Separar eventos inline del TPV.
- Migrar el render completo de `tpv.js` a `src/modules/tpv/`.
- Retirar el alias temporal `CashRegister` cuando no queden consumidores heredados.
