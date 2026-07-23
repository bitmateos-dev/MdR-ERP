(function () {
  'use strict';
  const rows = [];
  let id = 1;
  global.window = global;
  global.CRM_DATA = { mesas: { plazaviva: [{ id: 'm1', numero: 1, capacidad: 4, estado: 'libre' }] } };
  global.CRMUtils = { today: () => '2026-07-23' };
  global.StorageManager = { save() {} };
  global.CRMEventBus = { emit() {}, on() {} };
  global.CRMAuditService = { record() {} };
  global.DataStore = {
    getReservas: () => rows,
    addReserva(data) { const row = { ...data, id: id++ }; rows.push(row); return row; },
    updateReserva(target, patch) { const row = rows.find(r => String(r.id) === String(target)); Object.assign(row, patch); return row; }
  };
  require('../src/modules/mesas/mesa.service.js');
  require('../src/modules/reservas/reserva.service.js');
  const assert = (value, msg) => { if (!value) throw new Error(msg); };
  const saved = ReservaService.save({ clienteId: 1, clienteNombre: 'Ana', fecha: '2026-07-23', hora: '14:00', personas: 2, sucursal: 'plazaviva', mesaId: 'm1', mesa: 'Mesa 1', estado: 'confirmada' });
  assert(saved.ok, 'save failed');
  assert(CRM_DATA.mesas.plazaviva[0].estado === 'reservada', 'table not reserved');
  const seated = ReservaService.seat(saved.reservation.id);
  assert(seated.ok, 'seat failed');
  assert(CRM_DATA.mesas.plazaviva[0].estado === 'ocupada', 'table not occupied');
  const invalid = ReservaService.cancel(saved.reservation.id);
  assert(!invalid.ok, 'invalid transition accepted');
  const final = ReservaService.finalize(saved.reservation.id, { pedidoId: 99 });
  assert(final.ok, 'finalize failed');
  console.log('reservas-mesas.integration.test: OK');
})();
