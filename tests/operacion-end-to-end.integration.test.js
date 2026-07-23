(function (global) {
  'use strict';

  const clone = value => global.structuredClone ? global.structuredClone(value) : JSON.parse(JSON.stringify(value));
  const assert = (condition, message) => { if (!condition) throw new Error(message); };

  global.runOperacionEndToEndTests = function () {
    const originalData = clone(global.CRM_DATA || {});
    const originalSave = global.StorageManager?.save;
    const originalInventory = global.InventarioService;
    const originalTicket = global.TicketService;
    const originalToday = global.CRMUtils?.today;
    const events = [];
    const off = [];

    try {
      const today = new Date().toLocaleDateString('en-CA');
      global.CRM_DATA.clientes = [{ id: 1, nombre: 'Cliente E2E' }];
      global.CRM_DATA.reservas = [];
      global.CRM_DATA.pedidos = [];
      global.CRM_DATA.tpvCuentas = [];
      global.CRM_DATA.caja = { sesiones: [], movimientos: [] };
      global.CRM_DATA.mesas = {
        ...(global.CRM_DATA.mesas || {}),
        plazaviva: [{ id: 'mesa-e2e', numero: 99, capacidad: 4, estado: 'libre' }]
      };

      if (global.StorageManager) global.StorageManager.save = () => true;
      if (global.CRMUtils) global.CRMUtils.today = () => today;
      let inventoryCalls = 0;
      global.InventarioService = {
        consumeOrder(order) {
          inventoryCalls += 1;
          return { ok: true, warnings: [], orderId: order.id };
        }
      };
      global.TicketService = { validate() { return { ok: true }; } };

      ['reservation.created','reservation.seated','tpv:account-saved','tpv:kitchen-order-created','kds:order-updated','tpv:existing-order-paid','cash:sale-recorded','reservation.completed']
        .forEach(name => {
          const unsubscribe = global.CRMEventBus?.on?.(name, payload => events.push({ name, payload }));
          if (typeof unsubscribe === 'function') off.push(unsubscribe);
        });

      const opened = global.CajaService.openSession({ sucursal: 'plazaviva', fondoInicial: 500, usuario: 'E2E' });
      assert(opened.ok, 'No se pudo abrir la caja.');

      const reservation = global.ReservaService.save({
        clienteId: 1,
        clienteNombre: 'Cliente E2E',
        fecha: today,
        hora: '14:00',
        personas: 2,
        sucursal: 'plazaviva',
        mesaId: 'mesa-e2e',
        mesa: 'Mesa 99',
        estado: 'confirmada'
      });
      assert(reservation.ok, 'No se pudo crear la reserva.');
      assert(global.MesaService.find('plazaviva', 'mesa-e2e').estado === 'reservada', 'La mesa no quedó reservada.');

      const seated = global.ReservaService.seat(reservation.reservation.id);
      assert(seated.ok, 'No se pudo sentar al cliente.');
      assert(global.MesaService.find('plazaviva', 'mesa-e2e').estado === 'ocupada', 'La mesa no quedó ocupada.');

      const account = global.TPVService.saveAccount({
        id: 'CTA-E2E',
        mesa: 'Mesa 99',
        sucursal: 'plazaviva',
        items: [{ id: 10, platoId: 10, nombre: 'Plato E2E', cantidad: 1, precio: 100 }]
      });
      assert(account.ok, 'No se pudo abrir la cuenta.');

      const kitchen = global.TPVService.createKitchenOrder({
        accountId: account.account.id,
        mesa: account.account.mesa,
        sucursal: account.account.sucursal,
        items: account.account.items
      });
      assert(kitchen.ok, 'No se pudo crear la comanda.');
      assert(global.MesaService.find('plazaviva', 'mesa-e2e').estado === 'cocina', 'La mesa no pasó a cocina.');

      const orderId = kitchen.order.id;
      assert(global.KDSService.advanceOrder(orderId).ok, 'No pasó a preparación.');
      assert(global.KDSService.advanceOrder(orderId).ok, 'No pasó a listo.');
      assert(global.KDSService.advanceOrder(orderId).ok, 'No pasó a servido.');
      assert(global.MesaService.find('plazaviva', 'mesa-e2e').estado === 'cuenta', 'La mesa no pasó a cuenta.');

      const paid = global.KDSService.payOrder(orderId, {
        method: 'efectivo',
        tip: 10,
        payments: { efectivo: 120 },
        usuario: 'E2E'
      });
      assert(paid.ok, 'No se pudo cobrar la comanda.');
      assert(inventoryCalls === 1, 'El inventario no se consumió exactamente una vez.');
      assert(global.CajaService.getMovements({ tipo: 'venta' }).length === 1, 'Caja no registró exactamente una venta.');
      assert(global.MesaService.find('plazaviva', 'mesa-e2e').estado === 'limpieza', 'La mesa no pasó a limpieza.');

      const finalized = global.ReservaService.finalize(reservation.reservation.id, { pedidoId: orderId });
      assert(finalized.ok || finalized.unchanged, 'No se pudo finalizar la reserva.');
      assert(global.ReservaService.getById(reservation.reservation.id).estado === 'finalizada', 'La reserva no quedó finalizada.');

      const ready = global.MesaService.markReady('plazaviva', 'mesa-e2e');
      assert(ready.ok, 'No se pudo liberar la mesa.');
      assert(global.MesaService.find('plazaviva', 'mesa-e2e').estado === 'libre', 'La mesa no quedó libre.');

      const duplicatePayment = global.KDSService.payOrder(orderId, { method: 'efectivo', tip: 0, payments: { efectivo: 110 }, usuario: 'E2E' });
      assert(!duplicatePayment.ok, 'Se permitió cobrar dos veces la misma comanda.');
      assert(inventoryCalls === 1, 'El segundo cobro volvió a consumir inventario.');

      const requiredEvents = ['reservation.created','reservation.seated','tpv:account-saved','tpv:kitchen-order-created','cash:sale-recorded'];
      const missing = requiredEvents.filter(name => !events.some(event => event.name === name));
      assert(!missing.length, `Faltan eventos del flujo: ${missing.join(', ')}`);

      return {
        ok: true,
        results: [
          'Reserva creada y mesa reservada',
          'Cliente sentado y cuenta abierta',
          'Comanda enviada y ciclo KDS completado',
          'Cobro único con caja e inventario sincronizados',
          'Reserva finalizada y mesa liberada',
          'Eventos esenciales emitidos'
        ]
      };
    } finally {
      off.forEach(fn => { try { fn(); } catch (_) {} });
      global.CRM_DATA = originalData;
      if (global.StorageManager) global.StorageManager.save = originalSave;
      global.InventarioService = originalInventory;
      global.TicketService = originalTicket;
      if (global.CRMUtils && originalToday) global.CRMUtils.today = originalToday;
    }
  };
})(window);
