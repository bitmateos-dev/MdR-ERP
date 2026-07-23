(function () {
  const esc = value => window.CRMUtils?.escapeHTML ? CRMUtils.escapeHTML(String(value ?? '')) : String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => `${Number(value || 0).toFixed(2)} €`;
  const slug = value => String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const proto = window.MesonCRM?.prototype;
  if (!proto) return;

  proto.ensureComandero = function () {
    if (!Array.isArray(this.comanderoCart)) this.comanderoCart = [];
    if (!this.comanderoMesa) this.comanderoMesa = '';
    if (!this.comanderoCategoria) this.comanderoCategoria = 'Todas';
    if (typeof this.comanderoSearch !== 'string') this.comanderoSearch = '';
    if (!this.comanderoSucursal) this.comanderoSucursal = this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva';
    if (!Array.isArray(CRM_DATA.tpvCuentas)) CRM_DATA.tpvCuentas = [];
    try {
      const saved = CRMStorage.get(`meson_comandero_draft_${this.currentUser?.id || 'guest'}`, null);
      if (saved && !this._comanderoDraftLoaded) {
        this.comanderoCart = Array.isArray(saved.items) ? saved.items : [];
        this.comanderoMesa = saved.mesa || this.comanderoMesa;
        this.comanderoSucursal = saved.sucursal || this.comanderoSucursal;
        this._comanderoDraftLoaded = true;
      }
    } catch (_) {}
  };

  proto.comanderoPersist = function () {
    this.ensureComandero();
    CRMStorage.set(`meson_comandero_draft_${this.currentUser?.id || 'guest'}`, {
      mesa: this.comanderoMesa,
      sucursal: this.comanderoSucursal,
      items: this.comanderoCart,
      savedAt: new Date().toISOString()
    });
  };

  proto.comanderoProducts = function () {
    this.ensureComandero();
    const q = slug(this.comanderoSearch);
    return (DataStore.getMenu?.() || CRM_DATA.menu || []).filter(p => {
      const available = p.disponible !== false && slug(p.estado) !== 'agotado';
      const category = this.comanderoCategoria === 'Todas' || p.categoria === this.comanderoCategoria;
      const match = !q || slug(`${p.nombre} ${p.categoria} ${p.descripcion || ''}`).includes(q);
      return available && category && match;
    });
  };

  proto.comanderoTables = function () {
    this.ensureComandero();
    return (DataStore.getMesas?.(this.comanderoSucursal) || CRM_DATA.mesas?.[this.comanderoSucursal] || [])
      .slice().sort((a,b) => Number(a.numero) - Number(b.numero));
  };

  proto.renderComandero = function () {
    this.ensureComandero();
    const products = this.comanderoProducts();
    const menu = DataStore.getMenu?.() || CRM_DATA.menu || [];
    const categories = ['Todas', ...new Set(menu.map(p => p.categoria).filter(Boolean))];
    const tables = this.comanderoTables();
    const subtotal = this.comanderoCart.reduce((sum, item) => sum + Number(item.precio || 0) * Number(item.cantidad || 0), 0);
    const units = this.comanderoCart.reduce((sum, item) => sum + Number(item.cantidad || 0), 0);
    const openAccounts = CRM_DATA.tpvCuentas.filter(c => c.estado === 'abierta' && c.sucursal === this.comanderoSucursal).length;

    return `<div class="waiter-page">
      <header class="waiter-header">
        <div><span class="eyebrow">Operativa de sala</span><h2>Comandero</h2><p>Pedido rápido para móvil y tablet.</p></div>
        <div class="waiter-header-actions">
          <select class="form-select" onchange="crm.comanderoSetSucursal(this.value)">${(DataStore.getSucursales?.() || []).filter(s => this.currentSucursal === 'todas' || s.id === this.currentSucursal).map(s => `<option value="${esc(s.id)}" ${this.comanderoSucursal===s.id?'selected':''}>${esc(s.nombre)}</option>`).join('')}</select>
          <button class="btn btn-secondary" onclick="crm.comanderoOpenAccounts()"><i class="fas fa-folder-open"></i> Abiertas <span class="waiter-count">${openAccounts}</span></button>
          <button class="btn btn-secondary" onclick="crm.navigateTo('mesas')"><i class="fas fa-chair"></i> Plano</button>
        </div>
      </header>

      <section class="waiter-layout">
        <div class="waiter-catalog">
          <div class="card waiter-table-picker">
            <div class="waiter-section-title"><div><small>Paso 1</small><h3>Selecciona una mesa</h3></div><strong>${esc(this.comanderoMesa || 'Sin seleccionar')}</strong></div>
            <div class="waiter-table-grid">${tables.map(m => {
              const name = m.nombre || `Mesa ${m.numero}`;
              const state = slug(m.estado || 'libre').replace(/\s/g,'-');
              return `<button class="waiter-table state-${state} ${this.comanderoMesa===name?'active':''}" onclick="crm.comanderoSelectTable('${esc(name)}')"><b>${esc(m.numero)}</b><span>${esc(m.zona || 'Salón')}</span><small>${esc(m.estado || 'libre')}</small></button>`;
            }).join('') || '<p class="empty-state">No hay mesas configuradas.</p>'}</div>
          </div>

          <div class="card waiter-products-card">
            <div class="waiter-product-toolbar">
              <div class="waiter-categories">${categories.map(c => `<button class="tpv-chip ${this.comanderoCategoria===c?'active':''}" onclick="crm.comanderoSetCategory('${esc(c)}')">${esc(c)}</button>`).join('')}</div>
              <div class="tpv-search"><i class="fas fa-search"></i><input value="${esc(this.comanderoSearch)}" placeholder="Buscar plato..." oninput="crm.comanderoSetSearch(this.value)"></div>
            </div>
            <div class="waiter-products">${products.map(p => `<button class="waiter-product" onclick="crm.comanderoAdd(${Number(p.id)})"><span class="waiter-product-icon">${esc(p.icono || '🍽️')}</span><span><b>${esc(p.nombre)}</b><small>${esc(p.categoria || '')}</small></span><strong>${money(p.precio)}</strong></button>`).join('') || '<div class="empty-state">No hay productos para este filtro.</div>'}</div>
          </div>
        </div>

        <aside class="card waiter-ticket">
          <div class="waiter-ticket-head"><div><small>Paso 2</small><h3>${esc(this.comanderoMesa || 'Nueva comanda')}</h3></div><button class="btn btn-sm btn-secondary" onclick="crm.comanderoClear()"><i class="fas fa-trash"></i></button></div>
          <div class="waiter-ticket-items">${this.comanderoCart.map((item,index) => `<div class="waiter-ticket-row">
            <div><b>${esc(item.nombre)}</b><small>${item.nota ? esc(item.nota) : 'Sin observaciones'}</small></div>
            <div class="waiter-qty"><button onclick="crm.comanderoQty(${index},-1)">−</button><span>${item.cantidad}</span><button onclick="crm.comanderoQty(${index},1)">+</button></div>
            <strong>${money(item.precio * item.cantidad)}</strong>
            <button class="waiter-note" onclick="crm.comanderoNote(${index})" title="Añadir nota"><i class="fas fa-comment"></i></button>
          </div>`).join('') || '<div class="tpv-empty"><i class="fas fa-clipboard-list"></i><p>Añade productos para comenzar.</p></div>'}</div>
          <div class="waiter-ticket-summary"><span>${units} unidades</span><strong>${money(subtotal)}</strong></div>
          <div class="waiter-ticket-actions">
            <button class="btn btn-secondary" ${!this.comanderoCart.length?'disabled':''} onclick="crm.comanderoSaveAccount()"><i class="fas fa-pause"></i> Guardar</button>
            <button class="btn btn-primary" ${!this.comanderoCart.length || !this.comanderoMesa?'disabled':''} onclick="crm.comanderoSendKitchen()"><i class="fas fa-fire-burner"></i> Enviar a cocina</button>
          </div>
        </aside>
      </section>
    </div>`;
  };

  proto.comanderoRefresh = function () { this.comanderoPersist(); if (this.currentView === 'comandero') this.navigateTo('comandero'); };
  proto.comanderoSetSucursal = function (id) { this.comanderoSucursal=id; this.comanderoMesa=''; this.comanderoRefresh(); };
  proto.comanderoSelectTable = function (name) { this.comanderoMesa=name; this.comanderoLoadForTable(name); };
  proto.comanderoSetCategory = function (category) { this.comanderoCategoria=category; this.comanderoRefresh(); };
  proto.comanderoSetSearch = function (value) { this.comanderoSearch=value; clearTimeout(this._comanderoSearchTimer); this._comanderoSearchTimer=setTimeout(()=>this.comanderoRefresh(),120); };
  proto.comanderoAdd = function (id) {
    const product=(DataStore.getMenu?.() || CRM_DATA.menu || []).find(p=>Number(p.id)===Number(id));
    if (!product) return this.showToast('Producto no encontrado','error');
    const row=this.comanderoCart.find(item=>Number(item.id)===Number(id) && !item.nota);
    row ? row.cantidad++ : this.comanderoCart.push({id:product.id,nombre:product.nombre,precio:Number(product.precio||0),cantidad:1,nota:''});
    this.comanderoRefresh();
  };
  proto.comanderoQty = function (index, delta) { const item=this.comanderoCart[index]; if(!item)return; item.cantidad+=delta; if(item.cantidad<=0)this.comanderoCart.splice(index,1); this.comanderoRefresh(); };
  proto.comanderoNote = function (index) { const item=this.comanderoCart[index]; if(!item)return; const note=prompt(`Observaciones para ${item.nombre}`,item.nota||''); if(note===null)return; item.nota=note.trim(); this.comanderoRefresh(); };
  proto.comanderoClear = function () { if(this.comanderoCart.length && !confirm('¿Vaciar la comanda actual?'))return; this.comanderoCart=[]; this.comanderoPersist(); this.navigateTo('comandero'); };

  proto.comanderoAccountId = function () { return `CMD-${this.comanderoSucursal}-${slug(this.comanderoMesa).replace(/[^a-z0-9]+/g,'-')}`; };
  proto.comanderoSaveAccount = function (silent=false) {
    if (!this.comanderoCart.length) return this.showToast('La comanda está vacía','warning');
    if (!this.comanderoMesa) return this.showToast('Selecciona una mesa','warning');
    const result=window.TPVService?.saveAccount?.({
      id:this.comanderoAccountId(),
      mesa:this.comanderoMesa,
      sucursal:this.comanderoSucursal,
      items:this.comanderoCart,
      taxRate:0.10
    });
    if(!result?.ok) return this.showToast(result?.message||'No se pudo guardar la cuenta','error');
    const account=result.account;
    Object.assign(account,{origen:'Comandero',camareroId:this.currentUser?.id,camarero:this.currentUser?.nombre});
    window.TPVRepository?.saveAccount?.(account);
    this.comanderoPersist();
    window.CRMEventBus?.emit?.('waiter:account-saved',{accountId:account.id,mesa:this.comanderoMesa,sucursal:this.comanderoSucursal});
    if(!silent)this.showToast(`Cuenta de ${this.comanderoMesa} guardada`,'success');
    return account;
  };

  proto.comanderoSendKitchen = function () {
    if (!this.comanderoCart.length || !this.comanderoMesa) return this.showToast('Selecciona mesa y productos','warning');
    const account=this.comanderoSaveAccount(true);
    if(!account) return;
    const result=window.TPVService?.createKitchenOrder?.({
      accountId:account.id,
      mesa:this.comanderoMesa,
      sucursal:this.comanderoSucursal,
      items:this.comanderoCart,
      taxRate:0.10,
      origen:'Comandero'
    });
    if(!result?.ok) return this.showToast(result?.message||'No se pudo enviar la comanda',result?.duplicate?'warning':'error');
    account.pedidoId=result.order.id; account.enviadaCocinaEn=result.order.creadaEn;
    window.TPVRepository?.saveAccount?.(account);
    window.CRMEventBus?.emit?.('waiter:order-sent',{orderId:result.order.id,mesa:result.order.mesa,sucursal:result.order.sucursal});
    window.CRMNotifications?.push?.({type:'info',title:'Nueva comanda',message:`${result.order.mesa} · #${result.order.id}`,source:'Comandero'});
    this.comanderoCart=[]; this.comanderoPersist();
    this.showToast(`Comanda #${result.order.id} enviada a cocina`,'success');
    this.navigateTo('comandero');
  };

  proto.comanderoLoadForTable = function (name) {
    const account=CRM_DATA.tpvCuentas.find(c=>c.estado==='abierta' && c.sucursal===this.comanderoSucursal && c.mesa===name);
    if(account) this.comanderoCart=(account.items||[]).map(i=>({...i}));
    else this.comanderoCart=[];
    this.comanderoRefresh();
  };

  proto.comanderoOpenAccounts = function () {
    const accounts=CRM_DATA.tpvCuentas.filter(c=>c.estado==='abierta' && c.sucursal===this.comanderoSucursal).sort((a,b)=>String(b.actualizadaEn||'').localeCompare(String(a.actualizadaEn||'')));
    this.openModal('Cuentas abiertas',`<div class="tpv-history-list">${accounts.map(c=>`<div class="tpv-history-row"><div><strong>${esc(c.mesa)}</strong><small>${(c.items||[]).reduce((s,i)=>s+Number(i.cantidad||0),0)} uds. · ${esc(c.camarero||'')}</small></div><strong>${money(c.total)}</strong><button class="btn btn-sm btn-primary" onclick="crm.comanderoLoadAccount('${esc(c.id)}')">Abrir</button></div>`).join('')||'<div class="empty-state">No hay cuentas abiertas.</div>'}</div>`);
  };

  proto.comanderoLoadAccount = function (id) {
    const account=CRM_DATA.tpvCuentas.find(c=>c.id===id && c.estado==='abierta'); if(!account)return;
    this.comanderoSucursal=account.sucursal; this.comanderoMesa=account.mesa; this.comanderoCart=(account.items||[]).map(i=>({...i}));
    this.closeModal(); this.comanderoRefresh();
  };
})();
