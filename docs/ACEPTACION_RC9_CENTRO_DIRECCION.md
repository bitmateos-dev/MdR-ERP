# MdR ERP 4.0.1 Stable RC9 — Centro de Dirección

## Objetivo
Concentrar en una sola pantalla el estado del restaurante, las alertas accionables, las oportunidades y las tareas del gerente.

## Cambios
- Nuevo servicio `MdRDireccionService` para alertas, oportunidades y tareas persistentes.
- Centro de Dirección rediseñado con métricas accionables.
- Salud del negocio visible mediante indicador 0–100.
- Alertas de stock crítico, agotados, pedidos pendientes, margen bajo y ausencia de ventas.
- Oportunidades derivadas de rentabilidad, ticket promedio e inventario.
- Tareas manuales del gerente con prioridad, completado y eliminación.
- Acciones rápidas hacia Reservas, Inventario, Pedidos, Recepciones, Rentabilidad y Caja.
- Actualización manual del panel sin recargar la aplicación.

## Criterios de aceptación
- El gerente y el administrador acceden al Centro de Dirección al iniciar sesión.
- Las tarjetas navegan al módulo relacionado.
- El botón Actualizar recalcula los indicadores.
- Se pueden crear, completar y eliminar tareas.
- Las tareas persisten al recargar el navegador.
- Los datos usan formato MXN y configuración regional es-MX.
- No existen referencias de scripts rotas.
