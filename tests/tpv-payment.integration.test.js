(function (global) {
    'use strict';

    function assert(condition, message) {
        if (!condition) throw new Error(message);
    }

    global.runTPVPaymentIntegrationTests = function () {
        const originalData = global.structuredClone ? global.structuredClone(global.CRM_DATA) : JSON.parse(JSON.stringify(global.CRM_DATA));
        const originalSave = global.StorageManager?.save;
        const originalConsume = global.InventarioService?.consumeOrder;
        const results = [];
        try {
            global.StorageManager.save = () => true;
            global.CRM_DATA.caja = { sesiones: [], movimientos: [] };
            global.CRM_DATA.pedidos = [];
            global.CRM_DATA.tpvCuentas = [];

            let result = global.CajaService.openSession({ sucursal: 'plazaviva', fondoInicial: 1000, usuario: 'Test' });
            assert(result.ok, 'Debe abrir la caja.');
            results.push('Caja abierta');

            global.InventarioService.consumeOrder = () => ({ ok: true, warnings: [] });
            result = global.TPVService.completePayment({
                mesa: 'Mesa 1', sucursal: 'plazaviva', usuario: 'Test', method: 'mixto',
                items: [{ id: 1, nombre: 'Plato test', cantidad: 1, precio: 100 }],
                payments: { efectivo: 50, tarjeta: 66 },
                payment: { subtotal: 100, tax: 16, discount: 0, invitation: 0, total: 116, tip: 0, totalCobrado: 116, split: 1, pct: 0 }
            });
            assert(result.ok, 'El cobro debe completarse.');
            assert(global.CajaService.getMovements({ tipo: 'venta' }).length === 1, 'Debe registrar un movimiento de venta.');
            assert(global.CajaService.calculateExpectedCash(result.order ? global.CajaService.getOpen('plazaviva').id : 0) === 1050, 'El efectivo teórico debe considerar solo el efectivo del pago mixto.');
            results.push('Cobro mixto y caja correcta');

            const beforeOrders = global.TPVService.getOrders().length;
            global.InventarioService.consumeOrder = () => ({ ok: false, message: 'Sin stock' });
            result = global.TPVService.completePayment({
                mesa: 'Mesa 2', sucursal: 'plazaviva', usuario: 'Test', method: 'efectivo',
                items: [{ id: 2, nombre: 'Sin stock', cantidad: 1, precio: 80 }],
                payments: { efectivo: 92.8 },
                payment: { subtotal: 80, tax: 12.8, discount: 0, invitation: 0, total: 92.8, tip: 0, totalCobrado: 92.8, split: 1, pct: 0 }
            });
            assert(!result.ok, 'El cobro debe fallar sin stock.');
            assert(global.TPVService.getOrders().length === beforeOrders, 'No debe crear pedido al fallar.');
            assert(global.CajaService.getMovements({ tipo: 'venta' }).length === 1, 'No debe crear una segunda venta al fallar.');
            results.push('Reversión por stock insuficiente');

            return { ok: true, results };
        } finally {
            global.CRM_DATA = originalData;
            if (global.StorageManager) global.StorageManager.save = originalSave;
            if (global.InventarioService) global.InventarioService.consumeOrder = originalConsume;
        }
    };
})(window);
