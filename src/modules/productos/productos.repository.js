(function (global) {
    'use strict';

    const STORAGE_KEY = 'meson_crm_productos_maestros_v1';

    function readAll() {
        try {
            const parsed = global.CRMStorage.get(STORAGE_KEY, []);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('[ProductosRepository] Error leyendo productos', error);
            return [];
        }
    }

    function writeAll(productos) {
        global.CRMStorage.set(STORAGE_KEY, Array.isArray(productos) ? productos : []);
    }

    global.ProductosRepository = {
        getAll: readAll,
        getById(id) {
            return readAll().find(producto => producto.id === id) || null;
        },
        create(producto) {
            const productos = readAll();
            productos.push(producto);
            writeAll(productos);
            return producto;
        },
        update(id, changes) {
            const productos = readAll();
            const index = productos.findIndex(producto => producto.id === id);
            if (index < 0) return null;
            productos[index] = { ...productos[index], ...changes };
            writeAll(productos);
            return productos[index];
        },
        replaceAll: writeAll
    };
})(window);
