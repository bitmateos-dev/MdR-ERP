(function (global) {
  'use strict';

  const clone = value => global.structuredClone ? global.structuredClone(value) : JSON.parse(JSON.stringify(value));
  const nowISO = () => new Date().toISOString();
  const normalize = value => {
    const v = String(value || '').toLowerCase().trim();
    if (['nuevo','enviado','pendiente'].includes(v)) return 'pendiente';
    if (['preparando','en preparacion','en preparación'].includes(v)) return 'en preparación';
    if (['lista','listo'].includes(v)) return 'listo';
    if (['servida','servido'].includes(v)) return 'servido';
    if (['pagada','pagado','cobrada','cobrado'].includes(v)) return 'pagado';
    if (['cerrada','cerrado'].includes(v)) return 'cerrado';
    return v || 'pendiente';
  };
  const next = state => ({ pendiente: 'en preparación', 'en preparación': 'listo', listo: 'servido' })[normalize(state)] || null;

  function repo() {
    if (!global.TPVRepository) throw new Error('TPVRepository no está disponible.');
    return global.TPVRepository;
  }

  function persist(order, eventName = 'kds:order-updated') {
    repo().updateOrder(order);
    global.CRMEventBus?.emit?.(eventName, { orderId: order.id, estado: order.estado, sucursal: order.sucursal });
    return order;
  }

  function normalizeOrder(order) {
    if (!order) return null;
    order.kdsCreadaEn = order.kdsCreadaEn || order.creadaEn || nowISO();
    order.items = (order.items || []).map((item, index) => ({
      ...item,
      kdsId: item.kdsId || `${order.id}-${index + 1}`,
      estadoKDS: normalize(item.estadoKDS || (normalize(order.estado) === 'servido' ? 'servido' : 'pendiente')),
      inicioKDS: item.inicioKDS || null,
      finKDS: item.finKDS || null,
      servidoEn: item.servidoEn || null
    }));
    if (!['pagado','cerrado'].includes(normalize(order.estado))) recalculate(order, false);
    return order;
  }

  function recalculate(order, shouldPersist = true) {
    const states = (order.items || []).map(item => normalize(item.estadoKDS));
    if (!states.length) return order;
    let state = 'pendiente';
    if (states.every(s => s === 'servido')) state = 'servido';
    else if (states.every(s => ['listo','servido'].includes(s))) state = 'listo';
    else if (states.some(s => ['en preparación','listo','servido'].includes(s))) state = 'en preparación';
    order.estado = state;
    order.kdsActualizado = nowISO();
    return shouldPersist ? persist(order) : order;
  }

  function getOrder(id) {
    const order = repo().getOrderById(id);
    return normalizeOrder(order);
  }

  function advanceOrder(id, requestedState) {
    const order = getOrder(id);
    if (!order) return { ok: false, message: 'Comanda no encontrada.' };
    if (['pagado','cerrado'].includes(normalize(order.estado))) return { ok: false, message: 'La comanda ya está cerrada.' };
    const current = normalize(order.estado);
    const target = requestedState ? normalize(requestedState) : next(current);
    if (!target || target !== next(current)) return { ok: false, message: `Transición no permitida: ${current} → ${target || 'ninguna'}.` };
    const stamp = nowISO();
    order.items.forEach(item => {
      const itemState = normalize(item.estadoKDS);
      if (next(itemState) === target) {
        item.estadoKDS = target;
        if (target === 'en preparación') item.inicioKDS = item.inicioKDS || stamp;
        if (target === 'listo') item.finKDS = stamp;
        if (target === 'servido') item.servidoEn = stamp;
      }
    });
    recalculate(order, false);
    persist(order);
    return { ok: true, order };
  }

  function advanceItem(orderId, itemId) {
    const order = getOrder(orderId);
    const item = order?.items?.find(row => String(row.kdsId) === String(itemId));
    if (!order || !item) return { ok: false, message: 'Plato no encontrado.' };
    if (['pagado','cerrado'].includes(normalize(order.estado))) return { ok: false, message: 'La comanda ya está cerrada.' };
    const target = next(item.estadoKDS);
    if (!target) return { ok: false, message: 'El plato ya está servido.' };
    const stamp = nowISO();
    item.estadoKDS = target;
    if (target === 'en preparación') item.inicioKDS = item.inicioKDS || stamp;
    if (target === 'listo') item.finKDS = stamp;
    if (target === 'servido') item.servidoEn = stamp;
    recalculate(order, false);
    persist(order, 'kds:item-updated');
    return { ok: true, order, item };
  }

  function serveReady(orderId, station = 'todas') {
    const order = getOrder(orderId);
    if (!order) return { ok: false, message: 'Comanda no encontrada.' };
    let count = 0;
    const stamp = nowISO();
    order.items.forEach(item => {
      if (normalize(item.estadoKDS) === 'listo' && (station === 'todas' || item.estacion === station)) {
        item.estadoKDS = 'servido';
        item.servidoEn = stamp;
        count += 1;
      }
    });
    if (!count) return { ok: false, message: 'No hay platos listos para servir.' };
    recalculate(order, false);
    persist(order);
    return { ok: true, order, count };
  }

  function setPriority(orderId, value) {
    const order = getOrder(orderId);
    if (!order) return { ok: false, message: 'Comanda no encontrada.' };
    order.kdsPrioridad = value === undefined ? !order.kdsPrioridad : Boolean(value);
    persist(order, 'kds:priority-updated');
    return { ok: true, order };
  }

  function payOrder(orderId, paymentInput = {}) {
    const order = getOrder(orderId);
    if (!order) return { ok: false, message: 'Comanda no encontrada.' };
    if (normalize(order.estado) === 'pagado') return { ok: false, message: 'La comanda ya fue cobrada.' };
    if (normalize(order.estado) !== 'servido') return { ok: false, message: 'La comanda debe estar servida antes de cobrar.' };
    return global.TPVService?.payExistingOrder?.(orderId, paymentInput) || { ok: false, message: 'TPVService no está disponible.' };
  }

  function findActiveByAccount(accountId) {
    if (!accountId) return null;
    return repo().getOrders().find(order => String(order.cuentaId || '') === String(accountId) && !['pagado','cerrado'].includes(normalize(order.estado))) || null;
  }

  global.KDSService = { normalize, normalizeOrder, recalculate, getOrder, advanceOrder, advanceItem, serveReady, setPriority, payOrder, findActiveByAccount };
})(window);
