// TPV Profesional 2.0 — Mesón CRM v3.0 Sprint 7.3
(function () {
    const money = value => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0));
    const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));

    MesonCRM.prototype.ensureTPV = function () {
        if (!Array.isArray(this.tpvCart)) this.tpvCart = [];
        if (!this.tpvMesa) this.tpvMesa = 'Mostrador';
        if (!this.tpvSearch) this.tpvSearch = '';
        if (!this.tpvCategory) this.tpvCategory = 'todas';
        window.TPVService?.ensureCollections?.();
        if (!this.tpvCuentaId) this.tpvCuentaId = null;
    };

    MesonCRM.prototype.tpvSucursalActual = function () {
        return this.tpvSucursal || (this.currentSucursal === 'todas' ? 'plazaviva' : this.currentSucursal);
    };

    MesonCRM.prototype.tpvTotals = function () {
        return window.TPVService?.calculateTotals?.(this.tpvCart, 0.10) || { subtotal: 0, tax: 0, total: 0 };
    };

    MesonCRM.prototype.renderTPV = function () {
        this.ensureTPV();
        const query = this.tpvSearch.toLowerCase();
        const categories = [...new Set(DataStore.getMenu().map(p => p.categoria))];
        const products = DataStore.getMenu().filter(p => p.disponible !== false)
            .filter(p => this.tpvCategory === 'todas' || p.categoria === this.tpvCategory)
            .filter(p => !query || `${p.nombre} ${p.descripcion} ${p.categoria}`.toLowerCase().includes(query));
        const { subtotal, tax, total } = this.tpvTotals();
        const sucursal = this.tpvSucursalActual();
        const availableTables = window.TPVService?.getAvailableTables?.(sucursal) || [];
        const openCount = window.TPVService?.getOpenAccountCount?.({ sucursal }) || 0;

        return `<div class="tpv-pro-toolbar card">
            <div><strong><i class="fas fa-bolt"></i> TPV Profesional</strong><small>${this.tpvCuentaId ? 'Cuenta abierta recuperada' : 'Nueva cuenta'} · ${esc(sucursal)}</small></div>
            <div class="tpv-pro-actions">
                <button class="btn btn-secondary" onclick="crm.tpvOpenAccounts()"><i class="fas fa-folder-open"></i> Cuentas abiertas <span class="tpv-count">${openCount}</span></button>
                <button class="btn btn-secondary" onclick="crm.tpvOpenHistory()"><i class="fas fa-clock-rotate-left"></i> Historial</button>
                <button class="btn btn-secondary" ${!this.tpvCart.length ? 'disabled' : ''} onclick="crm.tpvSaveAccount()"><i class="fas fa-floppy-disk"></i> Guardar cuenta</button>
            </div>
        </div>
        <div class="tpv-layout">
            <section class="tpv-products card">
                <div class="card-header tpv-toolbar">
                    <div><h3 class="card-title"><i class="fas fa-cash-register"></i> Terminal de venta</h3><small>Selecciona productos para crear una cuenta</small></div>
                    <div class="tpv-search"><i class="fas fa-search"></i><input value="${esc(this.tpvSearch)}" placeholder="Buscar producto..." oninput="crm.tpvSetSearch(this.value)"></div>
                </div>
                <div class="tpv-categories">
                    <button class="tpv-chip ${this.tpvCategory === 'todas' ? 'active' : ''}" onclick="crm.tpvSetCategory('todas')">Todos</button>
                    ${categories.map(c => `<button class="tpv-chip ${this.tpvCategory === c ? 'active' : ''}" onclick="crm.tpvSetCategory('${esc(c)}')">${esc(c)}</button>`).join('')}
                </div>
                <div class="tpv-product-grid">
                    ${products.map(p => `<button class="tpv-product" onclick="crm.tpvAdd(${p.id})">
                        <span class="tpv-product-icon">${p.imagen || '🍽️'}</span><span class="tpv-product-name">${esc(p.nombre)}</span>
                        <span class="tpv-product-category">${esc(p.categoria)}</span><strong>${money(p.precio)}</strong>
                    </button>`).join('') || '<div class="empty-state">No hay productos que coincidan.</div>'}
                </div>
            </section>
            <aside class="tpv-cart card">
                <div class="card-header"><div><h3 class="card-title">Cuenta actual</h3><small>${this.tpvCuentaId ? `ID ${esc(this.tpvCuentaId)}` : 'Sin guardar'}</small></div><button class="btn btn-sm btn-secondary" onclick="crm.tpvClear()"><i class="fas fa-trash"></i></button></div>
                <div class="tpv-table-select"><label>Mesa / servicio</label><select onchange="crm.tpvChangeTable(this.value)"><option ${this.tpvMesa === 'Mostrador' ? 'selected' : ''}>Mostrador</option>${availableTables.map(m => { const name=m.nombre || `Mesa ${m.numero}`; return `<option ${this.tpvMesa === name ? 'selected' : ''}>${esc(name)}</option>`; }).join('')}</select></div>
                <div class="tpv-cart-items">
                    ${this.tpvCart.map(i => `<div class="tpv-cart-row"><div><strong>${esc(i.nombre)}</strong><small>${money(i.precio)} c/u</small></div><div class="tpv-qty"><button onclick="crm.tpvQty(${i.id},-1)">−</button><span>${i.cantidad}</span><button onclick="crm.tpvQty(${i.id},1)">+</button></div><strong>${money(i.precio * i.cantidad)}</strong></div>`).join('') || '<div class="tpv-empty"><i class="fas fa-basket-shopping"></i><p>La cuenta está vacía</p></div>'}
                </div>
                <div class="tpv-totals"><div><span>Subtotal</span><strong>${money(subtotal)}</strong></div><div><span>IVA (10%)</span><strong>${money(tax)}</strong></div><div class="total"><span>Total</span><strong>${money(total)}</strong></div></div>
                <div class="tpv-actions-stack"><button class="btn btn-secondary" ${!this.tpvCart.length ? 'disabled' : ''} onclick="crm.tpvSaveAccount()"><i class="fas fa-pause"></i> Dejar cuenta abierta</button><button class="btn btn-secondary tpv-send-kitchen" ${!this.tpvCart.length ? 'disabled' : ''} onclick="crm.tpvSendToKitchen()"><i class="fas fa-fire-burner"></i> Enviar a cocina</button><button class="btn btn-primary tpv-pay" ${!this.tpvCart.length ? 'disabled' : ''} onclick="crm.tpvOpenPayment()"><i class="fas fa-credit-card"></i> Cobrar ${money(total)}</button></div>
            </aside>
        </div>`;
    };

    MesonCRM.prototype.tpvRefresh = function () { this.navigateTo('tpv'); };
    MesonCRM.prototype.tpvSetSearch = function (value) { this.tpvSearch = value; clearTimeout(this.tpvSearchTimer); this.tpvSearchTimer = setTimeout(() => this.tpvRefresh(), 160); };
    MesonCRM.prototype.tpvSetCategory = function (value) { this.tpvCategory = value; this.tpvRefresh(); };
    MesonCRM.prototype.tpvAdd = function (id) { this.ensureTPV(); const p=DataStore.getMenu().find(x=>x.id===id); if(!p)return; const row=this.tpvCart.find(x=>x.id===id); row?row.cantidad++:this.tpvCart.push({id:p.id,nombre:p.nombre,precio:Number(p.precio),cantidad:1}); this.tpvRefresh(); };
    MesonCRM.prototype.tpvQty = function (id, delta) { const row=this.tpvCart.find(x=>x.id===id); if(!row)return; row.cantidad+=delta; if(row.cantidad<=0)this.tpvCart=this.tpvCart.filter(x=>x.id!==id); this.tpvRefresh(); };
    MesonCRM.prototype.tpvClear = function () { this.tpvCart=[]; this.tpvCuentaId=null; this.tpvMesa='Mostrador'; this.tpvRefresh(); };
    MesonCRM.prototype.tpvChangeTable = function (mesa) { this.tpvMesa=mesa; };

    MesonCRM.prototype.tpvSaveAccount = function () {
        const result = window.TPVService?.saveAccount?.({
            id: this.tpvCuentaId,
            mesa: this.tpvMesa || 'Mostrador',
            sucursal: this.tpvSucursalActual(),
            items: this.tpvCart,
            taxRate: 0.10
        });
        if (!result?.ok) return this.showToast(result?.message || 'No se pudo guardar la cuenta.', 'error');
        this.tpvCuentaId = result.account.id;
        this.showToast(`Cuenta de ${result.account.mesa} guardada`, 'success');
        this.tpvRefresh();
    };

    MesonCRM.prototype.tpvOpenAccounts = function () {
        this.ensureTPV(); const sucursal=this.tpvSucursalActual();
        const accounts=(window.TPVService?.getAccounts?.({estado:'abierta',sucursal})||[]).slice().sort((a,b)=>String(b.actualizadaEn).localeCompare(String(a.actualizadaEn)));
        this.openModal('Cuentas abiertas', `<div class="tpv-open-list">${accounts.map(c=>`<div class="tpv-open-row"><div><strong>${esc(c.mesa)}</strong><small>${c.items.reduce((s,i)=>s+i.cantidad,0)} artículos · ${new Date(c.actualizadaEn).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}</small></div><strong>${money(c.total)}</strong><div><button class="btn btn-sm btn-primary" onclick="crm.tpvLoadAccount('${c.id}')"><i class="fas fa-arrow-up-right-from-square"></i> Abrir</button><button class="btn btn-sm btn-secondary" onclick="crm.tpvDeleteAccount('${c.id}')"><i class="fas fa-trash"></i></button></div></div>`).join('')||'<div class="empty-state">No hay cuentas abiertas en esta sucursal.</div>'}</div>`);
    };
    MesonCRM.prototype.tpvLoadAccount = function (id) { const c=window.TPVService?.getAccountById?.(id); if(!c||c.estado!=='abierta')return; this.tpvCuentaId=c.id; this.tpvMesa=c.mesa; this.tpvSucursal=c.sucursal; this.tpvCart=c.items.map(i=>({...i})); this.closeModal(); this.tpvRefresh(); };
    MesonCRM.prototype.tpvDeleteAccount = function (id) { const c=window.TPVService?.getAccountById?.(id); if(!c)return; if(!confirm(`¿Eliminar la cuenta abierta de ${c.mesa}?`))return; if(!window.TPVService?.deleteAccount?.(id))return this.showToast('No se pudo eliminar la cuenta.','error'); if(this.tpvCuentaId===id)this.tpvClear(); this.closeModal(); this.tpvOpenAccounts(); };

    MesonCRM.prototype.tpvSendToKitchen = function () {
        const accountResult = window.TPVService?.saveAccount?.({
            id: this.tpvCuentaId,
            mesa: this.tpvMesa || 'Mostrador',
            sucursal: this.tpvSucursalActual(),
            items: this.tpvCart,
            taxRate: 0.10
        });
        if (!accountResult?.ok) return this.showToast(accountResult?.message || 'No se pudo guardar la cuenta.', 'error');
        this.tpvCuentaId = accountResult.account.id;
        const result = window.TPVService?.createKitchenOrder?.({
            accountId: this.tpvCuentaId,
            mesa: this.tpvMesa || 'Mostrador',
            sucursal: this.tpvSucursalActual(),
            items: this.tpvCart,
            taxRate: 0.10,
            origen: 'TPV'
        });
        if (!result?.ok) return this.showToast(result?.message || 'No se pudo enviar la comanda.', result?.duplicate ? 'warning' : 'error');
        this.showToast(`Comanda #${result.order.id} enviada a cocina`, 'success');
        this.navigateTo('cocina');
    };

    MesonCRM.prototype.tpvOpenPayment = function () {
        if (!this.tpvCart?.length) return; const {total}=this.tpvTotals();
        this.openModal('Cobrar cuenta', `<form onsubmit="crm.tpvCompletePayment(event)" oninput="crm.tpvUpdatePaymentPreview()">
            <div class="payment-total"><span>Total inicial</span><strong id="tpvBaseTotal">${money(total)}</strong></div>
            <div class="payment-methods">
                <label><input type="radio" name="paymentMethod" value="efectivo" checked onchange="crm.tpvToggleMixed()"><i class="fas fa-money-bill-wave"></i><span>Efectivo</span></label>
                <label><input type="radio" name="paymentMethod" value="tarjeta" onchange="crm.tpvToggleMixed()"><i class="fas fa-credit-card"></i><span>Tarjeta</span></label>
                <label><input type="radio" name="paymentMethod" value="mixto" onchange="crm.tpvToggleMixed()"><i class="fas fa-code-branch"></i><span>Mixto</span></label>
            </div>
            <div class="grid-2"><div class="form-group"><label class="form-label">Descuento (%)</label><input class="form-input" id="tpvDiscountPct" type="number" min="0" max="100" step="1" value="0"></div><div class="form-group"><label class="form-label">Invitación (MXN)</label><input class="form-input" id="tpvInvitation" type="number" min="0" step="0.01" value="0"></div></div>
            <div class="grid-2"><div class="form-group"><label class="form-label">Propina (MXN)</label><input class="form-input" id="tpvTip" type="number" min="0" step="0.01" value="0"></div><div class="form-group"><label class="form-label">Dividir entre</label><input class="form-input" id="tpvSplit" type="number" min="1" max="30" step="1" value="1"></div></div>
            <div id="tpvMixedFields" class="tpv-mixed-fields" hidden><div class="form-group"><label class="form-label">Efectivo (MXN)</label><input class="form-input" id="tpvCash" type="number" min="0" step="0.01" value="0"></div><div class="form-group"><label class="form-label">Tarjeta (MXN)</label><input class="form-input" id="tpvCard" type="number" min="0" step="0.01" value="0"></div></div>
            <div class="tpv-payment-preview"><div><span>Total final</span><strong id="tpvFinalTotal">${money(total)}</strong></div><div><span>Por persona</span><strong id="tpvPerPerson">${money(total)}</strong></div></div>
            <p id="tpvPaymentError" class="form-error" hidden></p><button class="btn btn-primary" style="width:100%"><i class="fas fa-check"></i> Confirmar cobro</button>
        </form>`); setTimeout(()=>this.tpvUpdatePaymentPreview(),0);
    };
    MesonCRM.prototype.tpvToggleMixed = function () { const mixed=document.querySelector('input[name="paymentMethod"]:checked')?.value==='mixto'; const box=document.getElementById('tpvMixedFields'); if(box)box.hidden=!mixed; this.tpvUpdatePaymentPreview(); };
    MesonCRM.prototype.tpvPaymentData = function () { const {subtotal,tax}=this.tpvTotals(), base=subtotal+tax; const pct=Math.min(100,Math.max(0,Number(document.getElementById('tpvDiscountPct')?.value||0))); const invitation=Math.max(0,Number(document.getElementById('tpvInvitation')?.value||0)); const discount=Math.min(base,(base*pct/100)+invitation); const tip=Math.max(0,Number(document.getElementById('tpvTip')?.value||0)); const split=Math.max(1,Math.round(Number(document.getElementById('tpvSplit')?.value||1))); const total=Math.max(0,base-discount), totalCobrado=total+tip; return {subtotal,tax,base,pct,invitation,discount,tip,split,total,totalCobrado}; };
    MesonCRM.prototype.tpvUpdatePaymentPreview = function () { const d=this.tpvPaymentData(); const a=document.getElementById('tpvFinalTotal'),b=document.getElementById('tpvPerPerson'); if(a)a.textContent=money(d.totalCobrado); if(b)b.textContent=money(d.totalCobrado/d.split); };

    MesonCRM.prototype.tpvCompletePayment = function (event) {
        event.preventDefault();
        const d=this.tpvPaymentData();
        const method=document.querySelector('input[name="paymentMethod"]:checked')?.value || 'efectivo';
        const error=document.getElementById('tpvPaymentError');
        let pagos={};
        if(method==='mixto'){
            const cash=Math.max(0,Number(document.getElementById('tpvCash')?.value||0));
            const card=Math.max(0,Number(document.getElementById('tpvCard')?.value||0));
            if(Math.abs((cash+card)-d.totalCobrado)>0.01){ error.hidden=false; error.textContent=`El efectivo y la tarjeta deben sumar ${money(d.totalCobrado)}.`; return; }
            pagos={efectivo:Number(cash.toFixed(2)),tarjeta:Number(card.toFixed(2))};
        } else pagos={[method]:Number(d.totalCobrado.toFixed(2))};

        const result=window.TPVService?.completePayment?.({
            accountId:this.tpvCuentaId,
            mesa:this.tpvMesa||'Mostrador',
            sucursal:this.tpvSucursalActual(),
            items:this.tpvCart,
            method,
            payments:pagos,
            payment:d,
            usuario:this.currentUser?.nombre||this.currentUser?.username||'TPV'
        });
        if(!result?.ok){ error.hidden=false; error.textContent=result?.message||'No se pudo completar el cobro.'; return; }
        const order=result.order;
        this.tpvLastTicket=order; this.tpvCart=[]; this.tpvCuentaId=null; this.closeModal(); this.openModal(`Ticket #${order.id}`,this.tpvTicketHTML(order)); this.showToast('Cobro registrado correctamente','success');
    };

    MesonCRM.prototype.tpvOpenHistory = function () { const sucursal=this.tpvSucursalActual(); const rows=(window.TPVService?.getOrders?.({estado:'pagado',sucursal})||[]).slice().sort((a,b)=>`${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`)).slice(0,30); this.openModal('Historial de tickets',`<div class="tpv-history-list">${rows.map(o=>`<div class="tpv-history-row"><div><strong>Ticket #${o.id} · ${esc(o.mesa)}</strong><small>${o.fecha} ${o.hora} · ${esc(o.metodoPago||'—')}</small></div><strong>${money(o.totalCobrado??o.total)}</strong><button class="btn btn-sm btn-secondary" onclick="crm.tpvViewTicket(${o.id})"><i class="fas fa-receipt"></i></button></div>`).join('')||'<div class="empty-state">Todavía no hay tickets cobrados.</div>'}</div>`); };
    MesonCRM.prototype.tpvViewTicket = function (id) { const o=window.TPVService?.getOrderById?.(id); if(!o)return; this.tpvLastTicket=o; this.closeModal(); this.openModal(`Ticket #${o.id}`,this.tpvTicketHTML(o)); };
    MesonCRM.prototype.tpvTicketHTML = function (o) { return window.TicketService?.render?.(o) || '<div class="empty-state">No se pudo generar el ticket.</div>'; };
    MesonCRM.prototype.tpvPrintTicket = function () { const result=window.TicketService?.print?.(this.tpvLastTicket); if(!result?.ok)this.showToast(result?.message||'No se pudo imprimir el ticket.','error'); };
})();
