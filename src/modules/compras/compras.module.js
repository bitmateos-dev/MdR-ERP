(function (global) {
    'use strict';

    const state = { search: '', status: 'todos', editId: null };
    const esc = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

    function root() { return document.getElementById('proveedoresRoot'); }
    function canEdit(app) { return typeof app?.canEdit === 'function' ? app.canEdit() : true; }
    function canDelete(app) {
        const role = app?.currentUser?.rol;
        return Boolean(role && app?.roles?.[role]?.canDelete);
    }
    function all() { return global.ProveedorService?.getAll?.() || []; }
    function filtered() {
        const query = state.search.trim().toLowerCase();
        return all().filter((item) => {
            const matchesStatus = state.status === 'todos' || item.estado === state.status;
            const haystack = [item.codigo, item.nombreComercial, item.razonSocial, item.rfc || item.cif, item.contacto, item.telefono, item.email]
                .join(' ').toLowerCase();
            return matchesStatus && (!query || haystack.includes(query));
        }).sort((a, b) => String(a.nombreComercial || '').localeCompare(String(b.nombreComercial || ''), 'es-MX'));
    }
    function formatDate(value) {
        if (!value) return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('es-MX').format(date);
    }
    function stats() {
        const items = all();
        return { total: items.length, active: items.filter((x) => x.estado !== 'inactivo').length, inactive: items.filter((x) => x.estado === 'inactivo').length };
    }
    function renderRows(app) {
        const items = filtered();
        if (!items.length) return `<tr><td colspan="9"><div class="prov-empty"><i class="fas fa-truck"></i><h3>No hay proveedores</h3><p>Crea el primer proveedor o cambia los filtros.</p>${canEdit(app) ? '<button class="btn btn-primary" type="button" data-prov-action="new"><i class="fas fa-plus"></i> Nuevo proveedor</button>' : ''}</div></td></tr>`;
        return items.map((item) => `<tr>
            <td><strong>${esc(item.codigo || '—')}</strong></td>
            <td><div class="prov-name"><strong>${esc(item.nombreComercial)}</strong><small>${esc(item.razonSocial || 'Sin razón social')}</small></div></td>
            <td>${esc(item.rfc || item.cif || '—')}</td>
            <td><div class="prov-name"><span>${esc(item.telefono || '—')}</span><small>${esc(item.contacto || '')}</small></div></td>
            <td>${esc(item.email || '—')}</td>
            <td>${esc(item.formaPago || '—')}</td>
            <td>${formatDate(item.fechaAlta)}</td>
            <td><span class="prov-status ${item.estado === 'inactivo' ? 'inactive' : 'active'}">${item.estado === 'inactivo' ? 'Inactivo' : 'Activo'}</span></td>
            <td><div class="prov-actions">
                ${canEdit(app) ? `<button class="btn-icon" type="button" data-prov-action="edit" data-id="${esc(item.id)}" title="Editar"><i class="fas fa-pen"></i></button><button class="btn-icon" type="button" data-prov-action="toggle" data-id="${esc(item.id)}" title="${item.estado === 'inactivo' ? 'Reactivar' : 'Desactivar'}"><i class="fas ${item.estado === 'inactivo' ? 'fa-circle-play' : 'fa-circle-pause'}"></i></button>` : ''}
                ${canDelete(app) ? `<button class="btn-icon danger-text" type="button" data-prov-action="delete" data-id="${esc(item.id)}" title="Eliminar"><i class="fas fa-trash"></i></button>` : ''}
            </div></td>
        </tr>`).join('');
    }
    function renderModal() {
        return `<div class="prov-overlay" id="proveedorModal" hidden><div class="prov-modal" role="dialog" aria-modal="true" aria-labelledby="proveedorModalTitle">
            <div class="prov-modal-header"><div><h3 id="proveedorModalTitle">Nuevo proveedor</h3><p>Información comercial, fiscal y logística.</p></div><button type="button" class="prov-close" data-prov-action="close"><i class="fas fa-times"></i></button></div>
            <form id="proveedorForm" novalidate><div class="prov-modal-body"><div class="prov-form-grid">
                <div class="form-group"><label class="form-label">Nombre comercial *</label><input class="form-input" name="nombreComercial" required maxlength="100"></div>
                <div class="form-group"><label class="form-label">Razón social</label><input class="form-input" name="razonSocial" maxlength="120"></div>
                <div class="form-group"><label class="form-label">RFC *</label><input class="form-input" name="rfc" required maxlength="20" autocomplete="off"></div>
                <div class="form-group"><label class="form-label">Persona de contacto</label><input class="form-input" name="contacto" maxlength="100"></div>
                <div class="form-group"><label class="form-label">Teléfono</label><input class="form-input" name="telefono" maxlength="30"></div>
                <div class="form-group"><label class="form-label">Correo</label><input class="form-input" name="email" type="email" maxlength="120"></div>
                <div class="form-group prov-full"><label class="form-label">Dirección</label><input class="form-input" name="direccion" maxlength="180"></div>
                <div class="form-group"><label class="form-label">Código postal</label><input class="form-input" name="codigoPostal" maxlength="10"></div>
                <div class="form-group"><label class="form-label">Municipio / población</label><input class="form-input" name="poblacion" maxlength="80"></div>
                <div class="form-group"><label class="form-label">Estado</label><input class="form-input" name="provincia" maxlength="80" value="Puebla"></div>
                <div class="form-group"><label class="form-label">Forma de pago</label><select class="form-input" name="formaPago"><option>Contado</option><option>Transferencia</option><option>Tarjeta</option><option>Crédito 15 días</option><option>Crédito 30 días</option><option>Crédito 60 días</option></select></div>
                <div class="form-group"><label class="form-label">Plazo de suministro (días)</label><input class="form-input" name="diasSuministro" type="number" min="0" max="365" value="1"></div>
                <div class="form-group"><label class="form-label">Situación</label><select class="form-input" name="estado"><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
                <div class="form-group prov-full"><label class="form-label">Observaciones</label><textarea class="form-input" name="observaciones" rows="3"></textarea></div>
                <p class="prov-error prov-full" id="proveedorFormError" hidden></p>
            </div></div><div class="prov-modal-footer"><button type="button" class="btn btn-secondary" data-prov-action="close">Cancelar</button><button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar proveedor</button></div></form>
        </div></div>`;
    }
    function styles() { return `<style>
        .prov-root{display:grid;gap:20px}.prov-header,.prov-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px}.prov-header h2{margin:0 0 5px}.prov-header p{margin:0;opacity:.7}.prov-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.prov-card{display:flex;gap:14px;align-items:center;padding:18px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:rgba(255,255,255,.035)}.prov-card i{font-size:22px}.prov-card span{display:block;opacity:.65;font-size:13px}.prov-card strong{font-size:23px}.prov-toolbar-left{display:flex;gap:12px;flex:1}.prov-search{position:relative;max-width:430px;flex:1}.prov-search i{position:absolute;left:13px;top:50%;transform:translateY(-50%);opacity:.55}.prov-search input{padding-left:38px}.prov-table-wrap{overflow:auto;border:1px solid rgba(255,255,255,.08);border-radius:14px}.prov-table{width:100%;border-collapse:collapse;min-width:1050px}.prov-table th,.prov-table td{padding:13px 14px;text-align:left;border-bottom:1px solid rgba(255,255,255,.065)}.prov-table th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;opacity:.65}.prov-name{display:grid;gap:2px}.prov-name small{opacity:.58}.prov-status{display:inline-flex;padding:5px 9px;border-radius:999px;font-size:12px}.prov-status.active{background:rgba(34,197,94,.15);color:#86efac}.prov-status.inactive{background:rgba(148,163,184,.15);color:#cbd5e1}.prov-actions{display:flex;gap:6px}.prov-empty{text-align:center;padding:45px 20px}.prov-empty i{font-size:34px;opacity:.45}.prov-overlay{position:fixed;inset:0;z-index:1500;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.72)}.prov-overlay[hidden]{display:none!important}.prov-modal{width:min(820px,100%);max-height:92vh;overflow:auto;background:#151922;border:1px solid rgba(255,255,255,.12);border-radius:16px;box-shadow:0 24px 80px rgba(0,0,0,.45)}.prov-modal-header,.prov-modal-footer{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:18px 20px}.prov-modal-header{border-bottom:1px solid rgba(255,255,255,.08)}.prov-modal-header h3,.prov-modal-header p{margin:0}.prov-modal-header p{opacity:.65;margin-top:4px}.prov-close{border:0;background:transparent;color:inherit;font-size:20px;cursor:pointer}.prov-modal-body{padding:20px}.prov-modal-footer{border-top:1px solid rgba(255,255,255,.08);justify-content:flex-end}.prov-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.prov-full{grid-column:1/-1}.prov-error{padding:10px 12px;border-radius:9px;background:rgba(239,68,68,.13);color:#fecaca}.danger-text{color:#fca5a5}@media(max-width:760px){.prov-header,.prov-toolbar{align-items:stretch;flex-direction:column}.prov-toolbar-left,.prov-form-grid{display:grid;grid-template-columns:1fr}.prov-search{max-width:none}.prov-stats{grid-template-columns:1fr}.prov-full{grid-column:auto}}
    </style>`; }
    function render({ app } = {}) {
        const s = stats();
        return `${styles()}<section class="prov-root" id="proveedoresRoot">
            <div class="prov-header"><div><h2><i class="fas fa-truck-loading"></i> Proveedores</h2><p>Gestiona los proveedores y sus condiciones comerciales.</p></div>${canEdit(app) ? '<button class="btn btn-primary" type="button" data-prov-action="new"><i class="fas fa-plus"></i> Nuevo proveedor</button>' : ''}</div>
            <div class="prov-stats"><article class="prov-card"><i class="fas fa-truck"></i><div><span>Total</span><strong>${s.total}</strong></div></article><article class="prov-card"><i class="fas fa-circle-check"></i><div><span>Activos</span><strong>${s.active}</strong></div></article><article class="prov-card"><i class="fas fa-circle-pause"></i><div><span>Inactivos</span><strong>${s.inactive}</strong></div></article></div>
            <div class="prov-toolbar"><div class="prov-toolbar-left"><label class="prov-search"><i class="fas fa-search"></i><input class="form-input" id="proveedoresSearch" placeholder="Buscar por nombre, RFC, contacto…" value="${esc(state.search)}"></label><select class="form-input" id="proveedoresStatus"><option value="todos" ${state.status === 'todos' ? 'selected' : ''}>Todos los estados</option><option value="activo" ${state.status === 'activo' ? 'selected' : ''}>Activos</option><option value="inactivo" ${state.status === 'inactivo' ? 'selected' : ''}>Inactivos</option></select></div></div>
            <div class="prov-table-wrap"><table class="prov-table"><thead><tr><th>Código</th><th>Proveedor</th><th>RFC</th><th>Contacto</th><th>Correo</th><th>Pago</th><th>Alta</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>${renderRows(app)}</tbody></table></div>${renderModal()}
        </section>`;
    }
    function refresh(app) {
        const area = document.getElementById('contentArea');
        if (!area) return;
        area.innerHTML = global.CRMModules.render('compras', { app });
        bind(app);
    }
    function showError(message) {
        const box = root()?.querySelector('#proveedorFormError');
        if (!box) return;
        box.textContent = message;
        box.hidden = false;
    }
    function openEditor(id = null) {
        const container = root();
        const modal = container?.querySelector('#proveedorModal');
        const form = container?.querySelector('#proveedorForm');
        if (!modal || !form) return;
        state.editId = id || null;
        form.reset();
        container.querySelector('#proveedorFormError').hidden = true;
        const item = state.editId ? global.ProveedorService.getById(state.editId) : null;
        container.querySelector('#proveedorModalTitle').textContent = item ? 'Editar proveedor' : 'Nuevo proveedor';
        ['nombreComercial','razonSocial','contacto','telefono','email','direccion','codigoPostal','poblacion','provincia','formaPago','diasSuministro','estado','observaciones'].forEach((name) => {
            if (form.elements[name]) form.elements[name].value = item?.[name] ?? form.elements[name].defaultValue ?? '';
        });
        form.elements.rfc.value = item?.rfc || item?.cif || '';
        if (!item) { form.elements.provincia.value = 'Puebla'; form.elements.diasSuministro.value = '1'; form.elements.estado.value = 'activo'; form.elements.formaPago.value = 'Contado'; }
        modal.hidden = false;
        requestAnimationFrame(() => form.elements.nombreComercial.focus());
    }
    function closeModal() {
        const modal = root()?.querySelector('#proveedorModal');
        if (modal) modal.hidden = true;
        state.editId = null;
    }
    function submit(event, app) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const data = Object.fromEntries(new FormData(form).entries());
        const result = state.editId ? global.ProveedorService.update(state.editId, data) : global.ProveedorService.create(data);
        if (!result.ok) { showError(result.message || 'No se pudo guardar el proveedor.'); app?.showToast?.(result.message || 'No se pudo guardar el proveedor.', 'error'); return; }
        closeModal();
        refresh(app);
        app?.showToast?.('Proveedor guardado correctamente.', 'success');
        global.CRMAudit?.log?.('compras.proveedor_guardado', { id: result.proveedor?.id });
    }
    function bind(app) {
        const container = root();
        if (!container || container.dataset.provBound === 'true') return;
        container.dataset.provBound = 'true';
        container.addEventListener('click', (event) => {
            const button = event.target.closest('[data-prov-action]');
            if (!button || !container.contains(button)) return;
            const action = button.dataset.provAction;
            const id = button.dataset.id;
            if (action === 'new') return openEditor();
            if (action === 'edit') return openEditor(id);
            if (action === 'close') return closeModal();
            if (action === 'toggle') {
                const result = global.ProveedorService.toggle(id);
                if (!result.ok) return app?.showToast?.(result.message, 'error');
                refresh(app); return app?.showToast?.('Estado del proveedor actualizado.', 'success');
            }
            if (action === 'delete') {
                const item = global.ProveedorService.getById(id);
                if (!item || !global.confirm(`¿Eliminar al proveedor "${item.nombreComercial}"?`)) return;
                const result = global.ProveedorService.remove(id);
                if (!result.ok) return app?.showToast?.(result.message, 'error');
                refresh(app); return app?.showToast?.('Proveedor eliminado correctamente.', 'success');
            }
        });
        container.addEventListener('input', (event) => {
            if (event.target.id === 'proveedoresSearch') { state.search = event.target.value; refresh(app); }
        });
        container.addEventListener('change', (event) => {
            if (event.target.id === 'proveedoresStatus') { state.status = event.target.value; refresh(app); }
        });
        container.querySelector('#proveedorForm')?.addEventListener('submit', (event) => submit(event, app));
        container.querySelector('#proveedorModal')?.addEventListener('click', (event) => { if (event.target.id === 'proveedorModal') closeModal(); });
    }

    global.CRMModules.register('compras', { title: 'Compras y Proveedores', description: 'Gestión de proveedores', render, afterRender({ app }) { bind(app); } });
})(window);
