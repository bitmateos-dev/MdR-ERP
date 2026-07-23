# AUD-009 — KDS y comandas

## Objetivo
Unificar el ciclo de vida de las comandas y evitar reenvíos, cobros o consumos de inventario duplicados.

## Cambios
- Nuevo `KDSService` como único responsable de estados de cocina.
- Ciclo permitido: pendiente → en preparación → listo → servido → pagado.
- Bloqueo de transiciones inválidas y de comandas ya cerradas.
- Bloqueo de reenvío de una cuenta con comanda activa.
- TPV y Comandero crean comandas mediante `TPVService`.
- KDS cobra comandas existentes mediante `TPVService.payExistingOrder()`.
- El cobro actualiza la comanda original; no crea un pedido duplicado.
- Inventario y caja se registran una sola vez.
- KDS Pro delega cambios de estado, prioridad y servicio en `KDSService`.

## Pruebas
- Reenvío duplicado bloqueado.
- Ciclo completo de estados validado.
- Cobro único.
- Inventario consumido una sola vez.
- Segundo cobro rechazado.
