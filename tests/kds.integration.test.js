(function (global) {
  'use strict';
  function assert(condition, message) { if (!condition) throw new Error(message); }

  global.runKDSIntegrationTests = function () {
    const original = global.structuredClone ? global.structuredClone(global.CRM_DATA) : JSON.parse(JSON.stringify(global.CRM_DATA));
    const originalSave = global.StorageManager?.save;
    const originalInventory = global.InventarioService;
    const originalCaja = global.CajaService;
    const originalTicket = global.TicketService;
    const results = [];
    let inventoryCalls = 0;
    try {
      global.CRM_DATA.pedidos = [];
      global.CRM_DATA.tpvCuentas = [];
      global.CRM_DATA.caja = { sesiones: [], movimientos: [] };
      global.StorageManager.save = () => true;
      global.InventarioService = { consumeOrder() { inventoryCalls += 1; return { ok: true, warnings: [] }; } };
      global.CajaService = {
        getOpen() { return { id: 1, estado: 'abierta', sucursal: 'plazaviva' }; },
        recordSale(order) { global.CRM_DATA.caja.movimientos.push({ tipo: 'venta', pedidoId: order.id }); return { ok: true }; },
        snapshot() { return global.CRM_DATA.caja; }, restore(data) { global.CRM_DATA.caja = data; }
      };
      global.TicketService = { validate() { return { ok: true }; } };

      const account = global.TPVService.saveAccount({ id: 'CTA-1', mesa: 'Mesa 1', sucursal: 'plazaviva', items: [{ id: 10, nombre: 'Mole', cantidad: 1, precio: 100 }] });
      assert(account.ok, 'Debe guardar la cuenta.');
      let created = global.TPVService.createKitchenOrder({ accountId: 'CTA-1', mesa: 'Mesa 1', sucursal: 'plazaviva', items: account.account.items });
      assert(created.ok, 'Debe crear la comanda.');
      const duplicated = global.TPVService.createKitchenOrder({ accountId: 'CTA-1', mesa: 'Mesa 1', sucursal: 'plazaviva', items: account.account.items });
      assert(!duplicated.ok && duplicated.duplicate, 'Debe bloquear el reenvío duplicado.');
      results.push('Reenvío duplicado bloqueado');

      const id = created.order.id;
      assert(global.KDSService.advanceOrder(id).ok, 'Debe pasar a preparación.');
      assert(global.KDSService.advanceOrder(id).ok, 'Debe pasar a listo.');
      assert(global.KDSService.advanceOrder(id).ok, 'Debe pasar a servido.');
      assert(global.KDSService.normalize(global.KDSService.getOrder(id).estado) === 'servido', 'La comanda debe quedar servida.');
      assert(!global.KDSService.advanceOrder(id).ok, 'No debe avanzar después de servido.');
      results.push('Ciclo KDS validado');

      const paid = global.KDSService.payOrder(id, { method: 'efectivo', tip: 10, payments: { efectivo: 120 }, usuario: 'Test' });
      assert(paid.ok, 'Debe cobrar la comanda servida.');
      assert(global.KDSService.normalize(global.KDSService.getOrder(id).estado) === 'pagado', 'Debe quedar pagada.');
      assert(inventoryCalls === 1, 'El inventario debe consumirse una sola vez.');
      assert(global.CRM_DATA.caja.movimientos.length === 1, 'Caja debe registrar una sola venta.');
      const paidAgain = global.KDSService.payOrder(id, { method: 'efectivo', tip: 0, payments: { efectivo: 110 }, usuario: 'Test' });
      assert(!paidAgain.ok, 'No debe permitir doble cobro.');
      assert(inventoryCalls === 1, 'El segundo intento no debe consumir inventario.');
      results.push('Cobro único e inventario idempotente');

      return { ok: true, results };
    } finally {
      global.CRM_DATA = original;
      if (global.StorageManager) global.StorageManager.save = originalSave;
      global.InventarioService = originalInventory;
      global.CajaService = originalCaja;
      global.TicketService = originalTicket;
    }
  };
})(window);
