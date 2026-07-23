(function (global) {
  'use strict';

  const normalizeSucursal = value => String(value || 'plazaviva').toLowerCase().trim();
  const normalizeMesa = value => String(value || '').toLowerCase().replace(/^mesa\s*/i, '').trim();

  function list(sucursal) {
    const key = normalizeSucursal(sucursal);
    return global.CRM_DATA?.mesas?.[key] || [];
  }

  function find(sucursal, reference) {
    const target = normalizeMesa(reference);
    if (!target) return null;
    return list(sucursal).find(mesa =>
      String(mesa.id || '').toLowerCase() === target ||
      String(mesa.numero ?? '').toLowerCase() === target
    ) || null;
  }

  function persist(eventName, mesa, extra = {}) {
    global.StorageManager?.save?.();
    global.CRMEventBus?.emit?.(eventName, {
      mesaId: mesa.id,
      numero: mesa.numero,
      sucursal: extra.sucursal,
      estado: mesa.estado,
      ...extra
    });
    return mesa;
  }

  function setState(sucursal, reference, estado, metadata = {}) {
    const mesa = find(sucursal, reference);
    if (!mesa) return { ok: false, message: `Mesa no encontrada: ${reference || 'sin referencia'}.` };
    const next = String(estado || '').toLowerCase().trim();
    if (!next) return { ok: false, message: 'El estado de la mesa es obligatorio.' };
    mesa.estado = next;
    mesa.actualizadaEn = new Date().toISOString();
    if (metadata.reservaId !== undefined) mesa.reservaId = metadata.reservaId || null;
    if (metadata.cuentaId !== undefined) mesa.cuentaId = metadata.cuentaId || null;
    if (metadata.pedidoId !== undefined) mesa.pedidoId = metadata.pedidoId || null;
    persist('mesas:state-updated', mesa, { sucursal: normalizeSucursal(sucursal), ...metadata });
    return { ok: true, mesa };
  }

  function syncAccount(account) {
    if (!account) return { ok: false, message: 'Cuenta no válida.' };
    return setState(account.sucursal, account.mesa, 'ocupada', { cuentaId: account.id });
  }

  function syncKitchenOrder(order) {
    if (!order) return { ok: false, message: 'Comanda no válida.' };
    return setState(order.sucursal, order.mesa, 'cocina', { cuentaId: order.cuentaId, pedidoId: order.id });
  }

  function syncKDS(order) {
    if (!order) return { ok: false, message: 'Comanda no válida.' };
    const state = global.KDSService?.normalize?.(order.estado) || String(order.estado || '').toLowerCase();
    if (['pendiente', 'en preparación', 'listo'].includes(state)) return setState(order.sucursal, order.mesa, 'cocina', { pedidoId: order.id, cuentaId: order.cuentaId });
    if (state === 'servido') return setState(order.sucursal, order.mesa, 'cuenta', { pedidoId: order.id, cuentaId: order.cuentaId });
    if (['pagado', 'cerrado'].includes(state)) return release(order.sucursal, order.mesa, { pedidoId: order.id });
    return { ok: true, ignored: true };
  }

  function release(sucursal, reference, metadata = {}) {
    const result = setState(sucursal, reference, 'limpieza', { ...metadata, cuentaId: null, pedidoId: null });
    if (result.ok) result.mesa.reservaId = null;
    global.StorageManager?.save?.();
    return result;
  }

  function markReady(sucursal, reference) {
    return setState(sucursal, reference, 'libre', { cuentaId: null, pedidoId: null, reservaId: null });
  }

  function bindEvents() {
    if (!global.CRMEventBus || bindEvents.bound) return;
    bindEvents.bound = true;
    global.CRMEventBus.on('tpv:account-saved', payload => {
      const account = global.TPVService?.getAccountById?.(payload?.accountId);
      if (account) syncAccount(account);
    });
    global.CRMEventBus.on('tpv:kitchen-order-created', payload => {
      const order = global.TPVService?.getOrderById?.(payload?.orderId);
      if (order) syncKitchenOrder(order);
    });
    global.CRMEventBus.on('kds:order-updated', payload => {
      const order = global.TPVService?.getOrderById?.(payload?.orderId);
      if (order) syncKDS(order);
    });
    global.CRMEventBus.on('kds:item-updated', payload => {
      const order = global.TPVService?.getOrderById?.(payload?.orderId);
      if (order) syncKDS(order);
    });
    ['tpv:payment-completed', 'tpv:existing-order-paid'].forEach(eventName => {
      global.CRMEventBus.on(eventName, payload => {
        const order = global.TPVService?.getOrderById?.(payload?.orderId);
        if (order) release(order.sucursal, order.mesa, { pedidoId: order.id });
      });
    });
  }

  global.MesaService = { list, find, setState, syncAccount, syncKitchenOrder, syncKDS, release, markReady, bindEvents };
  bindEvents();
})(window);
