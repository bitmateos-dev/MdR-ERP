(function (global) {
    'use strict';
    const STORAGE_KEY = 'meson_erp_platos_v1';
    function readAll() {
        try {
            const data = global.CRMStorage.get(STORAGE_KEY, []);
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('[PlatosRepository] Error leyendo platos', error);
            return [];
        }
    }
    function writeAll(items) {
        global.CRMStorage.set(STORAGE_KEY, Array.isArray(items) ? items : []);
    }
    global.PlatosRepository = {
        getAll: readAll,
        getById(id) { return readAll().find(item => item.id === id) || null; },
        create(item) { const items = readAll(); items.push(item); writeAll(items); return item; },
        update(id, changes) {
            const items = readAll();
            const index = items.findIndex(item => item.id === id);
            if (index < 0) return null;
            items[index] = { ...items[index], ...changes };
            writeAll(items);
            return items[index];
        },
        remove(id) {
            const items = readAll();
            if (!items.some(item => item.id === id)) return false;
            writeAll(items.filter(item => item.id !== id));
            return true;
        }
    };
})(window);
