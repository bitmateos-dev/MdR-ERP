(function (global) {
    'use strict';

    function repository() {
        if (!global.MovimientoInventarioRepository) {
            throw new Error('MovimientoInventarioRepository no está disponible.');
        }
        return global.MovimientoInventarioRepository;
    }

    function register(input = {}) {
        const cantidad = Number(input.cantidad || 0);
        if (!input.productoId || !Number.isFinite(cantidad) || cantidad === 0) {
            return { ok: false, message: 'El producto y una cantidad distinta de cero son obligatorios.' };
        }

        const movement = {
            id: global.crypto?.randomUUID?.() || `mov-${Date.now()}-${Math.random()}`,
            tipo: String(input.tipo || (cantidad > 0 ? 'entrada' : 'salida')),
            productoId: String(input.productoId),
            productoNombre: String(input.productoNombre || ''),
            cantidad,
            unidad: String(input.unidad || 'unidad'),
            stockAnterior: Number(input.stockAnterior || 0),
            stockPosterior: Number(input.stockPosterior || 0),
            documento: String(input.documento || ''),
            documentoId: String(input.documentoId || ''),
            proveedorId: String(input.proveedorId || ''),
            proveedorNombre: String(input.proveedorNombre || ''),
            sucursal: String(input.sucursal || 'todas'),
            usuario: String(input.usuario || 'Sistema'),
            observaciones: String(input.observaciones || ''),
            fecha: input.fecha || new Date().toISOString()
        };

        repository().create(movement);
        global.CRMEventBus?.emit('inventory:movement-created', movement);
        return { ok: true, movement };
    }

    global.MovimientoInventarioService = {
        getAll() {
            return repository().getAll().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
        },
        getByProduct(productId) {
            return repository().getByProduct(productId).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
        },
        register,
        registerEntry(input) {
            return register({ ...input, tipo: 'entrada', cantidad: Math.abs(Number(input.cantidad || 0)) });
        },
        registerExit(input) {
            return register({ ...input, tipo: input.tipo || 'salida', cantidad: -Math.abs(Number(input.cantidad || 0)) });
        }
    };
})(window);
