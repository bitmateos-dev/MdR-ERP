// Sprint 8 — Integración total de módulos
(function (global) {
    'use strict';
    const bus = global.CRMEventBus;
    const P = global.MesonCRM && global.MesonCRM.prototype;
    if (!P || !bus) return;

    const save = () => global.StorageManager?.save?.();
    const reservations = () => global.DataStore?.getReservas?.() || global.CRM_DATA?.reservas || [];
    const clients = () => global.DataStore?.getClientes?.() || global.CRM_DATA?.clientes || [];
    const normalizeTable = value => String(value || '').trim().toLowerCase();
    const activeReservationFor = (branch, table) => {
        const today = new Date().toLocaleDateString('en-CA');
        return reservations().find(r => r.sucursal === branch && r.fecha === today && normalizeTable(r.mesa) === normalizeTable(table) && ['confirmada','sentados'].includes(r.estado));
    };

    global.CRM_DATA.automationLog = Array.isArray(global.CRM_DATA.automationLog) ? global.CRM_DATA.automationLog : [];
    function logAutomation(type, message, payload = {}) {
        global.CRM_DATA.automationLog.unshift({ id: Date.now() + Math.random(), type, message, payload, at: new Date().toISOString() });
        global.CRM_DATA.automationLog = global.CRM_DATA.automationLog.slice(0, 100);
        save();
    }

    // Reservas se gestionan mediante ReservaService. Se conserva aquí solo la integración visual y TPV.

    // Añade acción operativa a la ficha de reserva sin sustituir su contenido original.
    const originalViewReservation = P.verReserva;
    if (originalViewReservation) P.verReserva = function (id) {
        originalViewReservation.call(this, id);
        const r = reservations().find(x => String(x.id) === String(id));
        if (!r || !['confirmada','pendiente'].includes(r.estado)) return;
        setTimeout(() => {
            const modal = document.querySelector('.modal-content, .modal');
            if (!modal || modal.querySelector('[data-sprint8-seat]')) return;
            const actions = document.createElement('div');
            actions.dataset.sprint8Seat = '1';
            actions.className = 'sprint8-actions';
            actions.innerHTML = `<button class="btn btn-primary" onclick="crm.sentarReserva(${Number(r.id)})"><i class="fas fa-chair"></i> Sentar y abrir TPV</button>`;
            modal.appendChild(actions);
        }, 0);
    };

    // Conserva la reserva vinculada cuando se guarda una cuenta abierta.
    const originalSaveAccount = P.tpvSaveAccount;
    if (originalSaveAccount) P.tpvSaveAccount = function () {
        const result = originalSaveAccount.call(this);
        if (this.tpvCuentaId) {
            const account = global.CRM_DATA.tpvCuentas?.find(c => c.id === this.tpvCuentaId);
            if (account && this.tpvReservaId) account.reservaId = this.tpvReservaId;
            save();
            if (account) bus.emit('sale.account.saved', { account });
        }
        return result;
    };

    // Recupera también la reserva vinculada al reabrir una cuenta.
    const originalLoadAccount = P.tpvLoadAccount;
    if (originalLoadAccount) P.tpvLoadAccount = function (id) {
        const account = global.CRM_DATA.tpvCuentas?.find(c => c.id === id);
        const result = originalLoadAccount.call(this, id);
        this.tpvReservaId = account?.reservaId || null;
        return result;
    };

    // Completa automáticamente reserva, cliente, caja, inventario y dashboard al cobrar.
    const originalCompletePayment = P.tpvCompletePayment;
    if (originalCompletePayment) P.tpvCompletePayment = function (event) {
        const previousIds = new Set((global.CRM_DATA.pedidos || []).map(o => String(o.id)));
        const reservationId = this.tpvReservaId;
        const table = this.tpvMesa;
        const branch = this.tpvSucursalActual?.();
        const result = originalCompletePayment.call(this, event);
        const order = (global.CRM_DATA.pedidos || []).find(o => !previousIds.has(String(o.id)));
        if (!order) return result;

        const reservation = reservations().find(r => String(r.id) === String(reservationId)) || activeReservationFor(branch, table);
        if (reservation) {
            order.reservaId = reservation.id;
            global.ReservaService?.finalize?.(reservation.id, { pedidoId: order.id, finalizadaEn: new Date().toISOString() });
            const client = clients().find(c => String(c.id) === String(reservation.clienteId));
            if (client) {
                client.visitas = Number(client.visitas || 0) + 1;
                client.gastoTotal = Number((Number(client.gastoTotal || 0) + Number(order.total || 0)).toFixed(2));
                client.ultimaVisita = order.fecha;
            }
        }
        this.tpvReservaId = null;
        save();
        bus.emit('sale.completed', { order, reservation });
        logAutomation('sale.completed', `Ticket #${order.id} integrado con caja, inventario y reservas`, { orderId: order.id, reservationId: reservation?.id || null });
        return result;
    };

    bus.on('sale.completed', ({ order }) => {
        if (order.alertasStock?.length) bus.emit('inventory.low', { order, alerts: order.alertasStock });
        global.CRMAuditService?.record?.('integration.sale.completed', { orderId: order.id, total: order.total, branch: order.sucursal });
    });
    bus.on('inventory.low', ({ alerts }) => logAutomation('inventory.low', `${alerts.length} alertas de inventario generadas`, { alerts }));
    bus.on('reservation.created', ({ reservation }) => logAutomation('reservation.created', `Reserva #${reservation.id} creada`, { reservationId: reservation.id }));

    P.openAutomationLog = function () {
        const rows = global.CRM_DATA.automationLog || [];
        this.openModal('Actividad automática', `<div class="automation-log">${rows.map(x => `<article><i class="fas fa-bolt"></i><div><strong>${String(x.message).replace(/[&<>"']/g, '')}</strong><small>${new Date(x.at).toLocaleString('es-MX')}</small></div></article>`).join('') || '<div class="empty-state">Aún no hay automatizaciones registradas.</div>'}</div>`);
    };

    // Acceso global desde el menú de usuario mediante Ctrl+Alt+A.
    document.addEventListener('keydown', e => {
        if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'a' && global.crm) global.crm.openAutomationLog();
    });
})(window);
