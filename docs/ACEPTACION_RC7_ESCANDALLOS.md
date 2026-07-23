# MdR ERP 4.0.1 Stable RC7 — Escandallos

## Objetivo
Estabilizar el alta y edición de platos, el cálculo de costes por receta y la actualización automática de rentabilidad cuando cambia el coste de un producto.

## Criterios de aceptación
- Crear un plato con uno o varios ingredientes.
- Calcular coste de ingredientes, merma, coste por ración, beneficio, margen y Food Cost.
- Usar unidades de consumo con conversión automática desde la unidad de compra.
- Editar, activar, desactivar y eliminar platos.
- Mantener datos tras recargar el navegador.
- Recalcular costes al cambiar el precio o coste medio de un producto.
- No perder eventos tras buscar, filtrar o redibujar la vista.
- IVA de venta configurable para México: 0 %, 8 % y 16 %.

## Prueba recomendada
1. Crear un producto comprado por kilogramo y consumido por gramos con factor 1000.
2. Asignar un coste de compra de $100 por kg.
3. Crear un plato que use 250 g.
4. Verificar un coste de ingrediente de $25.
5. Cambiar el coste del producto a $120 por kg.
6. Volver a Escandallos y verificar un coste de $30.
