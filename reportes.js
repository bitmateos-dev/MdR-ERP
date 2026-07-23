// Informes y analítica — Mesón CRM v1.9
(() => {
  const money = value => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0));
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const iso = date => date.toISOString().slice(0, 10);

  class ReportesModule {
    constructor(app) { this.app = app; }

    filters() {
      const today = new Date();
      const desde = new Date(today); desde.setDate(today.getDate() - 29);
      return {
        desde: this.app.reporteDesde || iso(desde),
        hasta: this.app.reporteHasta || iso(today),
        sucursal: this.app.reporteSucursal || (this.app.currentSucursal !== 'todas' ? this.app.currentSucursal : 'todas')
      };
    }

    orders(filters) {
      return DataStore.getPedidos().filter(p => {
        const okDate = (!filters.desde || p.fecha >= filters.desde) && (!filters.hasta || p.fecha <= filters.hasta);
        const okBranch = filters.sucursal === 'todas' || p.sucursal === filters.sucursal;
        return okDate && okBranch && ['pagado', 'servido'].includes(p.estado);
      });
    }

    model(filters = this.filters()) {
      const orders = this.orders(filters);
      const sales = orders.reduce((s, p) => s + Number(p.total || 0), 0);
      const tips = orders.reduce((s, p) => s + Number(p.propina || 0), 0);
      const tickets = orders.length;
      const tipOrders = orders.filter(p => Number(p.propina || 0) > 0);
      const tipTickets = tipOrders.length;
      const avgTip = tipTickets ? tips / tipTickets : 0;
      const avg = tickets ? sales / tickets : 0;
      const products = {};
      const branches = {};
      const days = {};
      const payments = {};
      const tipsByDay = {};
      const tipsByMethod = {};
      orders.forEach(p => {
        branches[p.sucursal || 'sin-sucursal'] = (branches[p.sucursal || 'sin-sucursal'] || 0) + Number(p.total || 0);
        days[p.fecha] = (days[p.fecha] || 0) + Number(p.total || 0);
        const method = p.metodoPago || p.pago?.metodo || 'Sin especificar';
        payments[method] = (payments[method] || 0) + Number(p.total || 0);
        const tip = Number(p.propina || 0);
        if (tip > 0) {
          tipsByDay[p.fecha] = (tipsByDay[p.fecha] || 0) + tip;
          tipsByMethod[method] = (tipsByMethod[method] || 0) + tip;
        }
        (p.items || []).forEach(item => {
          const name = item.plato || item.nombre || 'Producto';
          if (!products[name]) products[name] = { units: 0, sales: 0 };
          products[name].units += Number(item.cantidad || 1);
          products[name].sales += Number(item.precio || 0) * Number(item.cantidad || 1);
        });
      });
      return { filters, orders, sales, tips, tickets, tipOrders, tipTickets, avgTip, avg, products, branches, days, payments, tipsByDay, tipsByMethod };
    }

    bars(entries, formatter = money) {
      const max = Math.max(...entries.map(([,v]) => typeof v === 'object' ? v.sales : v), 1);
      return entries.map(([label, value]) => {
        const numeric = typeof value === 'object' ? value.sales : value;
        return `<div class="report-bar-row"><div class="report-bar-label"><span>${esc(label)}</span><strong>${formatter(value)}</strong></div><div class="report-bar-track"><div class="report-bar-fill" style="width:${Math.max(2, numeric / max * 100)}%"></div></div></div>`;
      }).join('') || '<div class="report-empty">No hay datos para el periodo seleccionado.</div>';
    }

    render() {
      const m = this.model();
      const daily = Object.entries(m.days).sort(([a],[b]) => a.localeCompare(b)).slice(-14);
      const products = Object.entries(m.products).sort((a,b) => b[1].sales - a[1].sales).slice(0, 8);
      const branches = Object.entries(m.branches).sort((a,b) => b[1] - a[1]);
      const payments = Object.entries(m.payments).sort((a,b) => b[1] - a[1]);
      const tipsDaily = Object.entries(m.tipsByDay).sort(([a],[b]) => a.localeCompare(b)).slice(-14);
      const tipsMethods = Object.entries(m.tipsByMethod).sort((a,b) => b[1] - a[1]);
      return `<div class="view-section report-view">
        <div class="report-toolbar card"><div class="report-filters">
          <label>Desde<input type="date" value="${m.filters.desde}" onchange="crm.setReporteFiltro('desde',this.value)"></label>
          <label>Hasta<input type="date" value="${m.filters.hasta}" onchange="crm.setReporteFiltro('hasta',this.value)"></label>
          <label>Sucursal<select onchange="crm.setReporteFiltro('sucursal',this.value)"><option value="todas">Todas</option>${DataStore.getSucursales().map(s => `<option value="${s.id}" ${m.filters.sucursal===s.id?'selected':''}>${esc(s.nombre)}</option>`).join('')}</select></label>
        </div><div class="report-actions"><button class="btn btn-secondary" onclick="crm.exportarReporteCSV()"><i class="fas fa-file-csv"></i> Exportar CSV</button><button class="btn btn-primary" onclick="crm.imprimirReporte()"><i class="fas fa-print"></i> Imprimir</button></div></div>
        <div class="stats-grid report-kpis">
          <div class="stat-card primary"><div class="stat-label">Ventas</div><div class="stat-value">${money(m.sales)}</div><div class="stat-change">${m.tickets} tickets</div></div>
          <div class="stat-card secondary"><div class="stat-label">Ticket medio</div><div class="stat-value">${money(m.avg)}</div><div class="stat-change">Periodo seleccionado</div></div>
          <div class="stat-card accent"><div class="stat-label">Propinas</div><div class="stat-value">${money(m.tips)}</div><div class="stat-change">${m.tipTickets} tickets · media ${money(m.avgTip)}</div></div>
          <div class="stat-card purple"><div class="stat-label">Productos vendidos</div><div class="stat-value">${Object.values(m.products).reduce((s,p)=>s+p.units,0)}</div><div class="stat-change">${Object.keys(m.products).length} referencias</div></div>
        </div>
        <div class="grid-2 report-grid">
          <div class="card"><div class="card-header"><h3 class="card-title">Ventas por día</h3></div><div class="card-body">${this.bars(daily)}</div></div>
          <div class="card"><div class="card-header"><h3 class="card-title">Productos más vendidos</h3></div><div class="card-body">${this.bars(products, v => `${v.units} uds · ${money(v.sales)}`)}</div></div>
          <div class="card"><div class="card-header"><h3 class="card-title">Ventas por sucursal</h3></div><div class="card-body">${this.bars(branches, money)}</div></div>
          <div class="card"><div class="card-header"><h3 class="card-title">Métodos de pago</h3></div><div class="card-body">${this.bars(payments, money)}</div></div>
        </div>
        <div class="grid-2 report-grid tips-report-grid">
          <div class="card"><div class="card-header"><h3 class="card-title"><i class="fas fa-hand-holding-dollar"></i> Propinas por día</h3></div><div class="card-body">${this.bars(tipsDaily, money)}</div></div>
          <div class="card"><div class="card-header"><h3 class="card-title">Propinas por método de pago</h3></div><div class="card-body">${this.bars(tipsMethods, money)}</div></div>
        </div>
        <div class="card"><div class="card-header"><h3 class="card-title">Informe detallado de propinas</h3><span class="tag">${m.tipTickets} tickets con propina</span></div><div class="card-body report-table-wrap"><table class="data-table"><thead><tr><th>Fecha de cobro</th><th>Ticket</th><th>Sucursal</th><th>Mesa</th><th>Método</th><th>Consumición</th><th>Propina</th><th>Total cobrado</th></tr></thead><tbody>${m.tipOrders.slice().sort((a,b)=>`${b.fechaCobro||b.fecha} ${b.horaCobro||b.hora||''}`.localeCompare(`${a.fechaCobro||a.fecha} ${a.horaCobro||a.hora||''}`)).map(p=>`<tr><td>${esc(p.fechaCobro||p.fecha)} ${esc(p.horaCobro||p.hora||'')}</td><td>#${p.id}</td><td>${esc(p.sucursal||'')}</td><td>${esc(p.mesa||'Mostrador')}</td><td>${esc(p.metodoPago||p.pago?.metodo||'')}</td><td>${money(p.total)}</td><td><strong>${money(p.propina)}</strong></td><td>${money(p.totalCobrado ?? (Number(p.total||0)+Number(p.propina||0)))}</td></tr>`).join('') || '<tr><td colspan="8" class="report-empty">No hay propinas en el periodo seleccionado</td></tr>'}</tbody></table></div></div>
        <div class="card"><div class="card-header"><h3 class="card-title">Detalle de ventas</h3><span class="tag">${m.orders.length} registros</span></div><div class="card-body report-table-wrap"><table class="data-table"><thead><tr><th>Fecha</th><th>Ticket</th><th>Sucursal</th><th>Mesa</th><th>Estado</th><th>Total</th><th>Propina</th><th>Total cobrado</th></tr></thead><tbody>${m.orders.sort((a,b)=>`${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`)).map(p=>`<tr><td>${esc(p.fecha)} ${esc(p.hora||'')}</td><td>#${p.id}</td><td>${esc(p.sucursal)}</td><td>${esc(p.mesa||'Mostrador')}</td><td><span class="tag tag-success">${esc(p.estado)}</span></td><td><strong>${money(p.total)}</strong></td><td>${money(p.propina)}</td><td>${money(p.totalCobrado ?? (Number(p.total||0)+Number(p.propina||0)))}</td></tr>`).join('') || '<tr><td colspan="8" class="report-empty">Sin ventas en este periodo</td></tr>'}</tbody></table></div></div>
      </div>`;
    }

    csv() {
      const m = this.model();
      const rows = [['Fecha','Hora','Ticket','Sucursal','Mesa','Estado','Método de pago','Total consumición','Propina','Total cobrado']];
      m.orders.forEach(p => rows.push([p.fecha,p.hora||'',p.id,p.sucursal||'',p.mesa||'Mostrador',p.estado||'',p.metodoPago||p.pago?.metodo||'',p.total||0,p.propina||0,p.totalCobrado ?? (Number(p.total||0)+Number(p.propina||0))]));
      return '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n');
    }
  }

  const patch = () => {
    if (typeof MesonCRM === 'undefined') return;
    MesonCRM.prototype.renderReportes = function() { return new ReportesModule(this).render(); };
    MesonCRM.prototype.setReporteFiltro = function(key, value) { this[`reporte${key[0].toUpperCase()+key.slice(1)}`] = value; this.navigateTo('reportes'); };
    MesonCRM.prototype.exportarReporteCSV = function() {
      const csv = new ReportesModule(this).csv(); const blob = new Blob([csv], {type:'text/csv;charset=utf-8'}); const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `meson-reporte-${CRMUtils.today()}.csv`; a.click(); URL.revokeObjectURL(url); this.showToast('Reporte CSV exportado', 'success');
    };
    MesonCRM.prototype.imprimirReporte = function() { window.print(); };
  };
  patch();
  window.ReportesModule = ReportesModule;
})();
