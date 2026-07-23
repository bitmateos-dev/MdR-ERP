(function (global) {
    'use strict';
    const STORAGE_KEY = 'meson_erp_recepciones_v1';
    function readAll(){ try { const value=global.CRMStorage.get(STORAGE_KEY, []); return Array.isArray(value)?value:[]; } catch(error){ console.error('[RecepcionRepository]',error); return []; } }
    function saveAll(items){ global.CRMStorage.set(STORAGE_KEY, items); }
    global.RecepcionRepository = {
        getAll(){ return readAll(); },
        getById(id){ return readAll().find(item => item.id === id) || null; },
        create(item){ const items=readAll(); items.push(item); saveAll(items); return item; },
        replaceAll(items){ saveAll(Array.isArray(items) ? items : []); }
    };
})(window);
