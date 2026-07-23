(function (global) {
    'use strict';

    function assert(condition, message) {
        if (!condition) throw new Error(message);
    }

    global.runCajaIntegrationTests = function () {
        const originalData = global.structuredClone ? global.structuredClone(global.CRM_DATA) : JSON.parse(JSON.stringify(global.CRM_DATA));
        const originalSave = global.StorageManager?.save;
        const results = [];
        try {
            global.StorageManager.save = () => true;
            global.CRM_DATA.caja = { sesiones: [], movimientos: [] };

            let result = global.CajaService.openSession({ sucursal: 'plazaviva', fondoInicial: 500, usuario: 'QA' });
            assert(result.ok, 'Debe abrir una sesión de caja.');
            assert(!global.CajaService.openSession({ sucursal: 'plazaviva', fondoInicial: 0 }).ok, 'No debe permitir dos cajas abiertas.');
            results.push('Apertura única por sucursal');

            result = global.CajaService.recordSale({
                id: 1001,
                sucursal: 'plazaviva',
                total: 200,
                propina: 20,
                totalCobrado: 220,
                metodoPago: 'mixto',
                pagos: { efectivo: 70, tarjeta: 150 },
                usuario: 'QA'
            });
            assert(result.ok, 'Debe registrar una venta mixta.');
            assert(global.CajaService.recordSale({ id: 1001, sucursal: 'plazaviva', total: 200, propina: 20, totalCobrado: 220, pagos: { efectivo: 70, tarjeta: 150 } }).idempotent, 'La venta duplicada debe ser idempotente.');
            results.push('Venta mixta e idempotencia');

            result = global.CajaService.addManualMovement({ sucursal: 'plazaviva', tipo: 'entrada', importe: 30, concepto: 'Cambio añadido', usuario: 'QA' });
            assert(result.ok, 'Debe registrar una entrada manual.');
            result = global.CajaService.addManualMovement({ sucursal: 'plazaviva', tipo: 'salida', importe: 40, concepto: 'Retiro', usuario: 'QA' });
            assert(result.ok, 'Debe registrar una salida manual.');
            results.push('Movimientos manuales auditados');

            const open = global.CajaService.getOpen('plazaviva');
            const summary = global.CajaService.getSessionSummary(open.id);
            assert(summary.salesNet === 200, 'La venta neta debe excluir la propina.');
            assert(summary.tips === 20, 'La propina debe informarse por separado.');
            assert(summary.methods.efectivo === 70, 'Debe contabilizar el efectivo del pago mixto.');
            assert(summary.methods.tarjeta === 150, 'Debe contabilizar la tarjeta del pago mixto.');
            assert(summary.expectedCash === 560, 'El efectivo teórico debe ser fondo + efectivo + entradas - salidas.');
            results.push('Resumen y efectivo teórico correctos');

            result = global.CajaService.closeSession({ sucursal: 'plazaviva', efectivoReal: 555, observaciones: 'Faltan 5', usuario: 'QA' });
            assert(result.ok, 'Debe cerrar la caja.');
            assert(result.session.diferencia === -5, 'Debe calcular la diferencia del arqueo.');
            assert(result.session.propinas === 20, 'El cierre debe conservar las propinas.');
            assert(!global.CajaService.addManualMovement({ sucursal: 'plazaviva', tipo: 'entrada', importe: 10, concepto: 'No permitido' }).ok, 'No debe aceptar movimientos con caja cerrada.');
            results.push('Cierre, diferencia y bloqueo posterior');

            result = global.CajaService.recordSale({ id: 1002, sucursal: 'plazaviva', total: 50, totalCobrado: 60, pagos: { efectivo: 50 } });
            assert(!result.ok, 'Debe rechazar pagos cuya suma no coincide con el cobrado.');
            results.push('Validación de pagos incoherentes');

            return { ok: true, results };
        } finally {
            global.CRM_DATA = originalData;
            if (global.StorageManager) global.StorageManager.save = originalSave;
        }
    };
})(window);
