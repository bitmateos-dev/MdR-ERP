(function (global) {
    'use strict';

    const state = {
        text: '',
        family: '',
        status: 'todos',
        activeTab: 'stock',
        selectedProductId: null
    };

    const esc = (value) => String(value ?? '')
        .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;').replaceAll("'", '&#039;');

    const money = (value) => Number(value || 0).toLocaleString('es-MX', {
        style: 'currency', currency: 'MXN'
    });

    const number = (value) => Number(value || 0).toLocaleString('es-MX', {
        maximumFractionDigits: 3
    });

    function products() {
        return global.InventarioService?.getProducts?.() || [];
    }

    function families() {
        return global.InventarioService?.getFamilies?.() || [];
    }

    function movements() {
        return global.InventarioService?.getMovements?.() || [];
    }

    function stockStatus(product) {
        return global.InventarioService?.stockStatus?.(product) || 'correcto';
    }

    function filteredProducts() {
        const query = state.text.trim().toLowerCase();
        return products().filter(product => {
            const matchesText = !query || [product.codigo, product.nombre, product.descripcion,
                product.proveedorPrincipalNombre, product.ubicacion]
                .join(' ').toLowerCase().includes(query);
            const matchesFamily = !state.family || product.familiaCodigo === state.family;
            const currentStatus = stockStatus(product);
            const matchesStatus = state.status === 'todos' || currentStatus === state.status;
            return matchesText && matchesFamily && matchesStatus;
        });
    }

    function metrics() {
        return global.InventarioService?.getSummary?.() || { references: 0, low: 0, critical: 0, value: 0, movements: 0 };
    }

    function renderMetrics() {
        const data = metrics();
        return `
            <div class="inventory-kpis">
                <button class="inventory-kpi" data-filter-status="todos"><span>Referencias activas</span><strong>${data.references}</strong></button>
                <button class="inventory-kpi warning" data-filter-status="bajo"><span>Stock bajo</span><strong>${data.low}</strong></button>
                <button class="inventory-kpi danger" data-filter-status="critico"><span>Stock crítico</span><strong>${data.critical}</strong></button>
                <article class="inventory-kpi"><span>Valor del inventario</span><strong>${money(data.value)}</strong></article>
                <article class="inventory-kpi"><span>Movimientos registrados</span><strong>${data.movements}</strong></article>
            </div>`;
    }

    function renderStockTable() {
        const items = filteredProducts();
        return `
            <div class="inventory-panel">
                <div class="inventory-toolbar">
                    <div class="inventory-search"><i class="fas fa-search"></i><input id="inventorySearch" class="form-input" type="search" placeholder="Buscar producto, código, proveedor..." value="${esc(state.text)}"></div>
                    <select id="inventoryFamily" class="form-input"><option value="">Todas las familias</option>${families().map(f => `<option value="${esc(f.codigo)}" ${state.family === f.codigo ? 'selected' : ''}>${esc(f.nombre)}</option>`).join('')}</select>
                    <select id="inventoryStatus" class="form-input">
                        <option value="todos" ${state.status === 'todos' ? 'selected' : ''}>Todos los estados</option>
                        <option value="correcto" ${state.status === 'correcto' ? 'selected' : ''}>Correcto</option>
                        <option value="bajo" ${state.status === 'bajo' ? 'selected' : ''}>Stock bajo</option>
                        <option value="critico" ${state.status === 'critico' ? 'selected' : ''}>Crítico / agotado</option>
                    </select>
                    <button class="btn btn-primary" data-action="adjust-stock"><i class="fas fa-sliders"></i> Ajustar stock</button>
                </div>
                <div class="inventory-table-wrap">
                    <table class="inventory-table">
                        <thead><tr><th>Código</th><th>Producto</th><th>Familia</th><th>Stock</th><th>Mínimo</th><th>Precio</th><th>Valor</th><th>Ubicación</th><th>Estado</th><th>Acciones</th></tr></thead>
                        <tbody>${items.length ? items.map(product => {
                            const status = stockStatus(product);
                            return `<tr>
                                <td><strong>${esc(product.codigo)}</strong></td>
                                <td><div class="inventory-product"><strong>${esc(product.nombre)}</strong><small>${esc(product.proveedorPrincipalNombre || 'Sin proveedor')}</small></div></td>
                                <td>${esc(global.ProductosService?.familyName?.(product.familiaCodigo) || product.familiaCodigo)}</td>
                                <td><strong>${number(product.stockActual)} ${esc(product.unidad)}</strong></td>
                                <td>${number(product.stockMinimo)} ${esc(product.unidad)}</td>
                                <td>${money(product.precioCompra)}</td>
                                <td>${money(Number(product.stockActual || 0) * Number(product.precioCompra || 0))}</td>
                                <td>${esc(product.ubicacion || '—')}</td>
                                <td><span class="inventory-status ${status}">${status === 'correcto' ? 'Correcto' : status === 'bajo' ? 'Bajo' : 'Crítico'}</span></td>
                                <td><div class="inventory-actions"><button class="inventory-icon" title="Ajustar" data-action="adjust-product" data-id="${esc(product.id)}"><i class="fas fa-plus-minus"></i></button><button class="inventory-icon" title="Historial" data-action="product-history" data-id="${esc(product.id)}"><i class="fas fa-clock-rotate-left"></i></button></div></td>
                            </tr>`;
                        }).join('') : '<tr><td colspan="10"><div class="inventory-empty"><i class="fas fa-box-open"></i><strong>Sin resultados</strong><span>No hay productos que coincidan con los filtros.</span></div></td></tr>'}</tbody>
                    </table>
                </div>
            </div>`;
    }

    function movementLabel(type) {
        const labels = { entrada: 'Entrada', salida: 'Salida', ajuste: 'Ajuste', merma: 'Merma', traspaso: 'Traspaso' };
        return labels[type] || type || 'Movimiento';
    }

    function renderMovementsTable(list = movements()) {
        return `<div class="inventory-panel">
            <div class="inventory-panel-heading"><div><h3>Historial de movimientos</h3><p>Entradas, salidas, ajustes y mermas con trazabilidad.</p></div><span>${list.length} movimiento(s)</span></div>
            <div class="inventory-table-wrap"><table class="inventory-table movements"><thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Stock anterior</th><th>Stock posterior</th><th>Documento</th><th>Usuario</th><th>Observaciones</th></tr></thead>
            <tbody>${list.length ? list.map(item => `<tr><td>${esc(new Date(item.fecha).toLocaleString('es-MX'))}</td><td><strong>${esc(item.productoNombre)}</strong></td><td><span class="movement-type ${esc(item.tipo)}">${esc(movementLabel(item.tipo))}</span></td><td class="${Number(item.cantidad) >= 0 ? 'positive' : 'negative'}"><strong>${Number(item.cantidad) >= 0 ? '+' : ''}${number(item.cantidad)} ${esc(item.unidad)}</strong></td><td>${number(item.stockAnterior)}</td><td>${number(item.stockPosterior)}</td><td>${esc(item.documento || '—')}</td><td>${esc(item.usuario || 'Sistema')}</td><td>${esc(item.observaciones || '—')}</td></tr>`).join('') : '<tr><td colspan="9"><div class="inventory-empty"><i class="fas fa-clock-rotate-left"></i><strong>Sin movimientos</strong><span>Los movimientos aparecerán al recibir mercancía o ajustar stock.</span></div></td></tr>'}</tbody></table></div></div>`;
    }

    function renderAdjustmentModal() {
        const selected = global.InventarioService?.getProduct?.(state.selectedProductId);
        return `<div class="inventory-modal-overlay" id="inventoryModal" hidden><div class="inventory-modal"><div class="inventory-modal-header"><div><h3>Ajuste de inventario</h3><p>Registra una entrada, salida, merma o corrección.</p></div><button class="inventory-close" data-action="close-modal"><i class="fas fa-times"></i></button></div>
            <form id="inventoryAdjustmentForm"><div class="inventory-modal-body">
                <label class="form-group"><span class="form-label">Producto *</span><select class="form-input" id="adjustProduct" required><option value="">Seleccionar...</option>${products().filter(p => p.activo !== false).map(p => `<option value="${esc(p.id)}" ${selected?.id === p.id ? 'selected' : ''}>${esc(p.codigo)} · ${esc(p.nombre)}</option>`).join('')}</select></label>
                <div class="inventory-form-grid"><label class="form-group"><span class="form-label">Tipo *</span><select class="form-input" id="adjustType"><option value="entrada">Entrada manual</option><option value="salida">Salida manual</option><option value="merma">Merma</option><option value="ajuste">Ajuste de conteo</option></select></label><label class="form-group"><span class="form-label">Cantidad *</span><input class="form-input" id="adjustQuantity" type="number" step="0.001" min="0.001" required></label></div>
                <label class="form-group"><span class="form-label">Motivo / observaciones *</span><textarea class="form-input" id="adjustNotes" rows="4" required placeholder="Ej.: rotura, inventario físico, consumo interno..."></textarea></label>
                <div class="inventory-stock-preview" id="adjustPreview">Selecciona un producto para ver el stock actual.</div>
            </div><div class="inventory-modal-footer"><button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button><button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Registrar movimiento</button></div></form></div></div>`;
    }

    function render() {
        return `${renderStyles()}<section class="inventory-module"><div class="inventory-header"><div><h2><i class="fas fa-warehouse"></i> Inventario Inteligente</h2><p>Control central de existencias, valoración, alertas y movimientos.</p></div><button class="btn btn-primary" data-action="adjust-stock"><i class="fas fa-plus-minus"></i> Nuevo movimiento</button></div>${renderMetrics()}<nav class="inventory-tabs"><button class="${state.activeTab === 'stock' ? 'active' : ''}" data-tab="stock"><i class="fas fa-boxes-stacked"></i> Existencias</button><button class="${state.activeTab === 'movements' ? 'active' : ''}" data-tab="movements"><i class="fas fa-arrow-right-arrow-left"></i> Movimientos</button></nav>${state.activeTab === 'movements' ? renderMovementsTable() : renderStockTable()}${renderAdjustmentModal()}</section>`;
    }

    function renderStyles() {
        return `<style>
        .inventory-module{display:flex;flex-direction:column;gap:20px}.inventory-header{display:flex;justify-content:space-between;gap:18px;align-items:flex-start}.inventory-header h2{margin:0 0 6px}.inventory-header p,.inventory-panel-heading p{margin:0;color:var(--text-secondary)}.inventory-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.inventory-kpi{border:1px solid var(--border-color);background:var(--bg-card);border-radius:12px;padding:16px;text-align:left;color:inherit}.inventory-kpi span{display:block;color:var(--text-secondary);font-size:12px;margin-bottom:7px}.inventory-kpi strong{font-size:23px}.inventory-kpi.warning strong{color:#f5b942}.inventory-kpi.danger strong{color:#ff667f}.inventory-tabs{display:flex;gap:8px}.inventory-tabs button{border:1px solid var(--border-color);background:var(--bg-card);color:inherit;border-radius:9px;padding:10px 15px;cursor:pointer}.inventory-tabs button.active{border-color:var(--primary);color:var(--primary);background:rgba(225,61,88,.1)}.inventory-panel{border:1px solid var(--border-color);border-radius:12px;background:var(--bg-card);overflow:hidden}.inventory-toolbar,.inventory-panel-heading{display:flex;align-items:center;gap:10px;padding:15px;border-bottom:1px solid var(--border-color)}.inventory-panel-heading{justify-content:space-between}.inventory-panel-heading h3{margin:0 0 5px}.inventory-search{position:relative;flex:1}.inventory-search i{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--text-secondary)}.inventory-search input{padding-left:38px;width:100%}.inventory-table-wrap{overflow:auto}.inventory-table{width:100%;min-width:1120px;border-collapse:collapse}.inventory-table th,.inventory-table td{padding:12px 14px;border-bottom:1px solid var(--border-color);text-align:left;vertical-align:middle}.inventory-table th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--text-secondary)}.inventory-product{display:flex;flex-direction:column;gap:3px}.inventory-product small{color:var(--text-secondary)}.inventory-status,.movement-type{display:inline-flex;border-radius:999px;padding:5px 9px;font-size:12px;font-weight:600}.inventory-status.correcto,.movement-type.entrada{background:rgba(50,190,120,.15);color:#66d99a}.inventory-status.bajo,.movement-type.ajuste{background:rgba(245,185,66,.15);color:#f5c667}.inventory-status.critico,.movement-type.salida,.movement-type.merma{background:rgba(255,80,110,.15);color:#ff7a91}.inventory-actions{display:flex;gap:6px}.inventory-icon,.inventory-close{display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--border-color);border-radius:8px;background:transparent;color:inherit;cursor:pointer}.inventory-empty{padding:55px 20px;display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--text-secondary)}.inventory-empty i{font-size:34px}.positive{color:#66d99a}.negative{color:#ff7a91}.inventory-modal-overlay{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:rgba(4,5,13,.8);backdrop-filter:blur(4px)}.inventory-modal-overlay[hidden]{display:none}.inventory-modal{width:min(680px,100%);border:1px solid var(--border-color);border-radius:14px;background:var(--bg-card);box-shadow:0 24px 70px rgba(0,0,0,.45)}.inventory-modal-header,.inventory-modal-footer{display:flex;align-items:center;justify-content:space-between;padding:18px 20px}.inventory-modal-header{border-bottom:1px solid var(--border-color)}.inventory-modal-header h3{margin:0 0 5px}.inventory-modal-header p{margin:0;color:var(--text-secondary)}.inventory-modal-body{padding:20px}.inventory-modal-footer{border-top:1px solid var(--border-color);justify-content:flex-end;gap:10px}.inventory-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.inventory-stock-preview{padding:12px;border-radius:9px;background:rgba(255,255,255,.04);color:var(--text-secondary)}@media(max-width:1050px){.inventory-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.inventory-toolbar{align-items:stretch;flex-direction:column}}@media(max-width:650px){.inventory-header{flex-direction:column}.inventory-kpis,.inventory-form-grid{grid-template-columns:1fr}}
        </style>`;
    }

    function openModal(productId = null) {
        state.selectedProductId = productId;
        const modal = document.getElementById('inventoryModal');
        const select = document.getElementById('adjustProduct');
        if (select) select.value = productId || '';
        updatePreview();
        if (modal) modal.hidden = false;
    }

    function closeModal() {
        const modal = document.getElementById('inventoryModal');
        if (modal) modal.hidden = true;
        state.selectedProductId = null;
    }

    function updatePreview() {
        const id = document.getElementById('adjustProduct')?.value;
        const product = global.InventarioService?.getProduct?.(id);
        const preview = document.getElementById('adjustPreview');
        if (!preview) return;
        preview.textContent = product ? `Stock actual: ${number(product.stockActual)} ${product.unidad}` : 'Selecciona un producto para ver el stock actual.';
    }

    function saveAdjustment(event, app) {
        event.preventDefault();
        const submit = event.submitter || event.currentTarget.querySelector('button[type="submit"]');
        if (submit) submit.disabled = true;
        const result = global.InventarioService?.registerMovement?.({
            productoId: document.getElementById('adjustProduct')?.value,
            tipo: document.getElementById('adjustType')?.value || 'ajuste',
            cantidad: Number(document.getElementById('adjustQuantity')?.value || 0),
            observaciones: document.getElementById('adjustNotes')?.value.trim(),
            usuario: app?.currentUser?.nombre || app?.currentUser?.username || 'Usuario',
            sucursal: app?.currentSucursal || 'todas'
        }) || { ok: false, message: 'InventarioService no está disponible.' };

        if (submit) submit.disabled = false;
        if (!result.ok) {
            app?.showToast?.(result.message || 'No se pudo registrar el movimiento.', 'error');
            return;
        }
        closeModal();
        app?.showToast?.('Movimiento de inventario registrado.', 'success');
        refresh(app);
    }

    function refresh(app) {
        const area = document.getElementById('contentArea');
        if (area) area.innerHTML = global.CRMModules.render('inventario', { app });
    }

    function bind(app) {
        const module = document.querySelector('.inventory-module');
        if (!module) return;
        module.addEventListener('click', event => {
            const tab = event.target.closest('[data-tab]');
            if (tab) { state.activeTab = tab.dataset.tab; refresh(app); return; }
            const filter = event.target.closest('[data-filter-status]');
            if (filter) { state.status = filter.dataset.filterStatus; state.activeTab = 'stock'; refresh(app); return; }
            const button = event.target.closest('[data-action]');
            if (!button) return;
            if (button.dataset.action === 'adjust-stock') openModal();
            if (button.dataset.action === 'adjust-product') openModal(button.dataset.id);
            if (button.dataset.action === 'product-history') {
                state.activeTab = 'movements';
                const product = global.InventarioService?.getProduct?.(button.dataset.id);
                const area = document.querySelector('.inventory-panel');
                if (area && product) area.outerHTML = renderMovementsTable(global.InventarioService.getMovementsByProduct(product.id));
            }
            if (button.dataset.action === 'close-modal') closeModal();
        });
        document.getElementById('inventorySearch')?.addEventListener('input', event => { state.text = event.target.value; refresh(app); });
        document.getElementById('inventoryFamily')?.addEventListener('change', event => { state.family = event.target.value; refresh(app); });
        document.getElementById('inventoryStatus')?.addEventListener('change', event => { state.status = event.target.value; refresh(app); });
        document.getElementById('adjustProduct')?.addEventListener('change', updatePreview);
        document.getElementById('inventoryAdjustmentForm')?.addEventListener('submit', event => saveAdjustment(event, app));
        document.getElementById('inventoryModal')?.addEventListener('click', event => { if (event.target.id === 'inventoryModal') closeModal(); });
    }

    global.CRMModules.register('inventario', {
        title: 'Inventario Inteligente',
        description: 'Existencias, valoración, alertas y trazabilidad',
        render,
        afterRender({ app }) { bind(app); }
    });
})(window);
