(function (global) {
    'use strict';
    const STORAGE_KEY = 'meson_erp_movimientos_inventario_v1';
    function readAll() {
        try { const value = global.CRMStorage.get(STORAGE_KEY, []); return Array.isArray(value) ? value : []; }
        catch (error) { console.error('[MovimientoRepository] Error leyendo movimientos:', error); return []; }
    }
    function saveAll(items) { global.CRMStorage.set(STORAGE_KEY, items); }
    global.MovimientoInventarioRepository = {
        getAll(){ return readAll(); },
        getByProduct(productId){ return readAll().filter(item => item.productoId === productId); },
        create(item){ const items=readAll(); items.push(item); saveAll(items); return item; },
        replaceAll(items){ saveAll(Array.isArray(items) ? items : []); }
    };
})(window);
