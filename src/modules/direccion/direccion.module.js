(function (global) {
    'use strict';

    const esc = (value) => global.CRMUtils?.escapeHTML?.(String(value ?? '')) || String(value ?? '');
    const money = (value) => global.CRMSettings?.formatCurrency
        ? global.CRMSettings.formatCurrency(Number(value || 0))
        : Number(value || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    const pct = (value) => `${Number(value || 0).toFixed(1)} %`;

    function healthMeta(score) {
        if (score >= 90) return { label: 'Excelente', tone: 'success' };
        if (score >= 75) return { label: 'Estable', tone: 'good' };
        if (score >= 60) return { label: 'Requiere atención', tone: 'warning' };
        return { label: 'Crítico', tone: 'danger' };
    }

    function metric(icon, label, value, detail, moduleName, tone = '') {
        return `<button type="button" class="mdr-metric ${tone}" data-direction-view="${esc(moduleName)}">
            <span class="mdr-metric-icon"><i class="fas ${icon}"></i></span>
            <span class="mdr-metric-copy"><small>${esc(label)}</small><strong>${esc(value)}</strong><em>${esc(detail || '')}</em></span>
            <i class="fas fa-chevron-right mdr-metric-arrow"></i>
        </button>`;
    }

    function renderTask(task) {
        return `<div class="mdr-task ${task.done ? 'is-done' : ''}">
            <button type="button" class="mdr-task-check" data-task-toggle="${esc(task.id)}" aria-label="Cambiar estado de tarea">
                <i class="fas ${task.done ? 'fa-circle-check' : 'fa-circle'}"></i>
            </button>
            <button type="button" class="mdr-task-main" data-direction-view="${esc(task.module || 'direccion')}">
                <strong>${esc(task.title)}</strong><small>Prioridad ${esc(task.priority)}</small>
            </button>
            <button type="button" class="mdr-task-remove" data-task-remove="${esc(task.id)}" aria-label="Eliminar tarea"><i class="fas fa-xmark"></i></button>
        </div>`;
    }

    function pageMarkup(app) {
        const data = global.MdRDireccionService?.summary?.() || { kpi: {}, alerts: [], opportunities: [], tasks: [] };
        const kpi = data.kpi || {};
        const health = healthMeta(Number(kpi.health || 0));
        const userName = app?.currentUser?.nombre || 'Gerencia';
        const now = new Date(kpi.generatedAt || Date.now());
        const activeTasks = data.tasks.filter((task) => !task.done);

        return `<section class="mdr-direction" id="mdrDirectionRoot">
            <style>
                .mdr-direction{display:grid;gap:18px}.mdr-direction *{box-sizing:border-box}.mdr-hero{display:grid;grid-template-columns:1fr auto;gap:24px;align-items:center;padding:24px;border-radius:20px;background:linear-gradient(135deg,#111827,#1f2937 58%,#0f766e);border:1px solid rgba(255,255,255,.08);box-shadow:0 18px 50px rgba(0,0,0,.18)}
                .mdr-eyebrow{font-size:.78rem;text-transform:uppercase;letter-spacing:.12em;opacity:.65}.mdr-hero h2{font-size:1.8rem;margin:6px 0}.mdr-hero p{margin:0;opacity:.75}.mdr-health{display:flex;align-items:center;gap:14px}.mdr-health-ring{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#22c55e calc(var(--score)*1%),rgba(255,255,255,.1) 0);position:relative}.mdr-health-ring:after{content:"";position:absolute;inset:8px;border-radius:50%;background:#172033}.mdr-health-ring strong{position:relative;z-index:1;font-size:1.45rem}.mdr-health-copy strong,.mdr-health-copy small{display:block}.mdr-health-copy small{opacity:.7;margin-top:4px}
                .mdr-toolbar{display:flex;justify-content:space-between;gap:12px;align-items:center}.mdr-toolbar-meta{opacity:.7;font-size:.86rem}.mdr-toolbar-actions{display:flex;gap:8px;flex-wrap:wrap}.mdr-toolbar button{min-height:38px}
                .mdr-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.mdr-metric{width:100%;text-align:left;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;padding:16px;border-radius:16px;border:1px solid rgba(255,255,255,.08);background:var(--card-bg,#151b26);color:inherit;cursor:pointer}.mdr-metric:hover{transform:translateY(-1px);border-color:rgba(45,212,191,.5)}.mdr-metric-icon{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(45,212,191,.12);color:#2dd4bf}.mdr-metric-copy{display:grid;gap:3px}.mdr-metric-copy small{opacity:.65}.mdr-metric-copy strong{font-size:1.3rem}.mdr-metric-copy em{font-style:normal;font-size:.75rem;opacity:.55}.mdr-metric-arrow{opacity:.35}.mdr-metric.warning .mdr-metric-icon{background:rgba(245,158,11,.14);color:#f59e0b}.mdr-metric.danger .mdr-metric-icon{background:rgba(239,68,68,.14);color:#ef4444}
                .mdr-columns{display:grid;grid-template-columns:1.2fr .9fr;gap:16px}.mdr-panel{padding:18px;border-radius:18px;background:var(--card-bg,#151b26);border:1px solid rgba(255,255,255,.08)}.mdr-panel-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.mdr-panel h3{margin:0}.mdr-count{min-width:26px;height:26px;padding:0 8px;border-radius:999px;display:grid;place-items:center;background:rgba(255,255,255,.08);font-size:.8rem}
                .mdr-alert{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.07);cursor:pointer}.mdr-alert:last-child{border-bottom:0}.mdr-alert-icon{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:rgba(56,189,248,.12);color:#38bdf8}.mdr-alert.critical .mdr-alert-icon{background:rgba(239,68,68,.13);color:#ef4444}.mdr-alert.warning .mdr-alert-icon{background:rgba(245,158,11,.13);color:#f59e0b}.mdr-alert strong,.mdr-alert small{display:block}.mdr-alert small{opacity:.6;margin-top:3px}.mdr-alert .fa-chevron-right{opacity:.3}
                .mdr-opportunity{padding:12px;border-radius:13px;background:rgba(255,255,255,.035);margin-bottom:9px;cursor:pointer}.mdr-opportunity:hover{background:rgba(255,255,255,.065)}.mdr-opportunity strong{display:block;margin-bottom:4px}.mdr-opportunity small{opacity:.65;line-height:1.4}.mdr-opportunity i{color:#facc15;margin-right:6px}
                .mdr-bottom{display:grid;grid-template-columns:1.1fr .9fr;gap:16px}.mdr-task-form{display:grid;grid-template-columns:1fr 130px auto;gap:8px;margin-bottom:12px}.mdr-task-form input,.mdr-task-form select{min-width:0}.mdr-task{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07)}.mdr-task:last-child{border-bottom:0}.mdr-task button{border:0;background:transparent;color:inherit;cursor:pointer}.mdr-task-main{text-align:left}.mdr-task-main strong,.mdr-task-main small{display:block}.mdr-task-main small{opacity:.55;margin-top:3px}.mdr-task-check{color:#2dd4bf}.mdr-task-remove{opacity:.45}.mdr-task.is-done{opacity:.5}.mdr-task.is-done strong{text-decoration:line-through}.mdr-empty{padding:18px;text-align:center;opacity:.6}
                .mdr-quick-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}.mdr-quick-grid button{justify-content:flex-start;min-height:44px}.mdr-section-note{font-size:.78rem;opacity:.55;margin-top:10px}
                @media(max-width:1180px){.mdr-metrics{grid-template-columns:repeat(2,1fr)}}@media(max-width:900px){.mdr-columns,.mdr-bottom{grid-template-columns:1fr}}@media(max-width:640px){.mdr-hero{grid-template-columns:1fr}.mdr-health{justify-content:flex-start}.mdr-metrics{grid-template-columns:1fr}.mdr-toolbar{align-items:flex-start;flex-direction:column}.mdr-task-form{grid-template-columns:1fr}.mdr-quick-grid{grid-template-columns:1fr}}
            </style>

            <div class="mdr-hero">
                <div><div class="mdr-eyebrow">MdR ERP · Centro de Dirección</div><h2>Buenos días, ${esc(userName)}</h2><p>Lo importante del restaurante, ordenado para actuar.</p></div>
                <div class="mdr-health"><div class="mdr-health-ring" style="--score:${Math.max(0,Math.min(100,Number(kpi.health||0)))}"><strong>${Number(kpi.health||0)}</strong></div><div class="mdr-health-copy"><strong>${esc(health.label)}</strong><small>Salud general del negocio</small></div></div>
            </div>

            <div class="mdr-toolbar">
                <div class="mdr-toolbar-meta">Actualizado ${now.toLocaleDateString('es-MX')} · ${now.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})}</div>
                <div class="mdr-toolbar-actions"><button class="btn btn-secondary" type="button" data-direction-refresh><i class="fas fa-rotate"></i> Actualizar</button><button class="btn btn-primary" type="button" data-direction-view="reportes"><i class="fas fa-chart-column"></i> Ver informes</button></div>
            </div>

            <div class="mdr-metrics">
                ${metric('fa-peso-sign','Ventas de hoy',money(kpi.revenue),`${kpi.tickets||0} ticket(s)`,'tpv')}
                ${metric('fa-chart-line','Beneficio bruto',money(kpi.grossProfit),'estimado por escandallos','rentabilidad')}
                ${metric('fa-percent','Food Cost',pct(kpi.foodCost),'media teórica','rentabilidad',Number(kpi.foodCost)>35?'warning':'')}
                ${metric('fa-receipt','Ticket promedio',money(kpi.avgTicket),'ventas cobradas','reportes')}
                ${metric('fa-calendar-check','Reservas de hoy',String(kpi.reservations||0),`${kpi.expectedGuests||0} persona(s)`,'reservas')}
                ${metric('fa-boxes-stacked','Valor de inventario',money(kpi.inventoryValue),'valor estimado','inventario')}
                ${metric('fa-triangle-exclamation','Stock crítico',String(kpi.criticalStock?.length||0),`${kpi.outOfStock?.length||0} agotado(s)`,'inventario',(kpi.outOfStock?.length||0)>0?'danger':(kpi.criticalStock?.length||0)>0?'warning':'')}
                ${metric('fa-truck-fast','Pedidos pendientes',String(kpi.pendingOrders?.length||0),'compras por recibir','pedidos-compra',(kpi.pendingOrders?.length||0)>0?'warning':'')}
            </div>

            <div class="mdr-columns">
                <div class="mdr-panel"><div class="mdr-panel-head"><h3>¿Qué necesita atención?</h3><span class="mdr-count">${data.alerts.length}</span></div>${data.alerts.length ? data.alerts.map((alert)=>`<div class="mdr-alert ${esc(alert.severity)}" data-direction-view="${esc(alert.module)}"><span class="mdr-alert-icon"><i class="fas ${esc(alert.icon)}"></i></span><span><strong>${esc(alert.title)}</strong><small>${esc(alert.detail)}</small></span><i class="fas fa-chevron-right"></i></div>`).join('') : '<div class="mdr-empty"><i class="fas fa-circle-check"></i><p>No hay alertas operativas.</p></div>'}</div>
                <div class="mdr-panel"><div class="mdr-panel-head"><h3>Oportunidades</h3><span class="mdr-count">${data.opportunities.length}</span></div>${data.opportunities.map((item)=>`<div class="mdr-opportunity" data-direction-view="${esc(item.module)}"><strong><i class="fas ${esc(item.icon)}"></i>${esc(item.title)}</strong><small>${esc(item.detail)}</small></div>`).join('')}</div>
            </div>

            <div class="mdr-bottom">
                <div class="mdr-panel"><div class="mdr-panel-head"><h3>Acciones del gerente</h3><span class="mdr-count">${activeTasks.length}</span></div><form class="mdr-task-form" id="mdrTaskForm"><input class="form-input" id="mdrTaskTitle" maxlength="120" placeholder="Nueva acción pendiente" required><select class="form-select" id="mdrTaskPriority"><option value="alta">Alta</option><option value="media" selected>Media</option><option value="baja">Baja</option></select><button class="btn btn-primary" type="submit"><i class="fas fa-plus"></i> Añadir</button></form><div id="mdrTaskList">${data.tasks.length ? data.tasks.map(renderTask).join('') : '<div class="mdr-empty">No hay tareas manuales pendientes.</div>'}</div><div class="mdr-section-note">Las tareas quedan guardadas en este equipo.</div></div>
                <div class="mdr-panel"><div class="mdr-panel-head"><h3>Acciones rápidas</h3></div><div class="mdr-quick-grid"><button class="btn btn-secondary" data-direction-view="reservas"><i class="fas fa-calendar"></i> Reservas</button><button class="btn btn-secondary" data-direction-view="inventario"><i class="fas fa-boxes-stacked"></i> Inventario</button><button class="btn btn-secondary" data-direction-view="pedidos-compra"><i class="fas fa-file-invoice-dollar"></i> Pedidos</button><button class="btn btn-secondary" data-direction-view="recepciones"><i class="fas fa-dolly"></i> Recepciones</button><button class="btn btn-secondary" data-direction-view="rentabilidad"><i class="fas fa-chart-pie"></i> Rentabilidad</button><button class="btn btn-secondary" data-direction-view="caja"><i class="fas fa-vault"></i> Caja</button></div></div>
            </div>
        </section>`;
    }

    function refresh(app) {
        const root = document.getElementById('mdrDirectionRoot');
        if (!root) return;
        const wrapper = document.createElement('div');
        wrapper.innerHTML = pageMarkup(app);
        const nextRoot = wrapper.firstElementChild;
        root.replaceWith(nextRoot);
        bindRoot(nextRoot, app);
    }

    function bindRoot(root, app) {
        if (!root || root.dataset.bound === 'true') return;
        root.dataset.bound = 'true';

        root.addEventListener('click', (event) => {
            const viewNode = event.target.closest('[data-direction-view]');
            if (viewNode) {
                app?.navigateTo?.(viewNode.dataset.directionView);
                return;
            }
            const refreshNode = event.target.closest('[data-direction-refresh]');
            if (refreshNode) {
                refresh(app);
                return;
            }
            const toggleNode = event.target.closest('[data-task-toggle]');
            if (toggleNode) {
                global.MdRDireccionService?.toggleTask?.(toggleNode.dataset.taskToggle);
                refresh(app);
                return;
            }
            const removeNode = event.target.closest('[data-task-remove]');
            if (removeNode) {
                global.MdRDireccionService?.removeTask?.(removeNode.dataset.taskRemove);
                refresh(app);
            }
        });

        root.addEventListener('submit', (event) => {
            if (event.target.id !== 'mdrTaskForm') return;
            event.preventDefault();
            const title = root.querySelector('#mdrTaskTitle')?.value?.trim();
            const priority = root.querySelector('#mdrTaskPriority')?.value || 'media';
            if (!title) return;
            global.MdRDireccionService?.createTask?.({ title, priority, module: 'direccion' });
            refresh(app);
        });
    }

    global.CRMModules.register('direccion', {
        title: 'Centro de Dirección',
        description: 'Estado, prioridades y decisiones del restaurante',
        render({ app }) { return pageMarkup(app); },
        afterRender({ app }) {
            bindRoot(document.getElementById('mdrDirectionRoot'), app);
        }
    });
})(window);
