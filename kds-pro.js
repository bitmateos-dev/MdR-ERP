// MESÓN CRM — KDS Pro v4.1
(function () {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const nowISO = () => new Date().toISOString();
  const normalize = value => {
    const v = String(value || '').toLowerCase().trim();
    if (['nuevo','enviado','pendiente'].includes(v)) return 'pendiente';
    if (['preparando','en preparacion','en preparación'].includes(v)) return 'en preparación';
    if (['lista','listo'].includes(v)) return 'listo';
    if (['servida','servido'].includes(v)) return 'servido';
    return v || 'pendiente';
  };
  const nextState = state => ({'pendiente':'en preparación','en preparación':'listo','listo':'servido'})[normalize(state)] || null;
  const stationFor = item => {
    const text = `${item?.plato || item?.nombre || ''} ${item?.categoria || ''}`.toLowerCase();
    if (/bebida|cerveza|vino|refresco|agua|copa|café|cafe/.test(text)) return 'barra';
    if (/postre|tarta|helado|flan/.test(text)) return 'postres';
    if (/ensalada|frío|frio|gazpacho|jamón|jamon|queso/.test(text)) return 'frío';
    return 'caliente';
  };
  const stationLabel = key => ({todas:'Todas',caliente:'Cocina caliente',frío:'Partida fría',barra:'Barra',postres:'Postres'})[key] || key;
  const minutesSince = stamp => {
    const t = new Date(stamp || 0).getTime();
    return Number.isFinite(t) && t > 0 ? Math.max(0, Math.floor((Date.now() - t) / 60000)) : 0;
  };

  const proto = window.MesonCRM?.prototype;
  if (!proto) return;

  proto.ensureKDSPro = function () {
    this.ensureKDS?.();
    if (!this.kdsStation) this.kdsStation = 'todas';
    if (!this.kdsViewMode) this.kdsViewMode = 'comandas';
    if (typeof this.kdsSoundEnabled !== 'boolean') this.kdsSoundEnabled = false;
    if (!this.kdsTargetMinutes) this.kdsTargetMinutes = 15;
    const prefs = CRMStorage.get('meson_kds_preferences', {});
    Object.assign(this, {
      kdsStation: prefs.station || this.kdsStation,
      kdsViewMode: prefs.viewMode || this.kdsViewMode,
      kdsSoundEnabled: prefs.soundEnabled ?? this.kdsSoundEnabled,
      kdsTargetMinutes: Number(prefs.targetMinutes || this.kdsTargetMinutes)
    });
    CRM_DATA.pedidos = CRM_DATA.pedidos || [];
    CRM_DATA.pedidos.forEach(order => this.kdsNormalizeOrder(order));
  };

  proto.kdsSavePreferences = function () {
    CRMStorage.set('meson_kds_preferences', {
      station: this.kdsStation,
      viewMode: this.kdsViewMode,
      soundEnabled: this.kdsSoundEnabled,
      targetMinutes: this.kdsTargetMinutes
    });
  };

  proto.kdsNormalizeOrder = function (order) {
    order.kdsCreadaEn = order.kdsCreadaEn || order.creadaEn || `${order.fecha || new Date().toLocaleDateString('en-CA')}T${order.hora || '00:00'}:00`;
    order.kdsPrioridad = Boolean(order.kdsPrioridad || this.kdsPriority?.[order.id]);
    order.items = (order.items || []).map((item, index) => ({
      ...item,
      kdsId: item.kdsId || `${order.id}-${index + 1}`,
      estadoKDS: normalize(item.estadoKDS || (normalize(order.estado) === 'servido' ? 'servido' : 'pendiente')),
      estacion: item.estacion || stationFor(item),
      inicioKDS: item.inicioKDS || null,
      finKDS: item.finKDS || null,
      servidoEn: item.servidoEn || null
    }));
    this.kdsRecalculateOrder(order, false);
    return order;
  };

  proto.kdsRecalculateOrder = function (order, persist = true) {
    const states = (order.items || []).map(i => normalize(i.estadoKDS));
    if (!states.length) return;
    let state = 'pendiente';
    if (states.every(s => s === 'servido')) state = 'servido';
    else if (states.every(s => ['listo','servido'].includes(s))) state = 'listo';
    else if (states.some(s => ['en preparación','listo','servido'].includes(s))) state = 'en preparación';
    order.estado = state;
    order.kdsActualizado = nowISO();
    if (persist) {
      StorageManager.save();
      window.CRMEventBus?.emit?.('kds:order-updated', { orderId: order.id, estado: state });
    }
  };

  proto.kdsVisibleOrders = function () {
    this.ensureKDSPro();
    const query = String(this.kdsSearch || '').trim().toLowerCase();
    let orders = CRM_DATA.pedidos.filter(order => normalize(order.estado) !== 'pagado');
    if (this.currentSucursal !== 'todas') orders = orders.filter(order => order.sucursal === this.currentSucursal);
    if (this.kdsFilter === 'activos') orders = orders.filter(order => ['pendiente','en preparación','listo'].includes(normalize(order.estado)));
    else if (this.kdsFilter !== 'todos') orders = orders.filter(order => normalize(order.estado) === this.kdsFilter);
    if (query) orders = orders.filter(order => `${order.id} ${order.mesa} ${(order.items || []).map(i => `${i.plato || i.nombre} ${i.nota || ''}`).join(' ')}`.toLowerCase().includes(query));
    if (this.kdsStation !== 'todas') orders = orders.filter(order => order.items.some(item => item.estacion === this.kdsStation && normalize(item.estadoKDS) !== 'servido'));
    return orders.sort((a,b) => {
      if (Boolean(a.kdsPrioridad) !== Boolean(b.kdsPrioridad)) return a.kdsPrioridad ? -1 : 1;
      const av = new Date(a.kdsCreadaEn || 0).getTime();
      const bv = new Date(b.kdsCreadaEn || 0).getTime();
      return this.kdsSort === 'recientes' ? bv - av : av - bv;
    });
  };

  proto.renderCocina = function () {
    this.ensureKDSPro();
    const orders = this.kdsVisibleOrders();
    const scoped = CRM_DATA.pedidos.filter(o => normalize(o.estado) !== 'pagado' && (this.currentSucursal === 'todas' || o.sucursal === this.currentSucursal));
    const activeItems = scoped.flatMap(o => o.items || []).filter(i => normalize(i.estadoKDS) !== 'servido');
    const overdue = scoped.filter(o => minutesSince(o.kdsCreadaEn) >= this.kdsTargetMinutes && !['listo','servido'].includes(normalize(o.estado))).length;
    const ready = activeItems.filter(i => normalize(i.estadoKDS) === 'listo').length;
    const preparing = activeItems.filter(i => normalize(i.estadoKDS) === 'en preparación').length;
    return `<div class="kds-page kds-pro ${this.kdsViewMode === 'compacta' ? 'is-compact' : ''}">
      <div class="kds-commandbar">
        <div><span class="eyebrow">Operativa de cocina</span><h2>KDS Pro</h2><p>Control por plato, partida y tiempo objetivo.</p></div>
        <div class="kds-command-actions">
          <button class="btn btn-secondary" onclick="crm.kdsToggleSound()"><i class="fas ${this.kdsSoundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}"></i>${this.kdsSoundEnabled ? ' Sonido activo' : ' Sonido apagado'}</button>
          <button class="btn btn-secondary" onclick="crm.kdsToggleFullscreen()"><i class="fas fa-expand"></i> Pantalla completa</button>
          <button class="btn btn-primary" onclick="crm.kdsRefresh()"><i class="fas fa-rotate"></i> Actualizar</button>
        </div>
      </div>
      <div class="kds-summary kds-summary-pro">
        <button onclick="crm.kdsSetFilter('activos')"><span>Comandas activas</span><strong>${orders.length}</strong></button>
        <button onclick="crm.kdsSetFilter('en preparación')"><span>Platos preparando</span><strong>${preparing}</strong></button>
        <button onclick="crm.kdsSetFilter('listo')"><span>Platos listos</span><strong>${ready}</strong></button>
        <button onclick="crm.kdsSetFilter('activos')" class="${overdue ? 'danger' : ''}"><span>Fuera de objetivo</span><strong>${overdue}</strong></button>
      </div>
      <div class="card kds-toolbar kds-toolbar-pro">
        <div class="kds-filters">${[['activos','Activas'],['pendiente','Pendientes'],['en preparación','Preparación'],['listo','Listas'],['servido','Servidas'],['todos','Todas']].map(([v,l])=>`<button class="tpv-chip ${this.kdsFilter===v?'active':''}" onclick="crm.kdsSetFilter('${v}')">${l}</button>`).join('')}</div>
        <div class="kds-tools">
          <select class="form-select" onchange="crm.kdsSetStation(this.value)">${['todas','caliente','frío','barra','postres'].map(v=>`<option value="${v}" ${this.kdsStation===v?'selected':''}>${stationLabel(v)}</option>`).join('')}</select>
          <select class="form-select" onchange="crm.kdsSetViewMode(this.value)"><option value="comandas" ${this.kdsViewMode==='comandas'?'selected':''}>Vista comandas</option><option value="compacta" ${this.kdsViewMode==='compacta'?'selected':''}>Vista compacta</option></select>
          <div class="tpv-search"><i class="fas fa-search"></i><input value="${esc(this.kdsSearch || '')}" placeholder="Mesa, plato o comanda..." oninput="crm.kdsSetSearch(this.value)"></div>
        </div>
      </div>
      <div class="kds-board">${orders.map(order => this.kdsProOrderCard(order)).join('') || `<div class="card kds-empty"><i class="fas fa-circle-check"></i><h3>Cocina al día</h3><p>No hay trabajo pendiente para este filtro.</p></div>`}</div>
    </div>`;
  };

  proto.kdsProOrderCard = function (order) {
    this.kdsNormalizeOrder(order);
    const minutes = minutesSince(order.kdsCreadaEn);
    const urgency = minutes >= this.kdsTargetMinutes * 2 ? 'critical' : minutes >= this.kdsTargetMinutes ? 'warning' : 'normal';
    const items = (order.items || []).filter(item => this.kdsStation === 'todas' || item.estacion === this.kdsStation);
    const completed = items.filter(i => normalize(i.estadoKDS) === 'servido').length;
    return `<article class="kds-ticket kds-pro-ticket ${urgency} ${order.kdsPrioridad ? 'priority' : ''}">
      <header>
        <div><span class="kds-id">#${order.id}</span><strong>${esc(order.mesa || 'Mostrador')}</strong><small>${esc(order.sucursal || '')}${order.reservaId ? ` · Reserva #${order.reservaId}` : ''}</small></div>
        <div class="kds-time"><i class="fas fa-stopwatch"></i><strong>${minutes} min</strong><small>Objetivo ${this.kdsTargetMinutes} min</small></div>
      </header>
      <div class="kds-progress"><span style="width:${items.length ? Math.round(completed/items.length*100) : 0}%"></span></div>
      <div class="kds-items kds-items-pro">${items.map(item => this.kdsProItem(order, item)).join('')}</div>
      <footer>
        <button class="btn btn-sm btn-secondary ${order.kdsPrioridad ? 'is-active' : ''}" onclick="crm.kdsTogglePriorityPro(${order.id})" title="Prioridad"><i class="fas fa-triangle-exclamation"></i></button>
        <button class="btn btn-sm btn-secondary" onclick="crm.kdsAdvanceAll(${order.id})"><i class="fas fa-forward"></i> Avanzar todo</button>
        ${normalize(order.estado) === 'servido' ? `<button class="btn btn-primary" onclick="crm.kdsOpenPayment(${order.id})"><i class="fas fa-cash-register"></i> Cobrar</button>` : `<button class="btn btn-primary" onclick="crm.kdsServeReady(${order.id})"><i class="fas fa-bell-concierge"></i> Servir listos</button>`}
      </footer>
    </article>`;
  };

  proto.kdsProItem = function (order, item) {
    const state = normalize(item.estadoKDS);
    const next = nextState(state);
    const label = {'pendiente':'Pendiente','en preparación':'Preparando','listo':'Listo','servido':'Servido'}[state] || state;
    const icon = {'pendiente':'fa-play','en preparación':'fa-check','listo':'fa-bell','servido':'fa-circle-check'}[state] || 'fa-arrow-right';
    return `<div class="kds-item-row state-${state.replace(/\s/g,'-')}">
      <div class="kds-item-main"><b>${Number(item.cantidad)||1}×</b><span>${esc(item.plato || item.nombre)}</span><small>${stationLabel(item.estacion)}${item.nota ? ` · ${esc(item.nota)}` : ''}</small></div>
      <span class="kds-item-state">${label}</span>
      ${next ? `<button class="kds-item-action" onclick="crm.kdsAdvanceItem(${order.id},'${esc(item.kdsId)}')" title="Avanzar"><i class="fas ${icon}"></i></button>` : '<i class="fas fa-check-circle kds-item-done"></i>'}
    </div>`;
  };

  proto.kdsAdvanceItem = function (orderId, itemId) {
    const result = window.KDSService?.advanceItem?.(orderId, itemId);
    if (!result?.ok) return this.showToast(result?.message || 'No se pudo actualizar el plato.', 'error');
    if (window.KDSService.normalize(result.item.estadoKDS) === 'listo') this.kdsNotifyReady(result.order, result.item);
    this.navigateTo('cocina');
  };

  proto.kdsAdvanceAll = function (orderId) {
    const result = window.KDSService?.advanceOrder?.(orderId);
    if (!result?.ok) return this.showToast(result?.message || 'No se pudo avanzar la comanda.', 'error');
    if (normalize(result.order.estado) === 'listo') this.kdsNotifyReady(result.order);
    this.navigateTo('cocina');
  };

  proto.kdsServeReady = function (orderId) {
    const result = window.KDSService?.serveReady?.(orderId, this.kdsStation || 'todas');
    if (!result?.ok) return this.showToast(result?.message || 'No se pudo servir la comanda.', 'warning');
    this.showToast(`${result.count} plato(s) marcado(s) como servidos`, 'success');
    this.navigateTo('cocina');
  };

  proto.kdsTogglePriorityPro = function (orderId) {
    const result = window.KDSService?.setPriority?.(orderId);
    if (!result?.ok) return this.showToast(result?.message || 'No se pudo cambiar la prioridad.', 'error');
    this.kdsPriority[result.order.id] = result.order.kdsPrioridad;
    this.navigateTo('cocina');
  };

  proto.kdsNotifyReady = function (order, item) {
    const message = item ? `${item.plato || item.nombre} listo · ${order.mesa}` : `Comanda #${order.id} lista · ${order.mesa}`;
    window.CRMNotifications?.push?.({ type: 'success', title: 'Cocina', message, module: 'cocina' });
    window.CRMEventBus?.emit?.('kds:item-ready', { orderId: order.id, itemId: item?.kdsId, mesa: order.mesa });
    if (this.kdsSoundEnabled) this.kdsBeep();
  };

  proto.kdsBeep = function () {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx(); const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination); osc.frequency.value = 880; gain.gain.value = 0.08;
      osc.start(); setTimeout(() => { osc.stop(); ctx.close(); }, 180);
    } catch (_) {}
  };

  proto.kdsToggleSound = function () { this.kdsSoundEnabled = !this.kdsSoundEnabled; this.kdsSavePreferences(); if (this.kdsSoundEnabled) this.kdsBeep(); this.navigateTo('cocina'); };
  proto.kdsSetStation = function (value) { this.kdsStation = value; this.kdsSavePreferences(); this.navigateTo('cocina'); };
  proto.kdsSetViewMode = function (value) { this.kdsViewMode = value; this.kdsSavePreferences(); this.navigateTo('cocina'); };
  proto.kdsRefresh = function () { this.navigateTo('cocina'); };
  proto.kdsToggleFullscreen = function () {
    const root = document.querySelector('.kds-pro');
    if (!document.fullscreenElement) root?.requestFullscreen?.(); else document.exitFullscreen?.();
  };

  // Preserve compatibility: advance whole order using item state model.
  proto.kdsAdvance = function (id) { this.kdsAdvanceAll(id); };

  const originalSend = proto.tpvSendToKitchen;
  if (typeof originalSend === 'function') {
    proto.tpvSendToKitchen = function () {
      const before = Math.max(0, ...(CRM_DATA.pedidos || []).map(p => Number(p.id) || 0));
      const result = originalSend.apply(this, arguments);
      const order = (CRM_DATA.pedidos || []).find(p => Number(p.id) > before);
      if (order) {
        this.ensureKDSPro(); this.kdsNormalizeOrder(order); StorageManager.save();
        window.CRMEventBus?.emit?.('kds:new-order', { orderId: order.id, mesa: order.mesa, sucursal: order.sucursal });
        if (this.kdsSoundEnabled) this.kdsBeep();
      }
      return result;
    };
  }
})();
