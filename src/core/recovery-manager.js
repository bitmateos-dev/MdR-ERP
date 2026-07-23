(function (global) {
    'use strict';
    const clone = value => global.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
    const KEY = 'meson_crm_recovery_points';

    const readPoints = () => {
        try { return global.CRMStorage.get(KEY, []); }
        catch (_) { return []; }
    };
    const savePoints = points => global.CRMStorage.set(KEY, points.slice(0, 5));

    const validate = payload => {
        const errors = [];
        if (!payload || typeof payload !== 'object') errors.push('El archivo no contiene un objeto válido.');
        if (payload?.format !== 'meson-crm-backup') errors.push('Formato de copia no reconocido.');
        if (!payload?.data || typeof payload.data !== 'object') errors.push('La copia no contiene datos.');
        const data = payload?.data || {};
        ['clientes', 'reservas', 'pedidos', 'inventario', 'sucursales'].forEach(key => {
            if (data[key] != null && !Array.isArray(data[key])) errors.push(`${key} debe ser una lista.`);
        });
        return { ok: errors.length === 0, errors };
    };

    global.CRMRecovery = {
        validate,
        createPoint(label = 'Punto manual') {
            const point = { id: `rp_${Date.now()}`, label, at: new Date().toISOString(), version: global.MESON_CRM_VERSION, data: clone(global.CRM_DATA || {}) };
            const points = readPoints();
            points.unshift(point);
            savePoints(points);
            global.CRMEventBus?.emit('recovery:point:created', { id: point.id, label, at: point.at });
            return point;
        },
        list() { return readPoints().map(({ data, ...meta }) => meta); },
        restorePoint(id) {
            const point = readPoints().find(item => item.id === id);
            if (!point) throw new Error('Punto de recuperación no encontrado');
            global.CRM_DATA = clone(point.data);
            global.StorageManager?.save?.(undefined, global.CRM_DATA);
            global.CRMEventBus?.emit('recovery:point:restored', { id, at: new Date().toISOString() });
            return true;
        },
        importPayload(payload) {
            const result = validate(payload);
            if (!result.ok) throw new Error(result.errors.join(' '));
            this.createPoint('Antes de importar copia');
            global.CRM_DATA = clone(payload.data);
            global.StorageManager?.save?.(undefined, global.CRM_DATA);
            global.CRMEventBus?.emit('recovery:backup:imported', { exportedAt: payload.exportedAt, at: new Date().toISOString() });
            return true;
        }
    };
})(window);
