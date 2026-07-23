(function (global) {
  'use strict';

  const ACTIVE = new Set(['pendiente', 'confirmada', 'sentados']);
  const FINAL = new Set(['finalizada', 'cancelada', 'no_presentado', 'pagada']);
  const TRANSITIONS = {
    pendiente: new Set(['confirmada', 'cancelada', 'no_presentado']),
    confirmada: new Set(['sentados', 'cancelada', 'no_presentado']),
    sentados: new Set(['finalizada', 'pagada']),
    finalizada: new Set([]),
    pagada: new Set([]),
    cancelada: new Set([]),
    no_presentado: new Set([])
  };

  const now = () => new Date().toISOString();
  const today = () => global.CRMUtils?.today?.() || new Date().toLocaleDateString('en-CA');
  const list = filter => global.DataStore?.getReservas?.(filter || {}) || [];
  const getById = id => list().find(row => String(row.id) === String(id)) || null;

  function emit(name, reservation, extra = {}) {
    global.CRMEventBus?.emit?.(name, { reservationId: reservation?.id, reservation, ...extra });
  }

  function audit(action, reservation, extra = {}) {
    global.CRMAuditService?.record?.(action, {
      reservationId: reservation?.id,
      branch: reservation?.sucursal,
      table: reservation?.mesa,
      state: reservation?.estado,
      ...extra
    });
  }

  function assignedTable(reservation) {
    return reservation?.mesaId || reservation?.mesa || null;
  }

  function reserveTable(reservation) {
    if (!reservation || reservation.fecha !== today() || !assignedTable(reservation)) return { ok: true, ignored: true };
    if (!['pendiente', 'confirmada'].includes(reservation.estado)) return { ok: true, ignored: true };
    const current = global.MesaService?.find?.(reservation.sucursal, assignedTable(reservation));
    if (!current) return { ok: false, message: 'La mesa asignada no existe.' };
    if (!['libre', 'reservada'].includes(String(current.estado || 'libre').toLowerCase()) && String(current.reservaId || '') !== String(reservation.id)) {
      return { ok: false, message: `La Mesa ${current.numero} no está disponible actualmente.` };
    }
    return global.MesaService.setState(reservation.sucursal, current.id, 'reservada', { reservaId: reservation.id });
  }

  function releaseReservedTable(reservation) {
    if (!reservation || !assignedTable(reservation)) return { ok: true, ignored: true };
    const table = global.MesaService?.find?.(reservation.sucursal, assignedTable(reservation));
    if (!table || String(table.reservaId || '') !== String(reservation.id)) return { ok: true, ignored: true };
    if (String(table.estado).toLowerCase() === 'reservada') return global.MesaService.markReady(reservation.sucursal, table.id);
    return { ok: true, ignored: true };
  }

  function save(entity, id = null) {
    if (!entity?.clienteId) return { ok: false, message: 'El cliente es obligatorio.' };
    if (!entity?.fecha || !entity?.hora) return { ok: false, message: 'Fecha y hora son obligatorias.' };
    if (Number(entity.personas || 0) < 1) return { ok: false, message: 'El número de comensales debe ser mayor que cero.' };

    const previous = id ? getById(id) : null;
    const payload = {
      ...entity,
      estado: entity.estado || 'confirmada',
      actualizadaEn: now(),
      creada: previous?.creada || entity.creada || today()
    };
    const row = id ? global.DataStore.updateReserva(id, payload) : global.DataStore.addReserva(payload);
    const reservation = getById(id || row?.id) || row;
    if (!reservation) return { ok: false, message: 'No se pudo guardar la reserva.' };

    if (previous && (String(previous.mesaId || previous.mesa) !== String(reservation.mesaId || reservation.mesa) || previous.sucursal !== reservation.sucursal)) {
      releaseReservedTable(previous);
    }
    const tableResult = reserveTable(reservation);
    if (!tableResult.ok) {
      if (id && previous) global.DataStore.updateReserva(id, previous);
      return tableResult;
    }
    emit(id ? 'reservation.updated' : 'reservation.created', reservation);
    audit('reservation.saved', reservation, { created: !id });
    return { ok: true, reservation };
  }

  function changeState(id, nextState, metadata = {}) {
    const reservation = getById(id);
    if (!reservation) return { ok: false, message: 'Reserva no encontrada.' };
    const current = reservation.estado || 'pendiente';
    const next = String(nextState || '').toLowerCase();
    if (current === next) return { ok: true, reservation, unchanged: true };
    if (!TRANSITIONS[current]?.has(next)) return { ok: false, message: `Transición no permitida: ${current} → ${next}.` };

    if (next === 'sentados') {
      if (!assignedTable(reservation)) return { ok: false, message: 'Asigna una mesa antes de sentar al cliente.' };
      const result = global.MesaService?.setState?.(reservation.sucursal, assignedTable(reservation), 'ocupada', { reservaId: reservation.id, ...metadata });
      if (!result?.ok) return result || { ok: false, message: 'No se pudo ocupar la mesa.' };
    }

    const patch = { estado: next, actualizadaEn: now(), ...metadata };
    if (next === 'confirmada') patch.confirmadaEn = now();
    if (next === 'sentados') patch.sentadaEn = now();
    if (next === 'cancelada') patch.canceladaEn = now();
    if (next === 'no_presentado') patch.noPresentadoEn = now();
    if (FINAL.has(next)) patch.finalizadaEn = metadata.finalizadaEn || now();
    global.DataStore.updateReserva(reservation.id, patch);
    const updated = getById(reservation.id);

    if (['cancelada', 'no_presentado'].includes(next)) releaseReservedTable(updated);
    emit('reservation.state-changed', updated, { previousState: current, nextState: next });
    if (next === 'sentados') emit('reservation.seated', updated);
    if (FINAL.has(next)) emit('reservation.completed', updated);
    audit('reservation.state-changed', updated, { previousState: current, nextState: next });
    return { ok: true, reservation: updated };
  }

  const confirm = id => changeState(id, 'confirmada');
  const seat = id => changeState(id, 'sentados');
  const cancel = id => changeState(id, 'cancelada');
  const noShow = id => changeState(id, 'no_presentado');
  const finalize = (id, metadata = {}) => changeState(id, 'finalizada', metadata);

  global.ReservaService = { list, getById, save, changeState, confirm, seat, cancel, noShow, finalize, reserveTable, releaseReservedTable, ACTIVE, FINAL };
})(window);
