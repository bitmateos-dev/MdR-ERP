(function (global) {
    'use strict';

    const esc = (value) => global.CRMUtils?.escapeHTML?.(String(value ?? '')) || String(value ?? '');
    const money = (value) => global.CRMSettings?.formatCurrency
        ? global.CRMSettings.formatCurrency(Number(value || 0))
        : Number(value || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    const pct = (value) => `${Number(value || 0).toFixed(1)}%`;

    const labels = {
        estrella: { icon: 'fa-star', text: 'Estrella', className: 'star' },
        caballo: { icon: 'fa-horse', text: 'Caballo de batalla', className: 'horse' },
        puzzle: { icon: 'fa-puzzle-piece', text: 'Puzzle', className: 'puzzle' },
        perro: { icon: 'fa-dog', text: 'Perro', className: 'dog' }
    };

    function periodOptions(selected) {
        return [
            ['7', 'Últimos 7 días'],
            ['30', 'Últimos 30 días'],
            ['90', 'Últimos 90 días'],
            ['all', 'Todo el histórico']
        ].map(([value, text]) => `<option value="${value}" ${String(selected) === value ? 'selected' : ''}>${text}</option>`).join('');
    }

    function categoryBadge(category) {
        const label = labels[category] || labels.perro;
        return `<span class="rent-badge ${label.className}"><i class="fas ${label.icon}"></i>${label.text}</span>`;
    }

    function renderRows(snapshot) {
        if (!snapshot.engineering.items.length) {
            return `<tr><td colspan="9" class="empty-state">Crea platos y registra ventas pagadas para analizar la rentabilidad.</td></tr>`;
        }
        return snapshot.engineering.items
            .sort((a, b) => b.beneficio - a.beneficio)
            .map((item) => `<tr>
                <td><strong>${esc(item.nombre)}</strong><small>${esc(item.familia)}</small></td>
                <td>${categoryBadge(item.category)}</td>
                <td class="num">${Number(item.unidades || 0).toFixed(0)}</td>
                <td class="num">${money(item.ventas)}</td>
                <td class="num">${money(item.beneficio)}</td>
                <td class="num">${pct(item.margen)}</td>
                <td class="num">${pct(item.foodCost)}</td>
                <td><div class="rent-bar"><span style="width:${Math.max(0, Math.min(100, item.margen))}%"></span></div></td>
                <td><button class="btn btn-sm btn-secondary" data-rent-dish="${esc(item.id)}"><i class="fas fa-pen-to-square"></i></button></td>
            </tr>`).join('');
    }

    function renderRecommendations(snapshot) {
        return snapshot.recommendations.map((item) => `<article class="rent-rec ${item.level}">
            <i class="fas ${item.level === 'success' ? 'fa-arrow-trend-up' : item.level === 'danger' ? 'fa-triangle-exclamation' : item.level === 'warning' ? 'fa-scale-balanced' : 'fa-lightbulb'}"></i>
            <div><strong>${esc(item.title)}</strong><p>${esc(item.detail)}</p><small>${esc(item.action)}</small></div>
        </article>`).join('');
    }

    function moduleState(root) {
        return { days: root?.querySelector('[data-rent-period]')?.value || '30' };
    }

    function renderContent(days = '30') {
        const snapshot = global.MdRRentabilidadService?.snapshot?.({ days }) || {
            historical: { revenue: 0, cost: 0, grossProfit: 0, margin: 0, foodCost: 0, units: 0, dishes: [] },
            theoretical: { avgMargin: 0, avgFoodCost: 0, active: 0, families: [] },
            engineering: { items: [], counts: { estrella: 0, caballo: 0, puzzle: 0, perro: 0 } },
            recommendations: []
        };
        const h = snapshot.historical;
        const counts = snapshot.engineering.counts;
        return `
            <div class="rent-kpis">
                <div class="rent-kpi"><span>Ventas analizadas</span><strong>${money(h.revenue)}</strong><small>${Number(h.units || 0).toFixed(0)} platos vendidos</small></div>
                <div class="rent-kpi"><span>Coste estimado</span><strong>${money(h.cost)}</strong><small>según escandallos</small></div>
                <div class="rent-kpi"><span>Beneficio bruto</span><strong>${money(h.grossProfit)}</strong><small>antes de costes indirectos</small></div>
                <div class="rent-kpi"><span>Margen real estimado</span><strong>${pct(h.margin)}</strong><small>Food Cost ${pct(h.foodCost)}</small></div>
            </div>
            <div class="rent-layout">
                <section class="rent-panel">
                    <header><div><h3>Ingeniería de menú</h3><p>Popularidad frente a margen teórico</p></div><div class="rent-counts"><span class="star">${counts.estrella || 0} estrellas</span><span class="horse">${counts.caballo || 0} caballos</span><span class="puzzle">${counts.puzzle || 0} puzzles</span><span class="dog">${counts.perro || 0} perros</span></div></header>
                    <div class="table-responsive"><table class="data-table rent-table"><thead><tr><th>Plato</th><th>Clasificación</th><th class="num">Uds.</th><th class="num">Ventas</th><th class="num">Beneficio</th><th class="num">Margen</th><th class="num">Food Cost</th><th>Indicador</th><th></th></tr></thead><tbody>${renderRows(snapshot)}</tbody></table></div>
                </section>
                <aside class="rent-panel"><header><div><h3>Decisiones recomendadas</h3><p>Acciones basadas en ventas y escandallos</p></div></header><div class="rent-recommendations">${renderRecommendations(snapshot)}</div></aside>
            </div>
            <section class="rent-panel"><header><div><h3>Rentabilidad por familia</h3><p>Promedio teórico de los platos activos</p></div></header><div class="rent-family-grid">${snapshot.theoretical.families.map((item) => `<div class="rent-family"><strong>${esc(item.familia)}</strong><span>${item.platos} plato(s)</span><b>${pct(item.margenMedio)} margen</b><small>${pct(item.foodCostMedio)} food cost</small></div>`).join('') || '<p class="empty-state">Sin familias disponibles.</p>'}</div></section>`;
    }

    global.CRMModules.register('rentabilidad', {
        title: 'Rentabilidad e Ingeniería de Menú',
        description: 'Beneficio, food cost y decisiones por plato',
        render() {
            return `<section class="rent-page" id="rentabilidadRoot">
                <style>
                    .rent-page{display:grid;gap:18px}.rent-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px}.rent-toolbar select{max-width:230px}.rent-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.rent-kpi,.rent-panel{background:var(--card-bg,#151b26);border:1px solid rgba(255,255,255,.08);border-radius:16px}.rent-kpi{padding:17px}.rent-kpi span,.rent-kpi small,.rent-panel p,.rent-family span,.rent-family small{opacity:.7}.rent-kpi strong{display:block;font-size:1.45rem;margin:7px 0}.rent-layout{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(280px,.75fr);gap:16px}.rent-panel{padding:17px}.rent-panel header{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:14px}.rent-panel h3,.rent-panel p{margin:0}.rent-counts{display:flex;flex-wrap:wrap;gap:6px}.rent-counts span,.rent-badge{border-radius:999px;padding:5px 9px;font-size:.76rem;display:inline-flex;gap:5px;align-items:center}.star{background:rgba(34,197,94,.14);color:#4ade80}.horse{background:rgba(245,158,11,.14);color:#fbbf24}.puzzle{background:rgba(56,189,248,.14);color:#38bdf8}.dog{background:rgba(239,68,68,.14);color:#f87171}.rent-table td small{display:block;opacity:.65;margin-top:3px}.num{text-align:right}.rent-bar{height:8px;min-width:90px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}.rent-bar span{height:100%;display:block;background:linear-gradient(90deg,#f59e0b,#22c55e);border-radius:inherit}.rent-recommendations{display:grid;gap:10px}.rent-rec{display:flex;gap:11px;padding:12px;border-radius:12px;background:rgba(255,255,255,.04);border-left:3px solid #38bdf8}.rent-rec.success{border-color:#22c55e}.rent-rec.warning{border-color:#f59e0b}.rent-rec.danger{border-color:#ef4444}.rent-rec p{margin:4px 0}.rent-rec small{opacity:.75}.rent-family-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.rent-family{padding:13px;border-radius:12px;background:rgba(255,255,255,.04);display:grid;gap:4px}.empty-state{text-align:center;padding:24px;opacity:.7}@media(max-width:1100px){.rent-kpis,.rent-family-grid{grid-template-columns:repeat(2,1fr)}.rent-layout{grid-template-columns:1fr}}@media(max-width:650px){.rent-kpis,.rent-family-grid{grid-template-columns:1fr}.rent-toolbar,.rent-panel header{flex-direction:column}.rent-toolbar select{max-width:none;width:100%}}
                </style>
                <div class="rent-toolbar"><div><h2>Rentabilidad e Ingeniería de Menú</h2><p>Convierte escandallos y ventas en decisiones.</p></div><select class="form-input" data-rent-period>${periodOptions('30')}</select></div>
                <div data-rent-content>${renderContent('30')}</div>
            </section>`;
        },
        afterRender({ app }) {
            const root = document.getElementById('rentabilidadRoot');
            if (!root || root.dataset.bound === '1') return;
            root.dataset.bound = '1';
            root.addEventListener('change', (event) => {
                if (!event.target.matches('[data-rent-period]')) return;
                const content = root.querySelector('[data-rent-content]');
                if (content) content.innerHTML = renderContent(event.target.value);
            });
            root.addEventListener('click', (event) => {
                const button = event.target.closest('[data-rent-dish]');
                if (!button) return;
                try { global.sessionStorage?.setItem('mdr_plato_editar', button.dataset.rentDish); } catch (_) {}
                app?.navigateTo?.('platos');
            });
        }
    });
})(window);
