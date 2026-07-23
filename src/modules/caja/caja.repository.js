(function (global) {
    'use strict';

    function clone(value) {
        return global.structuredClone ? global.structuredClone(value) : JSON.parse(JSON.stringify(value));
    }

    function ensure() {
        if (!global.CRM_DATA) throw new Error('CRM_DATA no está disponible.');
        if (!global.CRM_DATA.caja) global.CRM_DATA.caja = { sesiones: [], movimientos: [] };
        if (!Array.isArray(global.CRM_DATA.caja.sesiones)) global.CRM_DATA.caja.sesiones = [];
        if (!Array.isArray(global.CRM_DATA.caja.movimientos)) global.CRM_DATA.caja.movimientos = [];
        return global.CRM_DATA.caja;
    }

    function persist() {
        if (!global.StorageManager?.save?.()) throw new Error('No se pudo guardar la caja.');
    }

    function nextId(collection) {
        return Math.max(...collection.map(item => Number(item.id) || 0), 0) + 1;
    }

    global.CajaRepository = {
        ensure,
        getSessions() { return ensure().sesiones; },
        getMovements() { return ensure().movimientos; },
        getOpenSession(branchId) {
            return this.getSessions().find(session => session.sucursal === branchId && session.estado === 'abierta') || null;
        },
        createSession(session) {
            const sessions = this.getSessions();
            const record = { ...session, id: session.id || nextId(sessions) };
            sessions.push(record);
            persist();
            return record;
        },
        updateSession(session) {
            const sessions = this.getSessions();
            const index = sessions.findIndex(item => String(item.id) === String(session.id));
            if (index < 0) throw new Error('Sesión de caja no encontrada.');
            sessions[index] = session;
            persist();
            return session;
        },
        addMovement(movement) {
            const movements = this.getMovements();
            const record = { ...movement, id: movement.id || nextId(movements) };
            movements.push(record);
            persist();
            return record;
        },
        hasSaleForOrder(orderId) {
            return this.getMovements().some(movement => movement.tipo === 'venta' && String(movement.pedidoId) === String(orderId));
        },
        replaceAll(data = {}) {
            const caja = ensure();
            caja.sesiones = clone(data.sesiones || []);
            caja.movimientos = clone(data.movimientos || []);
            persist();
        },
        snapshot() {
            const caja = ensure();
            return clone(caja);
        }
    };
})(window);
