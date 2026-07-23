# MdR ERP 4.0.1 Stable RC5 — Inventario

## Alcance
- Entradas manuales.
- Salidas manuales.
- Mermas.
- Ajustes positivos.
- Prevención de stock negativo.
- Historial y trazabilidad.
- Persistencia mediante los repositorios existentes.
- Integración con recepciones de compras.

## Cambios técnicos
- Nuevo `inventario.service.js` como única capa para modificar existencias.
- Actualización de producto y registro de movimiento tratados como una operación con reversión automática.
- Emisión de `inventory:stock-updated` para futuras integraciones.
- El módulo visual ya no modifica productos ni movimientos directamente.

## Checklist de aceptación
- [ ] Abrir Inventario.
- [ ] Registrar una entrada.
- [ ] Registrar una salida.
- [ ] Registrar una merma.
- [ ] Impedir una salida superior al stock.
- [ ] Consultar historial general.
- [ ] Consultar historial por producto.
- [ ] Recargar y confirmar persistencia.
- [ ] Recibir un pedido y comprobar la entrada automática.
