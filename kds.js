// MESÓN DE LOS REYES — Cocina KDS v1.7
(function () {
    const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
    const STATUS = {
        pendiente: { label: 'Pendiente', icon: 'fa-clock', next: 'en preparación', nextLabel: 'Empezar' },
        'en preparación': { label: 'Preparación', icon: 'fa-fire-burner', next: 'listo', nextLabel: 'Marcar lista' },
        listo: { label: 'Lista', icon: 'fa-bell-concierge', next: 'servido', nextLabel: 'Servida' },
        servido: { label: 'Servida', icon: 'fa-check', next: null, nextLabel: '' }
    };
    const normalize = estado => {
        const e = String(estado || '').toLowerCase();
        if (['pendiente','nuevo','enviado'].includes(e)) return 'pendiente';
        if (['en preparación','en preparacion','preparando'].includes(e)) return 'en preparación';
        if (['listo','lista'].includes(e)) return 'listo';
        if (['servido','servida'].includes(e)) return 'servido';
        return e;
    };
    const elapsedMinutes = order => {
        const stamp = new Date(`${order.fecha || new Date().toLocaleDateString('en-CA')}T${order.hora || '00:00'}:00`);
        const value = Math.floor((Date.now() - stamp.getTime()) / 60000);
        return Number.isFinite(value) ? Math.max(0, value) : 0;
    };

    MesonCRM.prototype.ensureKDS = function () {
        if (!this.kdsFilter) this.kdsFilter = 'activos';
        if (!this.kdsSearch) this.kdsSearch = '';
        if (!this.kdsSort) this.kdsSort = 'antiguos';
        if (!this.kdsPriority) this.kdsPriority = {};
    };

    MesonCRM.prototype.getKitchenOrders = function () {
        this.ensureKDS();
        const query = this.kdsSearch.trim().toLowerCase();
        let orders = (CRM_DATA.pedidos || []).filter(o => normalize(o.estado) !== 'pagado');
        if (this.currentSucursal !== 'todas') orders = orders.filter(o => o.sucursal === this.currentSucursal);
        if (this.kdsFilter === 'activos') orders = orders.filter(o => ['pendiente','en preparación','listo'].includes(normalize(o.estado)));
        else if (this.kdsFilter !== 'todos') orders = orders.filter(o => normalize(o.estado) === this.kdsFilter);
        if (query) orders = orders.filter(o => `${o.id} ${o.mesa} ${(o.items||[]).map(i=>i.plato).join(' ')}`.toLowerCase().includes(query));
        return orders.sort((a,b) => {
            const pa = this.kdsPriority[a.id] ? 1 : 0, pb = this.kdsPriority[b.id] ? 1 : 0;
            if (pa !== pb) return pb-pa;
            const da = new Date(`${a.fecha}T${a.hora||'00:00'}`), db = new Date(`${b.fecha}T${b.hora||'00:00'}`);
            return this.kdsSort === 'recientes' ? db-da : da-db;
        });
    };

    MesonCRM.prototype.renderCocina = function () {
        this.ensureKDS();
        const all = (CRM_DATA.pedidos || []).filter(o => normalize(o.estado) !== 'pagado' && (this.currentSucursal === 'todas' || o.sucursal === this.currentSucursal));
        const count = state => all.filter(o => normalize(o.estado) === state).length;
        const orders = this.getKitchenOrders();
        const avg = all.filter(o => ['listo','servido'].includes(normalize(o.estado))).map(elapsedMinutes);
        const avgMinutes = avg.length ? Math.round(avg.reduce((a,b)=>a+b,0)/avg.length) : 0;
        return `<div class="kds-page">
            <div class="kds-summary">
                <button onclick="crm.kdsSetFilter('pendiente')"><span>Pendientes</span><strong>${count('pendiente')}</strong></button>
                <button onclick="crm.kdsSetFilter('en preparación')"><span>Preparación</span><strong>${count('en preparación')}</strong></button>
                <button onclick="crm.kdsSetFilter('listo')"><span>Listas</span><strong>${count('listo')}</strong></button>
                <div><span>Tiempo medio</span><strong>${avgMinutes} min</strong></div>
            </div>
            <div class="card kds-toolbar">
                <div class="kds-filters">
                    ${[['activos','Activas'],['pendiente','Pendientes'],['en preparación','Preparación'],['listo','Listas'],['servido','Servidas'],['todos','Todas']].map(([v,l])=>`<button class="tpv-chip ${this.kdsFilter===v?'active':''}" onclick="crm.kdsSetFilter('${v}')">${l}</button>`).join('')}
                </div>
                <div class="kds-tools"><div class="tpv-search"><i class="fas fa-search"></i><input value="${esc(this.kdsSearch)}" placeholder="Mesa, plato o comanda..." oninput="crm.kdsSetSearch(this.value)"></div><select class="form-select" onchange="crm.kdsSort=this.value;crm.navigateTo('cocina')"><option value="antiguos" ${this.kdsSort==='antiguos'?'selected':''}>Más antiguas</option><option value="recientes" ${this.kdsSort==='recientes'?'selected':''}>Más recientes</option></select></div>
            </div>
            <div class="kds-board">
                ${orders.map(o => this.kdsOrderCard(o)).join('') || `<div class="card kds-empty"><i class="fas fa-circle-check"></i><h3>Cocina al día</h3><p>No hay comandas en este filtro.</p></div>`}
            </div>
        </div>`;
    };

    MesonCRM.prototype.kdsOrderCard = function (o) {
        const state = normalize(o.estado), meta = STATUS[state] || STATUS.pendiente;
        const mins = elapsedMinutes(o), urgency = mins >= 30 ? 'critical' : mins >= 15 ? 'warning' : 'normal';
        const priority = !!this.kdsPriority[o.id];
        return `<article class="kds-ticket ${state.replace(/\s/g,'-')} ${urgency} ${priority?'priority':''}">
            <header><div><span class="kds-id">#${o.id}</span><strong>${esc(o.mesa || 'Mostrador')}</strong><small>${esc(o.sucursal || '')}</small></div><div class="kds-time"><i class="fas fa-stopwatch"></i><strong>${mins} min</strong><small>${esc(o.hora || '')}</small></div></header>
            <div class="kds-status"><i class="fas ${meta.icon}"></i>${meta.label}${priority?'<span>PRIORIDAD</span>':''}</div>
            <div class="kds-items">${(o.items||[]).map(i=>`<div><b>${Number(i.cantidad)||1}×</b><span>${esc(i.plato || i.nombre)}</span>${i.nota?`<small>${esc(i.nota)}</small>`:''}</div>`).join('')}</div>
            <footer><button class="btn btn-sm btn-secondary" onclick="crm.kdsTogglePriority(${o.id})"><i class="fas fa-triangle-exclamation"></i></button>${state==='servido'?`<button class="btn btn-primary" onclick="crm.kdsOpenPayment(${o.id})"><i class="fas fa-cash-register"></i> Cobrar / propina</button>`:(meta.next?`<button class="btn btn-primary" onclick="crm.kdsAdvance(${o.id},'${meta.next}')">${meta.nextLabel}<i class="fas fa-arrow-right"></i></button>`:'<span class="kds-done">Comanda completada</span>')}</footer>
        </article>`;
    };

    MesonCRM.prototype.kdsSetFilter = function (value) { this.kdsFilter=value; this.navigateTo('cocina'); };
    MesonCRM.prototype.kdsSetSearch = function (value) { this.kdsSearch=value; clearTimeout(this.kdsTimer); this.kdsTimer=setTimeout(()=>this.navigateTo('cocina'),150); };
    MesonCRM.prototype.kdsTogglePriority = function (id) { this.kdsPriority[id]=!this.kdsPriority[id]; this.navigateTo('cocina'); };
    MesonCRM.prototype.kdsAdvance = function (id, next) {
        const result = window.KDSService?.advanceOrder?.(id, next);
        if (!result?.ok) return this.showToast(result?.message || 'No se pudo actualizar la comanda.', 'error');
        this.showToast(`Comanda #${id}: ${STATUS[window.KDSService.normalize(result.order.estado)]?.label || result.order.estado}`, 'success');
        this.navigateTo('cocina');
    };


    MesonCRM.prototype.kdsOpenPayment = function (id) {
        const order=(CRM_DATA.pedidos||[]).find(o=>Number(o.id)===Number(id));
        if(!order) return this.showToast('Comanda no encontrada','error');
        const base=Number(order.total || (Number(order.subtotal||0)+Number(order.impuestos||0)-Number(order.descuento||0)));
        this.openModal(`Cobrar comanda #${order.id}`, `<form onsubmit="crm.kdsCompletePayment(event,${order.id})">
            <div class="payment-total"><span>Total consumición</span><strong>${new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(base)}</strong></div>
            <div class="payment-methods">
                <label><input type="radio" name="kdsPaymentMethod" value="efectivo" checked><i class="fas fa-money-bill-wave"></i><span>Efectivo</span></label>
                <label><input type="radio" name="kdsPaymentMethod" value="tarjeta"><i class="fas fa-credit-card"></i><span>Tarjeta</span></label>
                <label><input type="radio" name="kdsPaymentMethod" value="bizum"><i class="fas fa-mobile-screen"></i><span>Bizum</span></label>
                <label><input type="radio" name="kdsPaymentMethod" value="mixto"><i class="fas fa-code-branch"></i><span>Mixto</span></label>
            </div>
            <div class="form-group"><label class="form-label">Propina (MXN)</label><input class="form-input" id="kdsTip" type="number" min="0" step="0.01" value="${Number(order.propina||0).toFixed(2)}"></div>
            <div class="tip-suggestions"><button type="button" class="btn btn-sm btn-secondary" onclick="document.getElementById('kdsTip').value='${(base*.05).toFixed(2)}'">5%</button><button type="button" class="btn btn-sm btn-secondary" onclick="document.getElementById('kdsTip').value='${(base*.10).toFixed(2)}'">10%</button><button type="button" class="btn btn-sm btn-secondary" onclick="document.getElementById('kdsTip').value='${(base*.15).toFixed(2)}'">15%</button></div>
            <button class="btn btn-primary" style="width:100%"><i class="fas fa-check"></i> Confirmar cobro</button>
        </form>`);
    };

    MesonCRM.prototype.kdsCompletePayment = function (event,id) {
        event.preventDefault();
        const order=window.KDSService?.getOrder?.(id);
        if(!order) return this.showToast('Comanda no encontrada','error');
        const tip=Math.max(0,Number(document.getElementById('kdsTip')?.value||0));
        const method=document.querySelector('input[name="kdsPaymentMethod"]:checked')?.value || 'efectivo';
        const total=Number(order.total || (Number(order.subtotal||0)+Number(order.impuestos||0)-Number(order.descuento||0)));
        const amount=Number((total+tip).toFixed(2));
        const result=window.KDSService?.payOrder?.(id,{
            tip,
            method,
            payments:{[method]:amount},
            usuario:this.currentUser?.nombre||this.currentUser?.username||'KDS'
        });
        if(!result?.ok) return this.showToast(result?.message||'No se pudo completar el cobro.','error');
        const paid=result.order;
        this.tpvLastTicket=paid;
        this.closeModal();
        this.openModal(`Ticket #${paid.id}`, this.tpvTicketHTML(paid));
        this.showToast(`Comanda #${paid.id} cobrada. Propina: ${new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(paid.propina||0)}`,'success');
    };
})();
