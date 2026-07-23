(function (global) {
    'use strict';
    const KEY = 'mdr_erp_empleados_v1';
    function read() {
        try { const value = global.CRMStorage.get(KEY, []); return Array.isArray(value) ? value : []; }
        catch (error) { console.error('[PersonalRepository]', error); return []; }
    }
    function write(items) { global.CRMStorage.set(KEY, items); }
    global.PersonalRepository = {
        getAll: read,
        getById(id) { return read().find(item => item.id === id) || null; },
        create(item) { const items = read(); items.push(item); write(items); return item; },
        update(id, changes) { const items = read(); const i = items.findIndex(item => item.id === id); if (i < 0) return null; items[i] = { ...items[i], ...changes }; write(items); return items[i]; }
    };
})(window);
