(function (global) {
    'use strict';

    function code(items) {
        const year = new Date().getFullYear();
        const max = items.reduce((current, item) => {
            return Math.max(current, Number(String(item.codigo || '').split('-').pop()) || 0);
        }, 0);
        return `REC-${year}-${String(max + 1).padStart(6, '0')}`;
    }

    function pendingOrders() {
        return (global.PedidoService?.getAll?.() || []).filter(order => {
            return ['enviado', 'recibido_parcial'].includes(order.estado)
                && (order.lineas || []).some(line => {
                    return Number(line.cantidadPendiente ?? (Number(line.cantidad || 0) - Number(line.cantidadRecibida || 0))) > 0;
                });
        });
    }

    function snapshot() {
        return {
            products: global.ProductosRepository?.getAll?.() || [],
            orders: global.PedidoRepository?.getAll?.() || [],
            receipts: global.RecepcionRepository?.getAll?.() || [],
            movements: global.MovimientoInventarioRepository?.getAll?.() || []
        };
    }

    function restore(data) {
        global.ProductosRepository?.replaceAll?.(data.products);
        global.PedidoRepository?.replaceAll?.(data.orders);
        global.RecepcionRepository?.replaceAll?.(data.receipts);
        global.MovimientoInventarioRepository?.replaceAll?.(data.movements);
    }

    global.RecepcionService = {
        getAll() {
            return global.RecepcionRepository?.getAll?.() || [];
        },

        getPendingOrders: pendingOrders,

        receive({ pedidoId, fechaRecepcion, usuario, observaciones, lineas }) {
            const order = global.PedidoService?.getById?.(pedidoId);
            if (!order) return { ok: false, message: 'Pedido no encontrado.' };
            if (!['enviado', 'recibido_parcial'].includes(order.estado)) {
                return { ok: false, message: 'El pedido no está disponible para recepción.' };
            }

            const inputs = Array.isArray(lineas) ? lineas : [];
            const quantities = new Map(inputs.map(input => [String(input.lineaId), Number(input.cantidadRecibida || 0)]));
            const invalid = inputs.some(input => !Number.isFinite(Number(input.cantidadRecibida)) || Number(input.cantidadRecibida) < 0);
            if (invalid) return { ok: false, message: 'Las cantidades recibidas no son válidas.' };

            const backup = snapshot();

            try {
                const received = [];
                const updatedLines = (order.lineas || []).map(line => {
                    const previous = Number(line.cantidadRecibida || 0);
                    const ordered = Number(line.cantidad || 0);
                    const pending = Math.max(0, ordered - previous);
                    const requested = quantities.get(String(line.id)) || 0;

                    if (requested > pending) {
                        throw new Error(`La recepción de ${line.productoNombre} supera la cantidad pendiente.`);
                    }

                    const quantity = Math.max(0, requested);
                    if (quantity > 0) {
                        const product = global.ProductosService?.getById?.(line.productoId);
                        if (!product) throw new Error(`No se encontró el producto ${line.productoNombre}.`);

                        const movementResult = global.InventarioService?.addStock?.(
                            line.productoId,
                            quantity,
                            {
                                precioCompra: Number(line.precioUnitario || product.precioCompra || 0),
                                documento: order.codigo,
                                documentoId: order.id,
                                proveedorId: order.proveedorId,
                                proveedorNombre: order.proveedorNombre,
                                sucursal: order.sucursal,
                                usuario,
                                observaciones: String(observaciones || `Recepción del pedido ${order.codigo}`).trim()
                            }
                        );
                        if (!movementResult?.ok) {
                            throw new Error(movementResult?.message || 'No se pudo actualizar el inventario.');
                        }

                        received.push({ ...line, cantidadRecibidaAhora: quantity });
                    }

                    const totalReceived = previous + quantity;
                    return {
                        ...line,
                        cantidadRecibida: totalReceived,
                        cantidadPendiente: Math.max(0, ordered - totalReceived)
                    };
                });

                if (!received.length) return { ok: false, message: 'Indica al menos una cantidad recibida.' };

                const fullyReceived = updatedLines.every(line => Number(line.cantidadPendiente || 0) <= 0);
                const orderResult = global.PedidoService.update(order.id, {
                    ...order,
                    lineas: updatedLines,
                    estado: fullyReceived ? 'recibido' : 'recibido_parcial'
                });
                if (!orderResult.ok) throw new Error(orderResult.message || 'No se pudo actualizar el pedido.');

                const receipt = {
                    id: global.crypto?.randomUUID?.() || `rec-${Date.now()}`,
                    codigo: code(this.getAll()),
                    pedidoId: order.id,
                    pedidoCodigo: order.codigo,
                    proveedorId: order.proveedorId,
                    proveedorNombre: order.proveedorNombre,
                    fechaRecepcion: fechaRecepcion || new Date().toISOString().slice(0, 10),
                    usuario: usuario || 'Sistema',
                    observaciones: String(observaciones || '').trim(),
                    lineas: received,
                    estado: fullyReceived ? 'completa' : 'parcial',
                    fechaCreacion: new Date().toISOString()
                };

                global.RecepcionRepository.create(receipt);
                global.CRMEventBus?.emit?.('purchase:goods-received', {
                    recepcion: receipt,
                    pedido: orderResult.pedido
                });

                return { ok: true, recepcion: receipt, pedido: orderResult.pedido };
            } catch (error) {
                restore(backup);
                console.error('[RecepcionService] Recepción revertida:', error);
                return { ok: false, message: error.message || 'No se pudo completar la recepción.' };
            }
        }
    };
})(window);
