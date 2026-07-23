# Sprint 9.6 — Recepción de Mercancía

## Incluye
- Recepciones totales y parciales.
- Actualización de cantidades recibidas y pendientes del pedido.
- Cambio automático del estado del pedido.
- Incremento automático del stock del Maestro de Productos.
- Actualización del último precio de compra.
- Historial de recepciones.
- Movimientos de inventario con trazabilidad.

## Prueba recomendada
1. Crear proveedor y producto.
2. Crear pedido y cambiarlo a `Enviado`.
3. Abrir Recepción de Mercancía.
4. Recibir una cantidad parcial.
5. Comprobar estado `Recepción parcial` y stock incrementado.
6. Recibir la cantidad pendiente.
7. Comprobar estado `Recibido`.
