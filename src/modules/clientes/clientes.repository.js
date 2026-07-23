(function (global) {
    'use strict';

    function persist() {
        try {
            global.StorageManager?.save?.(undefined, global.CRM_DATA);
        } catch (error) {
            console.error('[ClientesRepository] No se pudo persistir', error);
        }
    }

    function getStore() {
        if (!global.CRM_DATA) global.CRM_DATA = {};
        if (!Array.isArray(global.CRM_DATA.clientes)) global.CRM_DATA.clientes = [];
        return global.CRM_DATA.clientes;
    }

    global.ClientesRepository = {
        getAll() {
            return getStore();
        },
        getById(id) {
            return getStore().find((item) => Number(item.id) === Number(id)) || null;
        },
        create(item) {
            getStore().push(item);
            persist();
            return item;
        },
        update(id, changes) {
            const store = getStore();
            const index = store.findIndex((item) => Number(item.id) === Number(id));
            if (index < 0) return null;
            store[index] = { ...store[index], ...changes };
            persist();
            return store[index];
        },
        remove(id) {
            const store = getStore();
            const index = store.findIndex((item) => Number(item.id) === Number(id));
            if (index < 0) return false;
            store.splice(index, 1);
            persist();
            return true;
        }
    };
})(window);
