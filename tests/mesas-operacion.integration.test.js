(function (global) {
  'use strict';
  function assert(condition, message) { if (!condition) throw new Error(message); }

  global.runMesasOperacionIntegrationTests = function () {
    const original = global.structuredClone ? global.structuredClone(global.CRM_DATA) : JSON.parse(JSON.stringify(global.CRM_DATA));
    const originalSave = global.StorageManager?.save;
    const results = [];
    try {
      global.CRM_DATA.mesas = { plazaviva: [{ id: 'M1', numero: 1, estado: 'libre', capacidad: 4, unidas: [] }] };
      if (global.StorageManager) global.StorageManager.save = () => true;

      let result = global.MesaService.syncAccount({ id: 'CTA-1', mesa: 'Mesa 1', sucursal: 'plazaviva' });
      assert(result.ok && result.mesa.estado === 'ocupada', 'Abrir cuenta debe ocupar la mesa.');
      results.push('Cuenta abierta → mesa ocupada');

      result = global.MesaService.syncKitchenOrder({ id: 91, cuentaId: 'CTA-1', mesa: 'Mesa 1', sucursal: 'plazaviva' });
      assert(result.ok && result.mesa.estado === 'cocina', 'Enviar comanda debe marcar cocina.');
      results.push('Comanda enviada → mesa en cocina');

      result = global.MesaService.syncKDS({ id: 91, cuentaId: 'CTA-1', mesa: 'Mesa 1', sucursal: 'plazaviva', estado: 'servido' });
      assert(result.ok && result.mesa.estado === 'cuenta', 'Servir comanda debe dejar la mesa pendiente de cuenta.');
      results.push('Comanda servida → mesa en cuenta');

      result = global.MesaService.release('plazaviva', 'Mesa 1', { pedidoId: 91 });
      assert(result.ok && result.mesa.estado === 'limpieza', 'Cobrar debe pasar la mesa a limpieza.');
      results.push('Cobro → mesa en limpieza');

      result = global.MesaService.markReady('plazaviva', 'Mesa 1');
      assert(result.ok && result.mesa.estado === 'libre', 'Finalizar limpieza debe liberar la mesa.');
      results.push('Limpieza terminada → mesa libre');

      return { ok: true, results };
    } finally {
      global.CRM_DATA = original;
      if (global.StorageManager) global.StorageManager.save = originalSave;
    }
  };
})(window);
