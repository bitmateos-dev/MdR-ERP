# MdR ERP 4.0.1 Stable RC6 — Maestro de Productos

## Objetivo
Estabilizar el catálogo maestro compartido por Compras, Inventario y Escandallos.

## Cambios
- Eventos aislados dentro del módulo Productos.
- Modal persistente: ya no se destruye la vista completa al abrir o guardar.
- Actualización parcial de tabla, estadísticas y contador.
- Unidades de compra y consumo separadas.
- Factor de conversión configurable.
- IVA México: 0 %, 8 % y 16 %.
- Marca, código de barras y punto de reposición.
- Validación de duplicados por nombre/familia y código de barras.
- Auditoría y evento `products:changed`.
- Compatibilidad conservada con `unidad` y `precioCompra` para Compras e Inventario.

## Pruebas estáticas realizadas
- Sintaxis JavaScript validada con Node.js.
- Referencias de scripts comprobadas en index.html.
- Integraciones existentes con Compras e Inventario revisadas por nombres de campo.

## Pruebas manuales recomendadas
1. Crear dos productos.
2. Intentar duplicar nombre/familia y código de barras.
3. Editar precio, unidades y proveedor.
4. Desactivar y reactivar.
5. Buscar y filtrar.
6. Recargar y confirmar persistencia.
7. Seleccionar el producto desde un pedido de compra.
8. Crear un movimiento desde Inventario.
