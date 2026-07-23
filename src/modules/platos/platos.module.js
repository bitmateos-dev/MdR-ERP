(function (global) {
    'use strict';
    const state = { text: '', family: '', status: 'todos', editingId: null, draftIngredients: [] };
    const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
    const money = value => Number(value || 0).toLocaleString('es-MX',{style:'currency',currency:'MXN'});
    function service() { if (!global.PlatosService) throw new Error('PlatosService no disponible.'); return global.PlatosService; }
    function refresh(app) {
        const target = document.getElementById('contentArea');
        if (target) target.innerHTML = global.CRMModules.render('platos', { app });
    }
    function list() { return service().search({ text: state.text, family: state.family, status: state.status }); }
    function summary(items) {
        const active = items.filter(x=>x.activo).length;
        const avgMargin = items.length ? items.reduce((s,x)=>s+Number(x.margenPorcentaje||0),0)/items.length : 0;
        const lowMargin = items.filter(x=>x.activo && Number(x.margenPorcentaje||0)<60).length;
        return `<div class="platos-summary"><div class="platos-kpi"><span>Platos</span><strong>${items.length}</strong></div><div class="platos-kpi"><span>Activos</span><strong>${active}</strong></div><div class="platos-kpi"><span>Margen medio</span><strong>${avgMargin.toFixed(1)}%</strong></div><div class="platos-kpi"><span>Margen bajo</span><strong>${lowMargin}</strong></div></div>`;
    }
    function rows() {
        const items = list();
        if (!items.length) return `<tr><td colspan="10"><div class="platos-empty"><i class="fas fa-utensils fa-2x"></i><h3>Sin platos</h3><p>Crea el primer plato y su escandallo.</p><button class="btn btn-primary" data-action="new"><i class="fas fa-plus"></i> Nuevo plato</button></div></td></tr>`;
        return items.map(item => {
            const marginClass = item.margenPorcentaje >= 65 ? 'good' : item.margenPorcentaje >= 50 ? 'warn' : 'bad';
            return `<tr><td><strong>${esc(item.codigo)}</strong></td><td><strong>${esc(item.nombre)}</strong><br><small>${esc(item.descripcion||'')}</small></td><td>${esc(item.familia)}</td><td>${money(item.precioVenta)}</td><td>${money(item.costePorRacion)}</td><td>${money(item.beneficioBruto)}</td><td class="platos-margin ${marginClass}"><strong>${Number(item.margenPorcentaje||0).toFixed(1)}%</strong></td><td>${Number(item.foodCostPorcentaje||0).toFixed(1)}%</td><td><span class="platos-status ${item.activo?'on':'off'}">${item.activo?'Activo':'Inactivo'}</span></td><td><div class="platos-actions"><button class="platos-icon-button" data-action="edit" data-id="${esc(item.id)}" title="Editar"><i class="fas fa-pen"></i></button><button class="platos-icon-button" data-action="toggle" data-id="${esc(item.id)}" title="Activar/desactivar"><i class="fas fa-power-off"></i></button><button class="platos-icon-button platos-danger" data-action="delete" data-id="${esc(item.id)}" title="Eliminar"><i class="fas fa-trash"></i></button></div></td></tr>`;
        }).join('');
    }
    function ingredientRow(item = {}) {
        const products = service().getAvailableProducts();
        return `<tr data-line-id="${esc(item.id || global.crypto?.randomUUID?.() || `line-${Date.now()}-${Math.random()}`)}"><td><select class="form-input ingredient-product"><option value="">Seleccionar ingrediente...</option>${products.map(p=>`<option value="${esc(p.id)}" ${p.id===item.productoId?'selected':''}>${esc(p.codigo)} · ${esc(p.nombre)}</option>`).join('')}</select></td><td><input class="form-input ingredient-qty" type="number" min="0.0001" step="0.0001" value="${Number(item.cantidad||0)}"></td><td class="ingredient-unit">${esc(item.unidad||'—')}</td><td class="ingredient-price">${money(item.costeUnitario||0)}</td><td class="ingredient-cost">${money((item.cantidad||0)*(item.costeUnitario||0))}</td><td><button type="button" class="platos-icon-button platos-danger" data-action="remove-line"><i class="fas fa-times"></i></button></td></tr>`;
    }
    function modal() {
        return `<div class="platos-modal-overlay" id="platosModal" hidden><div class="platos-modal"><div class="platos-modal-head"><div><h3 id="platosModalTitle">Nuevo plato</h3><p>Ficha, escandallo, coste y rentabilidad.</p></div><button class="platos-icon-button" data-action="close"><i class="fas fa-times"></i></button></div><form id="platoForm"><div class="platos-modal-body"><div class="platos-form-grid"><div class="form-group"><label class="form-label">Nombre *</label><input class="form-input" name="nombre" required></div><div class="form-group"><label class="form-label">Familia</label><select class="form-input" name="familia">${service().getFamilies().map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="form-group"><label class="form-label">Precio de venta con IVA *</label><input class="form-input" name="precioVenta" type="number" min="0" step="0.01" required></div><div class="form-group"><label class="form-label">IVA venta</label><select class="form-input" name="ivaVenta"><option value="0">0%</option><option value="8">8%</option><option value="16" selected>16%</option></select></div><div class="form-group"><label class="form-label">Raciones de la receta</label><input class="form-input" name="raciones" type="number" min="1" step="1" value="1"></div><div class="form-group"><label class="form-label">Merma estimada %</label><input class="form-input" name="mermaPorcentaje" type="number" min="0" max="100" step="0.1" value="0"></div><div class="form-group"><label class="form-label">Consumibles receta</label><input class="form-input" name="consumibles" type="number" min="0" step="0.01" value="0"></div><div class="form-group"><label class="form-label">Otros costes receta</label><input class="form-input" name="otrosCostes" type="number" min="0" step="0.01" value="0"></div><div class="form-group"><label class="form-label">Estado</label><select class="form-input" name="activo"><option value="true">Activo</option><option value="false">Inactivo</option></select></div><div class="form-group platos-form-full"><label class="form-label">Descripción</label><textarea class="form-input" name="descripcion" rows="2"></textarea></div></div><div class="escandallo-box"><div class="escandallo-head"><div><strong>Ingredientes del escandallo</strong><br><small>La cantidad se expresa en la unidad de consumo del producto. El coste se convierte automáticamente desde la unidad de compra.</small></div><button type="button" class="btn btn-secondary" data-action="add-line"><i class="fas fa-plus"></i> Ingrediente</button></div><table class="escandallo-table"><thead><tr><th>Ingrediente</th><th>Cantidad</th><th>Unidad</th><th>Coste unidad</th><th>Coste</th><th></th></tr></thead><tbody id="ingredientsBody"></tbody></table></div><div class="platos-cost-grid"><div class="platos-cost"><span>Ingredientes</span><strong id="costIngredients">$0.00</strong></div><div class="platos-cost"><span>Merma</span><strong id="costWaste">$0.00</strong></div><div class="platos-cost"><span>Coste/ración</span><strong id="costPortion">$0.00</strong></div><div class="platos-cost"><span>Beneficio</span><strong id="grossProfit">$0.00</strong></div><div class="platos-cost"><span>Margen</span><strong id="grossMargin">0,0%</strong></div><div class="platos-cost"><span>Food cost</span><strong id="foodCost">0,0%</strong></div></div></div><div class="platos-modal-foot"><button type="button" class="btn btn-secondary" data-action="close">Cancelar</button><button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar plato</button></div></form></div></div>`;
    }
    function formData() {
        const form = document.getElementById('platoForm');
        const values = Object.fromEntries(new FormData(form).entries());
        const products = service().getAvailableProducts();
        const ingredientes = [...document.querySelectorAll('#ingredientsBody tr')].map(row => {
            const product = products.find(p=>p.id===row.querySelector('.ingredient-product').value);
            return product ? { id: row.dataset.lineId, productoId: product.id, productoCodigo: product.codigo, productoNombre: product.nombre, cantidad: Number(row.querySelector('.ingredient-qty').value||0), unidad: product.unidadConsumo || product.unidad || 'unidad', costeUnitario: service().getProductCostPerConsumptionUnit(product) } : null;
        }).filter(Boolean);
        return { ...values, activo: values.activo === 'true', ingredientes };
    }
    function recalc() {
        const form = document.getElementById('platoForm'); if (!form) return;
        const calc = service().calculate(formData()).costes;
        document.getElementById('costIngredients').textContent=money(calc.costeIngredientes);
        document.getElementById('costWaste').textContent=money(calc.costeMerma);
        document.getElementById('costPortion').textContent=money(calc.costePorRacion);
        document.getElementById('grossProfit').textContent=money(calc.beneficioBruto);
        document.getElementById('grossMargin').textContent=`${calc.margenPorcentaje.toFixed(1)}%`;
        document.getElementById('foodCost').textContent=`${calc.foodCostPorcentaje.toFixed(1)}%`;
        [...document.querySelectorAll('#ingredientsBody tr')].forEach(row=>{
            const products=service().getAvailableProducts(); const p=products.find(x=>x.id===row.querySelector('.ingredient-product').value); const q=Number(row.querySelector('.ingredient-qty').value||0); const unitCost=service().getProductCostPerConsumptionUnit(p);
            row.querySelector('.ingredient-unit').textContent=p?.unidadConsumo||p?.unidad||'—'; row.querySelector('.ingredient-price').textContent=money(unitCost); row.querySelector('.ingredient-cost').textContent=money(q*unitCost);
        });
    }
    function open(item = null) {
        state.editingId = item?.id || null;
        const overlay=document.getElementById('platosModal'); const form=document.getElementById('platoForm'); if(!overlay||!form)return;
        form.reset(); document.getElementById('platosModalTitle').textContent=item?'Editar plato':'Nuevo plato';
        const body=document.getElementById('ingredientsBody'); body.innerHTML='';
        if(item){ Object.entries(item).forEach(([key,value])=>{ const field=form.elements.namedItem(key); if(field && key!=='ingredientes') field.value=String(value); }); (item.ingredientes||[]).forEach(x=>body.insertAdjacentHTML('beforeend',ingredientRow(x))); }
        else body.insertAdjacentHTML('beforeend',ingredientRow());
        overlay.hidden=false; recalc();
    }
    function close(){ const overlay=document.getElementById('platosModal'); if(overlay)overlay.hidden=true; state.editingId=null; }
    function bind(app) {
        const root = document.getElementById('contentArea');
        if (!root) return;
        root.__platosApp = app;
        if (root.dataset.platosBound === 'true') return;
        root.dataset.platosBound = 'true';

        root.addEventListener('click', event => {
            const view = event.target.closest('.platos-view');
            if (!view) return;
            const button = event.target.closest('[data-action]');
            if (!button || !view.contains(button)) return;
            const currentApp = root.__platosApp;
            const action = button.dataset.action;
            const id = button.dataset.id;
            if (action === 'new') return open();
            if (action === 'close') return close();
            if (action === 'edit') return open(service().getById(id));
            if (action === 'toggle') {
                const result = service().toggleActive(id);
                currentApp?.showToast?.(result.ok ? 'Estado actualizado' : result.message, result.ok ? 'success' : 'error');
                return refresh(currentApp);
            }
            if (action === 'delete') {
                const item = service().getById(id);
                if (item && global.confirm(`¿Eliminar "${item.nombre}"?`)) {
                    const result = service().remove(id);
                    currentApp?.showToast?.(result.ok ? 'Plato eliminado' : result.message, result.ok ? 'success' : 'error');
                    refresh(currentApp);
                }
                return;
            }
            if (action === 'add-line') {
                document.getElementById('ingredientsBody')?.insertAdjacentHTML('beforeend', ingredientRow());
                return recalc();
            }
            if (action === 'remove-line') {
                button.closest('tr')?.remove();
                return recalc();
            }
        });

        root.addEventListener('submit', event => {
            if (event.target?.id !== 'platoForm') return;
            event.preventDefault();
            const currentApp = root.__platosApp;
            const data = formData();
            const result = state.editingId ? service().update(state.editingId, data) : service().create(data);
            if (!result.ok) return currentApp?.showToast?.(result.message, 'error');
            currentApp?.showToast?.(state.editingId ? 'Plato actualizado' : 'Plato creado', 'success');
            close();
            refresh(currentApp);
        });

        root.addEventListener('input', event => {
            if (!event.target.closest('.platos-view')) return;
            if (event.target.id === 'platosSearch') {
                state.text = event.target.value;
                return refresh(root.__platosApp);
            }
            if (event.target.closest('#platoForm')) recalc();
        });

        root.addEventListener('change', event => {
            if (!event.target.closest('.platos-view')) return;
            if (event.target.id === 'platosFamily') {
                state.family = event.target.value;
                return refresh(root.__platosApp);
            }
            if (event.target.id === 'platosStatus') {
                state.status = event.target.value;
                return refresh(root.__platosApp);
            }
            if (event.target.closest('#platoForm')) recalc();
        });

        global.CRMEventBus?.on?.('products:changed', () => {
            if (document.querySelector('.platos-view')) refresh(root.__platosApp);
        });
    }
    global.CRMModules.register('platos', {
        title:'Escandallos y Rentabilidad', description:'Coste real, beneficio y margen por plato',
        render(){ const all=service().getAll(); return `<section class="platos-view"><div class="platos-head"><div><h2><i class="fas fa-utensils"></i> Escandallos y Rentabilidad</h2><p>Define platos, ingredientes, costes y margen bruto por ración.</p></div><button class="btn btn-primary" data-action="new"><i class="fas fa-plus"></i> Nuevo plato</button></div>${summary(all)}<div class="platos-panel"><div class="platos-toolbar"><div class="platos-filters"><input id="platosSearch" class="form-input" placeholder="Buscar plato..." value="${esc(state.text)}"><select id="platosFamily" class="form-input"><option value="">Todas las familias</option>${service().getFamilies().map(x=>`<option ${state.family===x?'selected':''}>${esc(x)}</option>`).join('')}</select><select id="platosStatus" class="form-input"><option value="todos" ${state.status==='todos'?'selected':''}>Todos</option><option value="activo" ${state.status==='activo'?'selected':''}>Activos</option><option value="inactivo" ${state.status==='inactivo'?'selected':''}>Inactivos</option></select></div><span>${list().length} resultado(s)</span></div><div class="platos-table-wrap"><table class="platos-table"><thead><tr><th>Código</th><th>Plato</th><th>Familia</th><th>Precio</th><th>Coste/ración</th><th>Beneficio</th><th>Margen</th><th>Food cost</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${rows()}</tbody></table></div></div>${modal()}</section>`; },
        afterRender({app}){bind(app);}
    });
})(window);
