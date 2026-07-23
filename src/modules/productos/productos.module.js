(function (global) {
    'use strict';

    const state = { text: '', family: '', providerId: '', status: 'todos', editingId: null };
    const esc = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
    const money = (value) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0));

    function root() { return document.getElementById('productosRoot'); }
    function service() { return global.ProductosService; }
    function providers() { return global.ProveedorService?.getAll?.() || []; }
    function canEdit(app) { return typeof app?.canEdit === 'function' ? app.canEdit() : true; }
    function filtered() { return service().search(state); }

    function options(items, valueKey, labelKey, selected = '') {
        return items.map((item) => `<option value="${esc(item[valueKey])}" ${String(item[valueKey]) === String(selected) ? 'selected' : ''}>${esc(item[labelKey])}</option>`).join('');
    }

    function stats() {
        const all = service().getAll();
        const active = all.filter((item) => item.activo);
        return {
            total: all.length,
            active: active.length,
            alerts: active.filter((item) => Number(item.stockActual || 0) <= Number(item.stockMinimo || 0)).length,
            value: active.reduce((sum, item) => sum + Number(item.stockActual || 0) * Number(item.precioCompra || 0), 0)
        };
    }

    function rows(app) {
        const products = filtered();
        if (!products.length) {
            return `<tr><td colspan="11"><div class="producto-empty"><i class="fas fa-box-open"></i><h3>Sin productos</h3><p>Crea el primer producto o modifica los filtros.</p>${canEdit(app) ? '<button type="button" class="btn btn-primary" data-product-action="new"><i class="fas fa-plus"></i> Nuevo producto</button>' : ''}</div></td></tr>`;
        }
        return products.map((product) => {
            const low = product.activo && Number(product.stockActual || 0) <= Number(product.stockMinimo || 0);
            return `<tr>
                <td><strong>${esc(product.codigo)}</strong><small class="producto-muted">${esc(product.codigoBarras || '')}</small></td>
                <td><div class="producto-name"><strong>${esc(product.nombre)}</strong><small>${esc(product.marca || product.subfamilia || '—')}</small></div></td>
                <td>${esc(service().familyName(product.familiaCodigo))}</td>
                <td>${esc(product.unidadCompra || product.unidad)}</td>
                <td>${esc(product.unidadConsumo || product.unidad)}</td>
                <td>${esc(product.proveedorPrincipalNombre || '—')}</td>
                <td>${money(product.precioCompra)}</td>
                <td class="${low ? 'producto-stock-alert' : ''}">${Number(product.stockActual || 0).toLocaleString('es-MX')}<small class="producto-muted">mín. ${Number(product.stockMinimo || 0).toLocaleString('es-MX')}</small></td>
                <td>${Number(product.iva || 0)}%</td>
                <td><span class="producto-status ${product.activo ? 'activo' : 'inactivo'}">${product.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td><div class="producto-actions">${canEdit(app) ? `<button type="button" class="btn btn-sm btn-secondary" title="Editar" data-product-action="edit" data-id="${esc(product.id)}"><i class="fas fa-pen"></i></button><button type="button" class="btn btn-sm btn-secondary" title="${product.activo ? 'Desactivar' : 'Activar'}" data-product-action="toggle" data-id="${esc(product.id)}"><i class="fas ${product.activo ? 'fa-ban' : 'fa-circle-check'}"></i></button>` : '—'}</div></td>
            </tr>`;
        }).join('');
    }

    function modal() {
        return `<div class="producto-modal-overlay" id="productoModal" hidden><div class="producto-modal" role="dialog" aria-modal="true" aria-labelledby="productoModalTitle">
            <div class="producto-modal-header"><div><h3 id="productoModalTitle">Nuevo producto</h3><p id="productoModalSubtitle">Ficha maestra para Compras, Inventario y Escandallos.</p></div><button type="button" class="btn btn-secondary" data-product-action="close"><i class="fas fa-times"></i></button></div>
            <form id="productoForm" novalidate><div class="producto-modal-body"><div class="producto-form-grid">
                <div class="form-group producto-form-span-2"><label class="form-label">Nombre *</label><input class="form-input" name="nombre" required maxlength="120"></div>
                <div class="form-group"><label class="form-label">Estado</label><select class="form-select" name="activo"><option value="true">Activo</option><option value="false">Inactivo</option></select></div>
                <div class="form-group"><label class="form-label">Familia *</label><select class="form-select" name="familiaCodigo" required>${options(service().getFamilies(), 'codigo', 'nombre', 'OTR')}</select></div>
                <div class="form-group"><label class="form-label">Subfamilia</label><input class="form-input" name="subfamilia"></div>
                <div class="form-group"><label class="form-label">Marca</label><input class="form-input" name="marca"></div>
                <div class="form-group"><label class="form-label">Código de barras</label><input class="form-input" name="codigoBarras"></div>
                <div class="form-group"><label class="form-label">Proveedor principal</label><select class="form-select" name="proveedorPrincipalId"><option value="">Sin asignar</option>${options(providers(), 'id', 'nombreComercial')}</select></div>
                <div class="form-group"><label class="form-label">Referencia proveedor</label><input class="form-input" name="referenciaProveedor"></div>
                <div class="form-group"><label class="form-label">Unidad de compra</label><select class="form-select" name="unidadCompra">${service().getUnits().map((unit) => `<option value="${esc(unit)}">${esc(unit)}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">Unidad de consumo</label><select class="form-select" name="unidadConsumo">${service().getUnits().map((unit) => `<option value="${esc(unit)}">${esc(unit)}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">Factor de conversión</label><input class="form-input" name="factorConversion" type="number" min="0.000001" step="0.000001" value="1"></div>
                <div class="form-group"><label class="form-label">Precio de compra</label><input class="form-input" name="precioCompra" type="number" min="0" step="0.01" value="0"></div>
                <div class="form-group"><label class="form-label">IVA</label><select class="form-select" name="iva">${service().getTaxRates().map((iva) => `<option value="${iva}" ${iva === 16 ? 'selected' : ''}>${iva}%</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">Tipo de uso</label><select class="form-select" name="tipoUso">${service().getUsageTypes().map((type) => `<option value="${esc(type)}">${esc(type.replace('_', ' '))}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">Stock actual</label><input class="form-input" name="stockActual" type="number" min="0" step="0.001" value="0"></div>
                <div class="form-group"><label class="form-label">Stock mínimo</label><input class="form-input" name="stockMinimo" type="number" min="0" step="0.001" value="0"></div>
                <div class="form-group"><label class="form-label">Stock máximo</label><input class="form-input" name="stockMaximo" type="number" min="0" step="0.001" value="0"></div>
                <div class="form-group"><label class="form-label">Punto de reposición</label><input class="form-input" name="puntoReposicion" type="number" min="0" step="0.001" value="0"></div>
                <div class="form-group producto-form-span-2"><label class="form-label">Ubicación</label><input class="form-input" name="ubicacion" placeholder="Almacén, cámara, estantería..."></div>
                <div class="form-group"><label class="form-label">Controles</label><div class="producto-checks"><label><input type="checkbox" name="controlaLotes"> Lotes</label><label><input type="checkbox" name="controlaCaducidad"> Caducidad</label></div></div>
                <div class="form-group producto-form-full"><label class="form-label">Descripción</label><textarea class="form-textarea" name="descripcion" rows="2"></textarea></div>
                <div class="form-group producto-form-full"><label class="form-label">Observaciones</label><textarea class="form-textarea" name="observaciones" rows="3"></textarea></div>
            </div><div class="form-error" id="productoFormError" hidden></div></div><div class="producto-modal-footer"><button type="button" class="btn btn-secondary" data-product-action="close">Cancelar</button><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Guardar producto</button></div></form>
        </div></div>`;
    }

    function render({ app }) {
        const data = stats();
        return `<section class="productos-view" id="productosRoot">
            <div class="productos-summary"><article><span>Total productos</span><strong id="productoStatTotal">${data.total}</strong></article><article><span>Productos activos</span><strong id="productoStatActive">${data.active}</strong></article><article><span>Alertas de stock</span><strong id="productoStatAlerts">${data.alerts}</strong></article><article><span>Valor estimado</span><strong id="productoStatValue">${money(data.value)}</strong></article></div>
            <div class="card"><div class="card-header responsive-card-header"><div><h3 class="card-title"><i class="fas fa-boxes-stacked"></i> Maestro de Productos</h3><p class="card-subtitle">Fuente única de productos para todo el ERP.</p></div>${canEdit(app) ? '<button type="button" class="btn btn-primary" data-product-action="new"><i class="fas fa-plus"></i> Nuevo producto</button>' : ''}</div>
            <div class="card-body productos-toolbar"><div class="search-box"><i class="fas fa-search"></i><input id="productoSearch" type="search" placeholder="Buscar por código, nombre, marca o ubicación..." value="${esc(state.text)}"></div><select class="form-select" id="productoFamily"><option value="">Todas las familias</option>${options(service().getFamilies(), 'codigo', 'nombre', state.family)}</select><select class="form-select" id="productoProvider"><option value="">Todos los proveedores</option>${options(providers(), 'id', 'nombreComercial', state.providerId)}</select><select class="form-select" id="productoStatus"><option value="todos">Todos</option><option value="activo" ${state.status === 'activo' ? 'selected' : ''}>Activos</option><option value="inactivo" ${state.status === 'inactivo' ? 'selected' : ''}>Inactivos</option></select><span id="productoCount">${filtered().length} resultado(s)</span></div>
            <div class="productos-table-wrap"><table class="data-table productos-table"><thead><tr><th>Código</th><th>Producto</th><th>Familia</th><th>Compra</th><th>Consumo</th><th>Proveedor</th><th>Precio</th><th>Stock</th><th>IVA</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="productoTableBody">${rows(app)}</tbody></table></div></div>
            ${modal()}
        </section>`;
    }

    function refresh(app) {
        const container = root();
        if (!container) return;
        const body = container.querySelector('#productoTableBody');
        if (body) body.innerHTML = rows(app);
        const data = stats();
        container.querySelector('#productoStatTotal').textContent = data.total;
        container.querySelector('#productoStatActive').textContent = data.active;
        container.querySelector('#productoStatAlerts').textContent = data.alerts;
        container.querySelector('#productoStatValue').textContent = money(data.value);
        container.querySelector('#productoCount').textContent = `${filtered().length} resultado(s)`;
    }

    function formError(message) {
        const box = root()?.querySelector('#productoFormError');
        if (!box) return;
        box.textContent = message;
        box.hidden = false;
    }

    function fillForm(form, product) {
        form.reset();
        const values = product || { activo: true, familiaCodigo: 'OTR', unidadCompra: 'unidad', unidadConsumo: 'unidad', factorConversion: 1, iva: 16, tipoUso: 'ingrediente', precioCompra: 0, stockActual: 0, stockMinimo: 0, stockMaximo: 0, puntoReposicion: 0 };
        Object.entries(values).forEach(([key, value]) => {
            const field = form.elements[key];
            if (!field) return;
            if (field.type === 'checkbox') field.checked = Boolean(value);
            else field.value = value ?? '';
        });
    }

    function openEditor(id = null) {
        const container = root();
        const modal = container?.querySelector('#productoModal');
        const form = container?.querySelector('#productoForm');
        if (!modal || !form) return;
        state.editingId = id || null;
        const product = id ? service().getById(id) : null;
        fillForm(form, product);
        container.querySelector('#productoFormError').hidden = true;
        container.querySelector('#productoModalTitle').textContent = product ? 'Editar producto' : 'Nuevo producto';
        container.querySelector('#productoModalSubtitle').textContent = product ? `Código ${product.codigo}` : 'Ficha maestra para Compras, Inventario y Escandallos.';
        modal.hidden = false;
        requestAnimationFrame(() => form.elements.nombre.focus());
    }

    function closeModal() {
        const modal = root()?.querySelector('#productoModal');
        if (modal) modal.hidden = true;
        state.editingId = null;
    }

    function submit(event, app) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const formData = new FormData(form);
        const provider = providers().find((item) => String(item.id) === String(formData.get('proveedorPrincipalId')));
        const input = Object.fromEntries(formData.entries());
        input.activo = input.activo === 'true';
        input.controlaLotes = formData.has('controlaLotes');
        input.controlaCaducidad = formData.has('controlaCaducidad');
        input.proveedorPrincipalNombre = provider?.nombreComercial || '';
        const result = state.editingId ? service().update(state.editingId, input) : service().create(input);
        if (!result.ok) {
            formError(result.message || 'No se pudo guardar el producto.');
            return app?.showToast?.(result.message || 'No se pudo guardar el producto.', 'error');
        }
        closeModal();
        refresh(app);
        app?.showToast?.(state.editingId ? 'Producto actualizado.' : 'Producto creado.', 'success');
    }

    function bind(app) {
        const container = root();
        if (!container || container.dataset.productosBound === 'true') return;
        container.dataset.productosBound = 'true';

        container.addEventListener('click', (event) => {
            const button = event.target.closest('[data-product-action]');
            if (!button || !container.contains(button)) return;
            const action = button.dataset.productAction;
            if (action === 'new') return openEditor();
            if (action === 'edit') return openEditor(button.dataset.id);
            if (action === 'close') return closeModal();
            if (action === 'toggle') {
                const result = service().toggleActive(button.dataset.id);
                if (!result.ok) return app?.showToast?.(result.message, 'error');
                refresh(app);
                app?.showToast?.('Estado del producto actualizado.', 'success');
            }
        });

        container.addEventListener('input', (event) => {
            if (event.target.id === 'productoSearch') {
                state.text = event.target.value;
                refresh(app);
            }
        });
        container.addEventListener('change', (event) => {
            if (event.target.id === 'productoFamily') state.family = event.target.value;
            if (event.target.id === 'productoProvider') state.providerId = event.target.value;
            if (event.target.id === 'productoStatus') state.status = event.target.value;
            if (['productoFamily', 'productoProvider', 'productoStatus'].includes(event.target.id)) refresh(app);
        });
        container.querySelector('#productoForm')?.addEventListener('submit', (event) => submit(event, app));
        container.querySelector('#productoModal')?.addEventListener('click', (event) => { if (event.target.id === 'productoModal') closeModal(); });
    }

    global.CRMModules.register('productos', {
        title: 'Maestro de Productos',
        description: 'Catálogo central de productos del ERP',
        render,
        afterRender({ app }) { bind(app); }
    });
})(window);
