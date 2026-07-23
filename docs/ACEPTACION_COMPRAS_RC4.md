# MdR ERP 4.0.1 Stable RC4 — Aceptación de Compras

## Alcance
- Pedidos de compra.
- Recepciones parciales y completas.
- Actualización de inventario y precio de compra.
- Movimientos de inventario.

## Pruebas de aceptación
1. Crear un pedido con proveedor y dos productos.
2. Guardarlo como borrador.
3. Editarlo y cambiarlo a enviado.
4. Abrir la recepción desde el botón del pedido.
5. Recibir parcialmente una línea.
6. Confirmar que el pedido queda en recepción parcial.
7. Confirmar que aumenta el stock y se registra el movimiento.
8. Recibir el resto.
9. Confirmar que el pedido queda recibido.
10. Confirmar que no puede eliminarse un pedido recibido.

## Seguridad de datos
La recepción utiliza una transacción local: si falla la actualización de productos, pedido, recepción o movimientos, se restauran los datos anteriores.
