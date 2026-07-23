// Caja y arqueos — MdR ERP 4.0.1 RC18
(function () {
    'use strict';

    const money = value => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0));
    const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));

    function cajaService() {
        if (!window.CajaService) throw new Error('CajaService no está disponible.');
        return window.CajaService;
    }

    MesonCRM.prototype.ensureCaja = function () {
        if (!this.cajaSucursal) this.cajaSucursal = this.currentSucursal === 'todas' ? 'plazaviva' : this.currentSucursal;
    };

    MesonCRM.prototype.renderCaja = function () {
        this.ensureCaja();
        const service = cajaService();
        const sucursal = this.cajaSucursal;
        const open = service.getOpen(sucursal);
        const sesiones = service.getSessions({ sucursal }).slice().sort((a, b) => Number(b.id) - Number(a.id));
        const summary = open ? service.getSessionSummary(open.id) : null;
        const movs = summary?.movements?.slice().sort((a, b) => Number(b.id) - Number(a.id)) || [];
        const methods = summary?.methods || { efectivo: 0, tarjeta: 0, transferencia: 0, bizum: 0, otros: 0 };
        const branchOptions = DataStore.getSucursales().map(s => `<option value="${esc(s.id)}" ${s.id === sucursal ? 'selected' : ''}>${esc(s.nombre)}</option>`).join('');
        const methodLabels = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia', bizum: 'Bizum', otros: 'Otros' };
        const methodIcons = { efectivo: 'fa-money-bill-wave', tarjeta: 'fa-credit-card', transferencia: 'fa-building-columns', bizum: 'fa-mobile-screen', otros: 'fa-ellipsis' };

        return `<div class="cash-page">
            <div class="cash-header card">
                <div><h3><i class="fas fa-vault"></i> Control de caja</h3><p>${open ? `Sesión #${open.id} abierta por ${esc(open.usuario)} a las ${esc(open.horaApertura)}` : 'No hay una caja abierta en esta sucursal'}</p></div>
                <div class="cash-header-actions"><select onchange="crm.cajaSetSucursal(this.value)">${branchOptions}</select>${open ? `<button class="btn btn-warning" onclick="crm.cajaOpenClose()"><i class="fas fa-lock"></i> Cerrar caja</button>` : `<button class="btn btn-primary" onclick="crm.cajaOpenSession()"><i class="fas fa-lock-open"></i> Abrir caja</button>`}</div>
            </div>
            <div class="cash-kpis">
                <article class="cash-kpi"><span>Ventas netas</span><strong>${money(summary?.salesNet || 0)}</strong><small>${summary?.salesCount || 0} operaciones</small></article>
                <article class="cash-kpi"><span>Efectivo teórico</span><strong>${money(summary?.expectedCash || 0)}</strong><small>Incluye efectivo de pagos mixtos</small></article>
                <article class="cash-kpi"><span>Propinas</span><strong>${money(summary?.tips || 0)}</strong><small>Separadas de la venta neta</small></article>
                <article class="cash-kpi"><span>Entradas / salidas</span><strong>${money((summary?.manualEntries || 0) - (summary?.manualWithdrawals || 0))}</strong><small>${money(summary?.manualEntries || 0)} / ${money(summary?.manualWithdrawals || 0)}</small></article>
            </div>
            <div class="cash-grid">
                <section class="card"><div class="card-header"><h3 class="card-title">Cobros por método</h3>${open ? `<button class="btn btn-sm btn-secondary" onclick="crm.cajaOpenMovement()"><i class="fas fa-plus"></i> Movimiento</button>` : ''}</div>
                    <div class="cash-methods">${Object.keys(methodLabels).map(method => `<div><span class="cash-method-icon"><i class="fas ${methodIcons[method]}"></i></span><span>${methodLabels[method]}</span><strong>${money(methods[method] || 0)}</strong></div>`).join('')}</div>
                </section>
                <section class="card"><div class="card-header"><h3 class="card-title">Últimos movimientos</h3></div>
                    <div class="cash-movements">${movs.slice(0, 12).map(m => `<div class="cash-movement"><span class="cash-movement-type ${esc(m.tipo)}"><i class="fas ${m.tipo === 'salida' ? 'fa-arrow-up' : m.tipo === 'venta' ? 'fa-receipt' : 'fa-arrow-down'}"></i></span><div><strong>${esc(m.concepto)}</strong><small>${esc(m.hora)} · ${esc(m.usuario)} · ${esc(m.metodo || 'efectivo')}${m.propina ? ` · Propina ${money(m.propina)}` : ''}</small></div><b class="${m.tipo === 'salida' ? 'negative' : ''}">${m.tipo === 'salida' ? '−' : '+'}${money(m.importe)}</b></div>`).join('') || '<div class="empty-state">Todavía no hay movimientos en esta sesión.</div>'}</div>
                </section>
            </div>
            <section class="card"><div class="card-header"><h3 class="card-title">Historial de cierres</h3></div>
                <div class="table-responsive"><table class="data-table"><thead><tr><th>Sesión</th><th>Apertura</th><th>Cierre</th><th>Ventas</th><th>Propinas</th><th>Teórico</th><th>Real</th><th>Diferencia</th><th>Usuario</th></tr></thead><tbody>${sesiones.filter(s => s.estado === 'cerrada').slice(0, 10).map(s => `<tr><td>#${s.id}</td><td>${esc(s.fechaApertura)} ${esc(s.horaApertura)}</td><td>${esc(s.fechaCierre)} ${esc(s.horaCierre)}</td><td>${money(s.ventasNetas || 0)}</td><td>${money(s.propinas || 0)}</td><td>${money(s.efectivoTeorico)}</td><td>${money(s.efectivoReal)}</td><td class="${Number(s.diferencia) < 0 ? 'cash-negative' : 'cash-positive'}">${money(s.diferencia)}</td><td>${esc(s.usuarioCierre || s.usuario)}</td></tr>`).join('') || '<tr><td colspan="9" class="empty-state">No hay cierres registrados.</td></tr>'}</tbody></table></div>
            </section>
        </div>`;
    };

    MesonCRM.prototype.cajaSetSucursal = function (value) {
        this.cajaSucursal = value;
        document.getElementById('contentArea').innerHTML = this.renderCaja();
    };

    MesonCRM.prototype.cajaOpenSession = function () {
        this.openModal('Abrir caja', `<form onsubmit="crm.cajaCreateSession(event)"><div class="form-group"><label class="form-label">Fondo inicial en efectivo</label><input id="cashOpening" class="form-input" type="number" min="0" step="0.01" value="0" required></div><button class="btn btn-primary" style="width:100%"><i class="fas fa-lock-open"></i> Confirmar apertura</button></form>`);
    };

    MesonCRM.prototype.cajaCreateSession = function (event) {
        event.preventDefault();
        const result = cajaService().openSession({ sucursal: this.cajaSucursal, fondoInicial: Number(document.getElementById('cashOpening').value || 0), usuario: this.currentUser?.nombre || 'Usuario' });
        if (!result?.ok) return this.showToast(result?.message || 'No se pudo abrir la caja.', 'error');
        this.closeModal(); this.showToast('Caja abierta correctamente', 'success'); this.navigateTo('caja');
    };

    MesonCRM.prototype.cajaOpenMovement = function () {
        this.openModal('Registrar movimiento', `<form onsubmit="crm.cajaCreateMovement(event)"><div class="grid-2"><div class="form-group"><label class="form-label">Tipo</label><select id="cashMovementType" class="form-select"><option value="entrada">Entrada</option><option value="salida">Salida / retiro</option></select></div><div class="form-group"><label class="form-label">Importe</label><input id="cashMovementAmount" class="form-input" type="number" min="0.01" step="0.01" required></div></div><div class="form-group"><label class="form-label">Concepto</label><input id="cashMovementConcept" class="form-input" maxlength="100" required placeholder="Ej. compra urgente o retiro de efectivo"></div><button class="btn btn-primary" style="width:100%">Guardar movimiento</button></form>`);
    };

    MesonCRM.prototype.cajaCreateMovement = function (event) {
        event.preventDefault();
        const result = cajaService().addManualMovement({ sucursal: this.cajaSucursal, tipo: document.getElementById('cashMovementType').value, concepto: document.getElementById('cashMovementConcept').value.trim(), importe: Number(document.getElementById('cashMovementAmount').value), usuario: this.currentUser?.nombre || 'Usuario' });
        if (!result?.ok) return this.showToast(result?.message || 'No se pudo registrar el movimiento.', 'error');
        this.closeModal(); this.showToast('Movimiento registrado', 'success'); this.navigateTo('caja');
    };

    MesonCRM.prototype.cajaOpenClose = function () {
        const open = cajaService().getOpen(this.cajaSucursal);
        if (!open) return;
        const theoretical = cajaService().calculateExpectedCash(open.id);
        this.openModal('Cerrar y arquear caja', `<form onsubmit="crm.cajaCloseSession(event)"><div class="payment-total"><span>Efectivo teórico</span><strong>${money(theoretical)}</strong></div><div class="form-group"><label class="form-label">Efectivo real contado</label><input id="cashReal" class="form-input" type="number" min="0" step="0.01" value="${Number(theoretical).toFixed(2)}" required></div><div class="form-group"><label class="form-label">Observaciones</label><textarea id="cashNotes" class="form-textarea" placeholder="Incidencias del turno"></textarea></div><button class="btn btn-warning" style="width:100%"><i class="fas fa-lock"></i> Confirmar cierre</button></form>`);
    };

    MesonCRM.prototype.cajaCloseSession = function (event) {
        event.preventDefault();
        const result = cajaService().closeSession({ sucursal: this.cajaSucursal, efectivoReal: Number(document.getElementById('cashReal').value || 0), observaciones: document.getElementById('cashNotes').value.trim(), usuario: this.currentUser?.nombre || 'Usuario' });
        if (!result?.ok) return this.showToast(result?.message || 'No se pudo cerrar la caja.', 'error');
        const difference = result.session.diferencia;
        this.closeModal(); this.showToast(`Caja cerrada. Diferencia: ${money(difference)}`, Math.abs(difference) < 0.01 ? 'success' : 'warning'); this.navigateTo('caja');
    };
})();
