# AUD-006 — InventarioService único

Versión: `4.0.1-stable-rc15`

## Objetivo

Centralizar todas las modificaciones de stock en `src/modules/inventario/inventario.service.js` y retirar la duplicidad existente entre TPV, KDS, Compras e `inventario2.js`.

## Cambios realizados

- `InventarioService` es ahora la única API activa para modificar stock.
- API incorporada:
  - `addStock(productoId, cantidad, opciones)`
  - `removeStock(productoId, cantidad, opciones)`
  - `adjustStock(productoId, stockObjetivo, opciones)`
  - `registerWaste(productoId, cantidad, opciones)`
  - `consumeOrder(pedido, opciones)`
- Las recepciones de Compras utilizan `InventarioService.addStock()`.
- TPV utiliza `InventarioService.consumeOrder()` antes de registrar el cobro.
- KDS utiliza el mismo método y evita duplicar consumos mediante `inventarioAplicado`.
- Eliminadas las dos implementaciones heredadas de `tpvReduceStock`.
- El consumo de ventas utiliza los escandallos del Maestro de Platos.
- Los productos de venta directa se descuentan por unidad.
- Una operación con stock insuficiente se revierte completa y no deja movimientos parciales.
- Corregido el orden de carga de scripts: servicio y dependencias se cargan antes del módulo de Inventario.

## Compatibilidad

`inventario2.js` se mantiene temporalmente porque todavía contiene interfaz y funciones heredadas de inventario. Ya no modifica el stock de las ventas. Su retirada completa queda para AUD-007.

## Pruebas

`tests/inventario.service.test.js`

- Entrada de stock.
- Salida de stock.
- Bloqueo de stock negativo.
- Consumo por escandallo.
- Consumo de producto de venta directa.
- Idempotencia: una venta no descuenta dos veces.
- Registro de movimientos.
- Reversión transaccional.
- Persistencia del indicador de inventario aplicado.

Resultado: **9 pruebas superadas**.
