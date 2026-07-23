(function (global) {
    'use strict';

    function assert(condition, message) {
        if (!condition) throw new Error(message);
    }

    global.runTPVUIDecouplingTests = function () {
        const results = [];
        assert(global.TPVService?.ensureCollections, 'TPVService.ensureCollections no está disponible.');
        assert(global.TPVService?.getOpenAccountCount, 'TPVService.getOpenAccountCount no está disponible.');
        assert(global.TPVService?.getAvailableTables, 'TPVService.getAvailableTables no está disponible.');
        global.TPVService.ensureCollections();
        const count = global.TPVService.getOpenAccountCount({ sucursal: 'plazaviva' });
        assert(Number.isInteger(count) && count >= 0, 'El conteo de cuentas abiertas no es válido.');
        const tables = global.TPVService.getAvailableTables('plazaviva');
        assert(Array.isArray(tables), 'La lista de mesas debe ser un array.');
        assert(typeof global.crm?.tpvTotals === 'function', 'tpvTotals no está enlazado.');
        results.push('TPVService expone la API de soporte de UI');
        results.push('Conteo de cuentas abiertas válido');
        results.push('Listado de mesas válido');
        return { ok: true, results };
    };
})(window);
