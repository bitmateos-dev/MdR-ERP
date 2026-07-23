(function (global) {
    'use strict';

    const round = value => Number(Number(value || 0).toFixed(2));
    const today = () => new Date().toLocaleDateString('en-CA');
    const time = () => new Date().toTimeString().slice(0, 5);
    const nowIso = () => new Date().toISOString();
    const PAYMENT_METHODS = ['efectivo', 'tarjeta', 'transferencia', 'bizum', 'otros'];

    function repository() {
        if (!global.CajaRepository) throw new Error('CajaRepository no está disponible.');
        return global.CajaRepository;
    }

    function normalizePayments(order = {}) {
        const totalCollected = round(order.totalCobrado ?? (Number(order.total || 0) + Number(order.propina || 0)));
        const raw = order.pagos && typeof order.pagos === 'object' ? order.pagos : {};
        const payments = {};
        PAYMENT_METHODS.forEach(method => {
            const value = round(Math.max(0, Number(raw[method] || 0)));
            if (value > 0) payments[method] = value;
        });
        if (!Object.keys(payments).length) {
            const method = PAYMENT_METHODS.includes(order.metodoPago) ? order.metodoPago : 'efectivo';
            payments[method] = totalCollected;
        }
        const paymentTotal = round(Object.values(payments).reduce((sum, value) => sum + Number(value || 0), 0));
        if (Math.abs(paymentTotal - totalCollected) > 0.01) {
            throw new Error(`Los pagos (${paymentTotal.toFixed(2)}) no coinciden con el total cobrado (${totalCollected.toFixed(2)}).`);
        }
        return { payments, totalCollected };
    }

    function getSession(sessionId) {
        return repository().getSessions().find(item => String(item.id) === String(sessionId)) || null;
    }

    function getSessionMovements(sessionId) {
        return repository().getMovements().filter(item => String(item.sesionId) === String(sessionId));
    }

    function getSessionSummary(sessionId) {
        const session = getSession(sessionId);
        if (!session) throw new Error('Sesión de caja no encontrada.');
        const movements = getSessionMovements(session.id);
        const sales = movements.filter(item => item.tipo === 'venta');
        const entries = movements.filter(item => item.tipo === 'entrada');
        const withdrawals = movements.filter(item => item.tipo === 'salida');
        const methods = PAYMENT_METHODS.reduce((acc, method) => {
            acc[method] = round(sales.reduce((sum, item) => sum + Number(item.pagos?.[method] || 0), 0));
            return acc;
        }, {});
        const salesNet = round(sales.reduce((sum, item) => sum + Number(item.ventaNeta || 0), 0));
        const tips = round(sales.reduce((sum, item) => sum + Number(item.propina || 0), 0));
        const collected = round(sales.reduce((sum, item) => sum + Number(item.importe || 0), 0));
        const manualEntries = round(entries.reduce((sum, item) => sum + Number(item.importe || 0), 0));
        const manualWithdrawals = round(withdrawals.reduce((sum, item) => sum + Number(item.importe || 0), 0));
        const expectedCash = round(Number(session.fondoInicial || 0) + methods.efectivo + manualEntries - manualWithdrawals);
        return {
            session,
            movements,
            sales,
            salesCount: sales.length,
            salesNet,
            tips,
            collected,
            manualEntries,
            manualWithdrawals,
            methods,
            expectedCash
        };
    }

    function calculateExpectedCash(sessionId) {
        return getSessionSummary(sessionId).expectedCash;
    }

    function openSession(input = {}) {
        const branchId = String(input.sucursal || '').trim();
        if (!branchId) return { ok: false, message: 'La sucursal es obligatoria.' };
        if (repository().getOpenSession(branchId)) return { ok: false, message: 'Ya existe una caja abierta en esta sucursal.' };
        const session = repository().createSession({
            sucursal: branchId,
            estado: 'abierta',
            fondoInicial: round(Math.max(0, Number(input.fondoInicial || 0))),
            fechaApertura: today(),
            horaApertura: time(),
            abiertaEn: nowIso(),
            usuario: String(input.usuario || 'Usuario')
        });
        global.CRMEventBus?.emit?.('cash:session-opened', { sessionId: session.id, sucursal: branchId });
        return { ok: true, session };
    }

    function addManualMovement(input = {}) {
        const branchId = String(input.sucursal || '').trim();
        const session = repository().getOpenSession(branchId);
        if (!session) return { ok: false, message: 'No hay una caja abierta en esta sucursal.' };
        const type = input.tipo === 'salida' ? 'salida' : 'entrada';
        const amount = round(Number(input.importe || 0));
        if (amount <= 0) return { ok: false, message: 'El importe debe ser mayor que cero.' };
        const concept = String(input.concepto || '').trim();
        if (!concept) return { ok: false, message: 'El concepto es obligatorio.' };
        const movement = repository().addMovement({
            sesionId: session.id,
            sucursal: branchId,
            tipo: type,
            categoria: String(input.categoria || (type === 'salida' ? 'retiro' : 'entrada_manual')),
            concepto: concept,
            metodo: 'efectivo',
            importe: amount,
            fecha: today(),
            hora: time(),
            creadoEn: nowIso(),
            usuario: String(input.usuario || 'Usuario')
        });
        global.CRMEventBus?.emit?.('cash:movement-added', { movementId: movement.id, sucursal: branchId, tipo: type });
        return { ok: true, movement };
    }

    function recordSale(order) {
        if (!order?.id) return { ok: false, message: 'El pedido no es válido.' };
        const branchId = String(order.sucursal || 'plazaviva');
        const session = repository().getOpenSession(branchId);
        if (!session) return { ok: false, message: 'Debes abrir la caja antes de cobrar.' };
        if (repository().hasSaleForOrder(order.id)) {
            const existing = repository().getMovements().find(item => item.tipo === 'venta' && String(item.pedidoId) === String(order.id));
            return { ok: true, movement: existing, idempotent: true };
        }
        try {
            const normalized = normalizePayments(order);
            const movement = repository().addMovement({
                sesionId: session.id,
                pedidoId: order.id,
                sucursal: branchId,
                tipo: 'venta',
                concepto: `Venta TPV #${order.id}`,
                metodo: Object.keys(normalized.payments).length > 1 ? 'mixto' : Object.keys(normalized.payments)[0],
                pagos: normalized.payments,
                importe: normalized.totalCollected,
                ventaNeta: round(order.total || 0),
                propina: round(order.propina || 0),
                fecha: order.fecha || today(),
                hora: order.hora || time(),
                creadoEn: order.creadaEn || nowIso(),
                usuario: String(order.usuario || global.crm?.currentUser?.nombre || 'Sistema')
            });
            global.CRMEventBus?.emit?.('cash:sale-recorded', { movementId: movement.id, orderId: order.id, sucursal: branchId });
            return { ok: true, movement };
        } catch (error) {
            return { ok: false, message: error.message || 'No se pudo registrar la venta en caja.' };
        }
    }

    function closeSession(input = {}) {
        const branchId = String(input.sucursal || '').trim();
        const session = repository().getOpenSession(branchId);
        if (!session) return { ok: false, message: 'No hay una caja abierta en esta sucursal.' };
        const summary = getSessionSummary(session.id);
        const real = round(Math.max(0, Number(input.efectivoReal || 0)));
        Object.assign(session, {
            estado: 'cerrada',
            fechaCierre: today(),
            horaCierre: time(),
            cerradaEn: nowIso(),
            efectivoTeorico: summary.expectedCash,
            efectivoReal: real,
            diferencia: round(real - summary.expectedCash),
            ventasNetas: summary.salesNet,
            propinas: summary.tips,
            cobradoTotal: summary.collected,
            cobrosPorMetodo: summary.methods,
            entradasManuales: summary.manualEntries,
            salidasManuales: summary.manualWithdrawals,
            observaciones: String(input.observaciones || '').trim(),
            usuarioCierre: String(input.usuario || 'Usuario')
        });
        repository().updateSession(session);
        global.CRMEventBus?.emit?.('cash:session-closed', { sessionId: session.id, sucursal: branchId, diferencia: session.diferencia });
        return { ok: true, session, summary };
    }

    global.CajaService = {
        paymentMethods: PAYMENT_METHODS.slice(),
        getOpen(branchId) { return repository().getOpenSession(branchId); },
        getSessions(filters = {}) {
            return repository().getSessions().filter(item => !filters.sucursal || item.sucursal === filters.sucursal);
        },
        getMovements(filters = {}) {
            return repository().getMovements().filter(item =>
                (!filters.sucursal || item.sucursal === filters.sucursal) &&
                (!filters.sesionId || String(item.sesionId) === String(filters.sesionId)) &&
                (!filters.tipo || item.tipo === filters.tipo)
            );
        },
        getSessionSummary,
        calculateExpectedCash,
        openSession,
        addManualMovement,
        recordSale,
        closeSession,
        snapshot() { return repository().snapshot(); },
        restore(data) { repository().replaceAll(data || {}); }
    };

    global.CashRegister = {
        ensure() { return repository().ensure(); },
        getOpen(branchId) { return global.CajaService.getOpen(branchId); },
        recordSale(order) { return global.CajaService.recordSale(order).ok; }
    };
})(window);
