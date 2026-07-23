class Dashboard {
    constructor() {
        this.period = '7';
    }

    escape(value) {
        return window.CRMUtils?.escapeHTML ? CRMUtils.escapeHTML(value) : String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    }

    money(value) {
        return window.CRMUtils?.currency ? CRMUtils.currency(value) : new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0));
    }

    today() {
        return window.CRMUtils?.today ? CRMUtils.today() : new Date().toLocaleDateString('en-CA');
    }

    dateOffset(days) {
        const date = new Date();
        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() - days);
        return date.toLocaleDateString('en-CA');
    }

    getScopedData(sucursal = 'todas') {
        const matches = item => sucursal === 'todas' || item?.sucursal === sucursal || item?.sucursalFavorita === sucursal;
        return {
            clientes: (CRM_DATA.clientes || []).filter(matches),
            reservas: (CRM_DATA.reservas || []).filter(matches),
            pedidos: (CRM_DATA.pedidos || []).filter(matches),
            inventario: (CRM_DATA.inventario || []).filter(matches),
            mesas: sucursal === 'todas' ? Object.values(CRM_DATA.mesas || {}).flat() : (CRM_DATA.mesas?.[sucursal] || []),
            sesionesCaja: (CRM_DATA.caja?.sesiones || []).filter(matches),
            movimientosCaja: (CRM_DATA.caja?.movimientos || []).filter(matches)
        };
    }

    paid(order) {
        return ['pagado', 'servido'].includes(String(order?.estado || '').toLowerCase());
    }

    orderConsumption(order) {
        return Number(order?.total || 0);
    }

    orderTip(order) {
        return Number(order?.propina || 0);
    }

    render({ sucursal = 'todas', onNavigate = 'crm.navigateTo' } = {}) {
        const data = this.getScopedData(sucursal);
        const today = this.today();
        const days = Math.max(1, Number(this.period || 7));
        const periodStart = this.dateOffset(days - 1);
        const paidOrders = data.pedidos.filter(order => this.paid(order));
        const periodOrders = paidOrders.filter(order => String(order.fecha || '') >= periodStart && String(order.fecha || '') <= today);
        const previousEnd = this.dateOffset(days);
        const previousStart = this.dateOffset((days * 2) - 1);
        const previousOrders = paidOrders.filter(order => String(order.fecha || '') >= previousStart && String(order.fecha || '') <= previousEnd);
        const todayOrders = paidOrders.filter(order => order.fecha === today);
        const todayReservations = data.reservas.filter(reservation => reservation.fecha === today);
        const periodSales = periodOrders.reduce((sum, order) => sum + this.orderConsumption(order), 0);
        const todaySales = todayOrders.reduce((sum, order) => sum + this.orderConsumption(order), 0);
        const periodTips = periodOrders.reduce((sum, order) => sum + this.orderTip(order), 0);
        const previousSales = previousOrders.reduce((sum, order) => sum + this.orderConsumption(order), 0);
        const salesTrend = this.trend(periodSales, previousSales);
        const todayTips = todayOrders.reduce((sum, order) => sum + this.orderTip(order), 0);
        const fallbackSales = sucursal === 'todas' ? Number(CRM_DATA.finanzas?.ingresosHoy || 0) : Number(CRM_DATA.finanzas?.ventasPorSucursal?.[sucursal] || 0);
        const shownTodaySales = todaySales || fallbackSales;
        const occupied = data.mesas.filter(table => ['ocupada', 'reservada'].includes(String(table.estado || '').toLowerCase())).length;
        const occupancy = data.mesas.length ? Math.round((occupied / data.mesas.length) * 100) : 0;
        const avgTicket = periodOrders.length ? periodSales / periodOrders.length : 0;
        const pendingKitchen = data.pedidos.filter(order => ['pendiente', 'en preparación', 'en preparacion', 'listo'].includes(String(order.estado || '').toLowerCase())).length;
        const alerts = data.inventario.filter(item => this.inventoryStatus(item) !== 'ok');
        const openCash = data.sesionesCaja.filter(session => session.estado === 'abierta');
        const series = this.salesSeries(periodOrders, days);
        const methods = this.paymentMethods(periodOrders);
        const maxSeries = Math.max(...series.map(point => point.sales), 1);
        const topProducts = this.topProducts(periodOrders);
        const occupancyForecast = this.occupancyForecast(todayReservations, data.mesas);
        const peakHour = occupancyForecast.slice().sort((a, b) => b.percent - a.percent)[0];

        return `<div class="view-section dashboard-pro">
            <header class="dashboard-pro-header">
                <div>
                    <span class="dashboard-eyebrow">Centro de control</span>
                    <h2>Resumen operativo</h2>
                    <p>${this.escape(this.branchLabel(sucursal))} · actualizado con los datos guardados</p>
                </div>
                <div class="dashboard-pro-actions">
                    <label>Periodo
                        <select onchange="dashboardModule.setPeriod(this.value)">
                            <option value="7" ${days === 7 ? 'selected' : ''}>Últimos 7 días</option>
                            <option value="14" ${days === 14 ? 'selected' : ''}>Últimos 14 días</option>
                            <option value="30" ${days === 30 ? 'selected' : ''}>Últimos 30 días</option>
                        </select>
                    </label>
                    <span class="save-status"><i class="fas fa-cloud-check"></i> Guardado activo</span>
                </div>
            </header>

            <section class="dashboard-pro-kpis">
                ${this.kpi('Ventas de hoy', this.money(shownTodaySales), 'fa-euro-sign', `${todayOrders.length} tickets`, 'primary', onNavigate, 'pedidos')}
                ${this.kpi(`Ventas ${days} días`, this.money(periodSales), 'fa-chart-line', `${salesTrend.label} · Ticket medio ${this.money(avgTicket)}`, salesTrend.theme, onNavigate, 'reportes')}
                ${this.kpi('Propinas del periodo', this.money(periodTips), 'fa-hand-holding-dollar', `${this.money(todayTips)} hoy`, 'accent', onNavigate, 'reportes')}
                ${this.kpi('Reservas de hoy', todayReservations.length, 'fa-calendar-check', `${todayReservations.reduce((sum, item) => sum + Number(item.personas || 0), 0)} comensales`, 'purple', onNavigate, 'reservas')}
                ${this.kpi('Ocupación', `${occupancy}%`, 'fa-chair', `${occupied} de ${data.mesas.length} mesas`, 'blue', onNavigate, 'mesas')}
                ${this.kpi('Cocina activa', pendingKitchen, 'fa-fire-burner', pendingKitchen ? 'Comandas en curso' : 'Sin comandas pendientes', pendingKitchen ? 'warning' : 'success', onNavigate, 'cocina')}
                ${this.kpi('Hora punta prevista', peakHour?.label || '—', 'fa-clock', peakHour ? `${peakHour.percent}% de ocupación estimada` : 'Sin reservas asignadas', 'purple', onNavigate, 'reservas')}
            </section>

            <section class="dashboard-pro-main">
                <article class="card dashboard-chart-card">
                    <div class="card-header">
                        <div><h3 class="card-title"><i class="fas fa-chart-column"></i> Ventas y propinas</h3><small>Evolución diaria del periodo seleccionado</small></div>
                        <button class="btn btn-sm btn-secondary" onclick="${onNavigate}('reportes')">Abrir informes</button>
                    </div>
                    <div class="dashboard-bars">
                        ${series.map(point => `<div class="dashboard-bar-day" title="${this.escape(point.date)}: ${this.money(point.sales)} + ${this.money(point.tips)} propinas">
                            <div class="dashboard-bar-track"><span class="dashboard-bar-sales" style="height:${Math.max(3, (point.sales / maxSeries) * 100)}%"></span><span class="dashboard-bar-tips" style="height:${Math.max(0, (point.tips / maxSeries) * 100)}%"></span></div>
                            <strong>${this.escape(point.label)}</strong><small>${point.sales ? this.money(point.sales) : '—'}</small>
                        </div>`).join('')}
                    </div>
                    <div class="dashboard-chart-legend"><span><i class="legend-sales"></i> Consumo</span><span><i class="legend-tips"></i> Propinas</span></div>
                </article>

                <article class="card dashboard-status-card">
                    <div class="card-header"><h3 class="card-title"><i class="fas fa-gauge-high"></i> Estado del negocio</h3></div>
                    <div class="dashboard-status-list">
                        ${this.statusRow('Caja', openCash.length ? `${openCash.length} abierta${openCash.length > 1 ? 's' : ''}` : 'Cerrada', openCash.length ? 'success' : 'muted', 'fa-vault', onNavigate, 'caja')}
                        ${this.statusRow('Cocina', pendingKitchen ? `${pendingKitchen} en curso` : 'Al día', pendingKitchen ? 'warning' : 'success', 'fa-fire-burner', onNavigate, 'cocina')}
                        ${this.statusRow('Inventario', alerts.length ? `${alerts.length} alertas` : 'Sin incidencias', alerts.length ? 'danger' : 'success', 'fa-boxes-stacked', onNavigate, 'inventario')}
                        ${this.statusRow('Reservas', `${todayReservations.length} para hoy`, todayReservations.length ? 'info' : 'muted', 'fa-calendar-day', onNavigate, 'reservas')}
                    </div>
                    <div class="dashboard-payment-block">
                        <h4>Cobros por método</h4>
                        ${methods.length ? methods.map(method => `<div class="dashboard-method"><span>${this.escape(method.name)}</span><div><i style="width:${method.percent}%"></i></div><strong>${this.money(method.total)}</strong></div>`).join('') : '<p class="dashboard-muted">No hay cobros en el periodo.</p>'}
                    </div>
                </article>
            </section>

            <section class="dashboard-insights">
                <article class="card">
                    <div class="card-header"><div><h3 class="card-title"><i class="fas fa-ranking-star"></i> Productos más vendidos</h3><small>Unidades e ingresos del periodo</small></div><button class="btn btn-sm btn-secondary" onclick="${onNavigate}('menu')">Abrir carta</button></div>
                    <div class="card-body dashboard-ranking">${this.renderTopProducts(topProducts)}</div>
                </article>
                <article class="card">
                    <div class="card-header"><div><h3 class="card-title"><i class="fas fa-wave-square"></i> Previsión de ocupación</h3><small>Reservas asignadas para hoy</small></div><button class="btn btn-sm btn-secondary" onclick="${onNavigate}('mesas')">Ver plano</button></div>
                    <div class="card-body dashboard-forecast">${this.renderOccupancyForecast(occupancyForecast)}</div>
                </article>
            </section>

            <section class="dashboard-pro-lists">
                <article class="card">
                    <div class="card-header"><h3 class="card-title"><i class="fas fa-calendar-day"></i> Próximas reservas</h3><button class="btn btn-sm btn-secondary" onclick="${onNavigate}('reservas')">Ver todas</button></div>
                    <div class="card-body dashboard-list">${this.renderReservations(data.reservas, today)}</div>
                </article>
                <article class="card">
                    <div class="card-header"><h3 class="card-title"><i class="fas fa-triangle-exclamation"></i> Inventario crítico</h3><button class="btn btn-sm btn-secondary" onclick="${onNavigate}('inventario')">Revisar</button></div>
                    <div class="card-body dashboard-list">${this.renderAlerts(alerts)}</div>
                </article>
                <article class="card">
                    <div class="card-header"><h3 class="card-title"><i class="fas fa-clock-rotate-left"></i> Actividad reciente</h3></div>
                    <div class="card-body dashboard-list">${this.renderActivity(data)}</div>
                </article>
            </section>
        </div>`;
    }

    branchLabel(sucursal) {
        if (sucursal === 'todas') return 'Todas las sucursales';
        const branch = (CRM_DATA.sucursales || []).find(item => item.id === sucursal);
        return branch?.nombre || sucursal;
    }

    setPeriod(value) {
        this.period = ['7', '14', '30'].includes(String(value)) ? String(value) : '7';
        window.crm?.navigateTo?.('dashboard');
    }

    kpi(label, value, icon, detail, theme, onNavigate, view) {
        return `<button class="dashboard-pro-kpi ${theme}" onclick="${onNavigate}('${view}')" type="button"><span class="dashboard-pro-kpi-icon"><i class="fas ${icon}"></i></span><span class="dashboard-pro-kpi-copy"><small>${this.escape(label)}</small><strong>${value}</strong><em>${detail}</em></span><i class="fas fa-arrow-up-right-from-square dashboard-kpi-link"></i></button>`;
    }

    statusRow(label, value, state, icon, onNavigate, view) {
        return `<button type="button" class="dashboard-status-row" onclick="${onNavigate}('${view}')"><span class="dashboard-status-icon ${state}"><i class="fas ${icon}"></i></span><span><small>${this.escape(label)}</small><strong>${this.escape(value)}</strong></span><i class="fas fa-chevron-right"></i></button>`;
    }

    salesSeries(orders, days) {
        const byDate = new Map();
        orders.forEach(order => {
            const key = String(order.fecha || '');
            if (!key) return;
            const current = byDate.get(key) || { sales: 0, tips: 0 };
            current.sales += this.orderConsumption(order);
            current.tips += this.orderTip(order);
            byDate.set(key, current);
        });
        return Array.from({ length: days }, (_, index) => {
            const date = this.dateOffset(days - 1 - index);
            const values = byDate.get(date) || { sales: 0, tips: 0 };
            const parsed = new Date(`${date}T12:00:00`);
            return { date, label: parsed.toLocaleDateString('es-MX', { weekday: 'short', day: '2-digit' }).replace('.', ''), ...values };
        });
    }

    paymentMethods(orders) {
        const totals = new Map();
        orders.forEach(order => {
            const key = String(order.metodoPago || order.metodo || 'sin indicar').toLowerCase();
            totals.set(key, (totals.get(key) || 0) + this.orderConsumption(order) + this.orderTip(order));
        });
        const grandTotal = Array.from(totals.values()).reduce((sum, value) => sum + value, 0);
        return Array.from(totals, ([name, total]) => ({ name, total, percent: grandTotal ? Math.max(3, (total / grandTotal) * 100) : 0 })).sort((a, b) => b.total - a.total).slice(0, 5);
    }

    trend(current, previous) {
        if (!previous && !current) return { label: 'Sin variación', theme: 'secondary' };
        if (!previous) return { label: 'Nuevo periodo activo', theme: 'success' };
        const percent = Math.round(((current - previous) / previous) * 100);
        if (percent > 0) return { label: `↑ ${percent}% vs. periodo anterior`, theme: 'success' };
        if (percent < 0) return { label: `↓ ${Math.abs(percent)}% vs. periodo anterior`, theme: 'warning' };
        return { label: 'Sin variación', theme: 'secondary' };
    }

    topProducts(orders) {
        const totals = new Map();
        orders.forEach(order => (order.items || []).forEach(item => {
            const name = String(item.plato || item.nombre || 'Producto sin nombre');
            const units = Number(item.cantidad || 0);
            const revenue = units * Number(item.precio || 0);
            const current = totals.get(name) || { name, units: 0, revenue: 0 };
            current.units += units;
            current.revenue += revenue;
            totals.set(name, current);
        }));
        return Array.from(totals.values()).sort((a, b) => b.units - a.units || b.revenue - a.revenue).slice(0, 6);
    }

    occupancyForecast(reservations, tables) {
        const tableCount = Math.max(1, (tables || []).length);
        const hours = ['12:00', '13:00', '14:00', '15:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
        return hours.map(hour => {
            const [h] = hour.split(':').map(Number);
            const occupied = reservations.filter(item => {
                if (!item.mesa || ['cancelada', 'finalizada', 'no presentado'].includes(String(item.estado || '').toLowerCase())) return false;
                const [startH, startM] = String(item.hora || '00:00').split(':').map(Number);
                const start = startH * 60 + startM;
                const end = start + Number(item.duracion || 120);
                const point = h * 60;
                return point >= start && point < end;
            }).length;
            return { label: hour, occupied, percent: Math.min(100, Math.round((occupied / tableCount) * 100)) };
        });
    }

    renderTopProducts(products) {
        if (!products.length) return '<div class="empty-dashboard"><i class="fas fa-utensils"></i><p>No hay ventas de productos en el periodo.</p></div>';
        const max = Math.max(...products.map(item => item.units), 1);
        return products.map((item, index) => `<div class="dashboard-rank-row"><span class="dashboard-rank-position">${index + 1}</span><div class="dashboard-rank-main"><div><strong>${this.escape(item.name)}</strong><span>${item.units} uds. · ${this.money(item.revenue)}</span></div><div class="dashboard-rank-bar"><i style="width:${Math.max(6, (item.units / max) * 100)}%"></i></div></div></div>`).join('');
    }

    renderOccupancyForecast(points) {
        if (!points.some(point => point.occupied)) return '<div class="empty-dashboard"><i class="fas fa-calendar-xmark"></i><p>No hay reservas con mesa asignada para hoy.</p></div>';
        return `<div class="dashboard-forecast-chart">${points.map(point => `<div class="dashboard-forecast-point" title="${point.occupied} mesas · ${point.percent}%"><div><i style="height:${Math.max(3, point.percent)}%"></i></div><strong>${point.label}</strong><small>${point.percent}%</small></div>`).join('')}</div>`;
    }

    inventoryStatus(item) {
        const stock = Number(item.stock || 0);
        const minimum = Number(item.stockMinimo ?? item.minimo ?? 0);
        if (stock <= 0) return 'critico';
        if (minimum && stock <= minimum) return 'bajo';
        if (item.estado && item.estado !== 'ok') return String(item.estado).toLowerCase();
        return 'ok';
    }

    renderReservations(reservations, today) {
        const upcoming = reservations.filter(item => String(item.fecha || '') >= today).sort((a, b) => `${a.fecha}T${a.hora || '00:00'}`.localeCompare(`${b.fecha}T${b.hora || '00:00'}`)).slice(0, 6);
        if (!upcoming.length) return '<div class="empty-dashboard"><i class="fas fa-calendar-xmark"></i><p>No hay próximas reservas.</p></div>';
        return upcoming.map(item => `<div class="dashboard-row"><div class="dashboard-date-chip"><strong>${this.escape(item.hora || '--:--')}</strong><small>${item.fecha === today ? 'Hoy' : this.escape(item.fecha)}</small></div><div class="dashboard-row-main"><strong>${this.escape(item.clienteNombre || 'Sin cliente')}</strong><span>${Number(item.personas || 0)} personas · ${this.escape(item.mesa || 'Sin mesa')}</span></div><span class="tag tag-${item.estado === 'confirmada' ? 'success' : item.estado === 'pendiente' ? 'warning' : 'info'}">${this.escape(item.estado || 'pendiente')}</span></div>`).join('');
    }

    renderAlerts(alerts) {
        if (!alerts.length) return '<div class="empty-dashboard"><i class="fas fa-circle-check"></i><p>Inventario sin incidencias.</p></div>';
        return alerts.slice().sort((a, b) => Number(a.stock || 0) - Number(b.stock || 0)).slice(0, 6).map(item => {
            const state = this.inventoryStatus(item);
            return `<div class="dashboard-row"><div class="dashboard-alert-icon ${state}"><i class="fas fa-box-open"></i></div><div class="dashboard-row-main"><strong>${this.escape(item.producto || item.nombre)}</strong><span>Stock: ${Number(item.stock || 0)} ${this.escape(item.unidad || '')}</span></div><span class="tag tag-${state === 'critico' ? 'danger' : 'warning'}">${state === 'critico' ? 'CRÍTICO' : 'BAJO'}</span></div>`;
        }).join('');
    }

    renderActivity(data) {
        const items = [
            ...data.reservas.map(item => ({ date: `${item.fecha || ''}T${item.hora || '00:00'}`, icon: 'fa-calendar-plus', text: `Reserva de ${item.clienteNombre || 'cliente'}`, meta: `${Number(item.personas || 0)} personas · ${item.estado || 'pendiente'}` })),
            ...data.pedidos.map(item => ({ date: `${item.fecha || ''}T${item.hora || '00:00'}`, icon: 'fa-receipt', text: `Pedido #${item.id} · ${item.mesa || 'mostrador'}`, meta: `${this.money(this.orderConsumption(item))}${this.orderTip(item) ? ` + ${this.money(this.orderTip(item))} propina` : ''} · ${item.estado || ''}` }))
        ].filter(item => item.date && !item.date.startsWith('T')).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
        if (!items.length) return '<div class="empty-dashboard"><p>No hay actividad registrada.</p></div>';
        return items.map(item => `<div class="dashboard-row"><div class="dashboard-activity-icon"><i class="fas ${item.icon}"></i></div><div class="dashboard-row-main"><strong>${this.escape(item.text)}</strong><span>${this.escape(item.meta)}</span></div><time>${this.escape(item.date.slice(0, 10))}</time></div>`).join('');
    }
}
window.dashboardModule = new Dashboard();
