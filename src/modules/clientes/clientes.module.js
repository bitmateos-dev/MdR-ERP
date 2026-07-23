(function (global) {
    'use strict';

    const state = {
        search: '',
        type: 'todos',
        editId: null
    };

    const esc = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[char]));

    function root() {
        return document.getElementById('clientesRoot');
    }

    function canEdit(app) {
        return typeof app?.canEdit === 'function' ? app.canEdit() : true;
    }

    function canDelete(app) {
        const role = app?.currentUser?.rol;
        return Boolean(role && app?.roles?.[role]?.canDelete);
    }

    function filtered() {
        const query = state.search.trim().toLowerCase();
        return global.ClientesService.getAll()
            .filter((client) => {
                const matchesType = state.type === 'todos' || client.tipo === state.type;
                const haystack = [client.id, client.nombre, client.telefono, client.email, client.tipo, client.preferencias, client.alergias]
                    .join(' ')
                    .toLowerCase();
                return matchesType && (!query || haystack.includes(query));
            })
            .sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'));
    }

    function formatCurrency(value) {
        return global.CRMUtils?.currency?.(Number(value || 0)) || `$${Number(value || 0).toLocaleString('es-MX')}`;
    }

    function stats() {
        const clients = global.ClientesService.getAll();
        const totalVisits = clients.reduce((sum, item) => sum + Number(item.visitas || 0), 0);
        const totalSpend = clients.reduce((sum, item) => sum + Number(item.gastoTotal || 0), 0);
        return {
            total: clients.length,
            vip: clients.filter((item) => item.tipo === 'VIP').length,
            visits: totalVisits,
            ticket: totalVisits ? totalSpend / totalVisits : 0
        };
    }

    function renderRows(app) {
        const rows = filtered();
        if (!rows.length) {
            return `<tr><td colspan="8"><div class="clientes-empty"><i class="fas fa-users"></i><h3>No hay clientes</h3><p>Crea el primer cliente o cambia los filtros.</p>${canEdit(app) ? '<button type="button" class="btn btn-primary" data-clientes-action="new"><i class="fas fa-user-plus"></i> Nuevo cliente</button>' : ''}</div></td></tr>`;
        }

        return rows.map((client) => {
            const visits = Number(client.visitas || 0);
            const spend = Number(client.gastoTotal || 0);
            const ticket = visits ? spend / visits : 0;
            return `<tr>
                <td><strong>#${esc(client.id)}</strong></td>
                <td><div class="clientes-name"><strong>${esc(client.nombre)}</strong><small>${esc(client.email || 'Sin correo')}</small></div></td>
                <td>${esc(client.telefono || '—')}</td>
                <td><span class="clientes-tag clientes-tag-${String(client.tipo || 'Nuevo').toLowerCase()}">${esc(client.tipo || 'Nuevo')}</span></td>
                <td class="clientes-number">${visits}</td>
                <td class="clientes-number">${formatCurrency(spend)}</td>
                <td class="clientes-number">${formatCurrency(ticket)}</td>
                <td><div class="clientes-actions">
                    <button type="button" class="btn-icon" data-clientes-action="view" data-id="${esc(client.id)}" title="Ver"><i class="fas fa-eye"></i></button>
                    ${canEdit(app) ? `<button type="button" class="btn-icon" data-clientes-action="edit" data-id="${esc(client.id)}" title="Editar"><i class="fas fa-pen"></i></button>` : ''}
                    ${canDelete(app) ? `<button type="button" class="btn-icon danger-text" data-clientes-action="delete" data-id="${esc(client.id)}" title="Eliminar"><i class="fas fa-trash"></i></button>` : ''}
                </div></td>
            </tr>`;
        }).join('');
    }

    function renderModal() {
        return `<div class="clientes-modal-overlay" id="clientesModal" hidden>
            <div class="clientes-modal" role="dialog" aria-modal="true" aria-labelledby="clientesModalTitle">
                <div class="clientes-modal-header"><div><h3 id="clientesModalTitle">Nuevo cliente</h3><p id="clientesModalSubtitle">Completa los datos principales.</p></div><button type="button" class="clientes-close" data-clientes-action="close" aria-label="Cerrar"><i class="fas fa-times"></i></button></div>
                <form id="clientesForm" novalidate>
                    <div class="clientes-modal-body">
                        <div class="clientes-form-grid">
                            <div class="form-group clientes-full"><label class="form-label" for="clienteNombre">Nombre completo *</label><input class="form-input" id="clienteNombre" name="nombre" required></div>
                            <div class="form-group"><label class="form-label" for="clienteTelefono">Teléfono *</label><input class="form-input" id="clienteTelefono" name="telefono" required></div>
                            <div class="form-group"><label class="form-label" for="clienteEmail">Correo</label><input class="form-input" id="clienteEmail" name="email" type="email"></div>
                            <div class="form-group"><label class="form-label" for="clienteTipo">Tipo</label><select class="form-input" id="clienteTipo" name="tipo"><option>Nuevo</option><option>Regular</option><option>VIP</option></select></div>
                            <div class="form-group"><label class="form-label" for="clienteCumpleanos">Cumpleaños</label><input class="form-input" id="clienteCumpleanos" name="cumpleanos" type="date"></div>
                            <div class="form-group clientes-full"><label class="form-label" for="clientePreferencias">Preferencias</label><textarea class="form-input" id="clientePreferencias" name="preferencias" rows="2"></textarea></div>
                            <div class="form-group clientes-full"><label class="form-label" for="clienteAlergias">Alergias</label><input class="form-input" id="clienteAlergias" name="alergias"></div>
                            <div class="form-group clientes-full"><label class="form-label" for="clienteNotas">Notas</label><textarea class="form-input" id="clienteNotas" name="notas" rows="3"></textarea></div>
                        </div>
                        <div class="form-error" id="clientesFormError" hidden></div>
                    </div>
                    <div class="clientes-modal-footer"><button type="button" class="btn btn-secondary" data-clientes-action="close">Cancelar</button><button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar cliente</button></div>
                </form>
                <div id="clientesDetail" hidden></div>
            </div>
        </div>`;
    }

    function render({ app }) {
        const data = stats();
        return `<section class="clientes-module" id="clientesRoot">
            <style>
                .clientes-module{display:flex;flex-direction:column;gap:18px}.clientes-header{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}.clientes-header h2{margin:0 0 5px}.clientes-header p{margin:0;color:var(--text-secondary)}.clientes-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.clientes-stat{padding:16px;border:1px solid var(--border-color);border-radius:12px;background:var(--bg-card)}.clientes-stat span{display:block;color:var(--text-secondary);font-size:12px;margin-bottom:6px}.clientes-stat strong{font-size:24px}.clientes-panel{border:1px solid var(--border-color);border-radius:12px;background:var(--bg-card);overflow:hidden}.clientes-toolbar{display:flex;gap:10px;padding:15px;border-bottom:1px solid var(--border-color)}.clientes-toolbar input{flex:1}.clientes-table-wrap{overflow:auto}.clientes-table{width:100%;min-width:920px;border-collapse:collapse}.clientes-table th,.clientes-table td{padding:12px 14px;border-bottom:1px solid var(--border-color);text-align:left}.clientes-table th{font-size:11px;text-transform:uppercase;color:var(--text-secondary)}.clientes-name{display:flex;flex-direction:column;gap:2px}.clientes-name small{color:var(--text-secondary)}.clientes-number{text-align:right!important}.clientes-tag{display:inline-flex;padding:5px 9px;border-radius:999px;font-size:12px;font-weight:600}.clientes-tag-vip{background:rgba(255,91,91,.15);color:#ff8b8b}.clientes-tag-regular{background:rgba(62,159,255,.15);color:#78baff}.clientes-tag-nuevo{background:rgba(255,184,77,.15);color:#ffc46e}.clientes-actions{display:flex;gap:6px}.clientes-empty{text-align:center;padding:45px 18px;color:var(--text-secondary)}.clientes-empty h3{color:var(--text-primary)}.clientes-modal-overlay{position:fixed;inset:0;z-index:10060;display:grid;place-items:center;background:rgba(0,0,0,.68);padding:20px}.clientes-modal-overlay[hidden]{display:none}.clientes-modal{width:min(720px,100%);max-height:92vh;overflow:auto;border:1px solid var(--border-color);border-radius:14px;background:var(--bg-card);box-shadow:0 22px 70px rgba(0,0,0,.45)}.clientes-modal-header,.clientes-modal-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 18px;border-bottom:1px solid var(--border-color)}.clientes-modal-footer{justify-content:flex-end;border-top:1px solid var(--border-color);border-bottom:0}.clientes-modal-header h3,.clientes-modal-header p{margin:0}.clientes-modal-header p{color:var(--text-secondary);font-size:13px}.clientes-close{border:0;background:none;color:var(--text-secondary);font-size:18px;cursor:pointer}.clientes-modal-body{padding:18px}.clientes-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.clientes-full{grid-column:1/-1}.clientes-detail{padding:18px}.clientes-detail-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0}.clientes-detail-grid article{padding:12px;border:1px solid var(--border-color);border-radius:10px}.clientes-detail-grid span{display:block;color:var(--text-secondary);font-size:12px}.clientes-detail-notes{white-space:pre-wrap;color:var(--text-secondary)}@media(max-width:760px){.clientes-stats{grid-template-columns:1fr 1fr}.clientes-toolbar,.clientes-header{flex-direction:column}.clientes-form-grid{grid-template-columns:1fr}.clientes-full{grid-column:auto}}
            </style>
            <div class="clientes-header"><div><h2>Clientes</h2><p>Gestiona la base de datos de clientes del restaurante.</p></div>${canEdit(app) ? '<button type="button" class="btn btn-primary" data-clientes-action="new"><i class="fas fa-user-plus"></i> Nuevo cliente</button>' : ''}</div>
            <div class="clientes-stats"><article class="clientes-stat"><span>Total</span><strong id="clientesStatTotal">${data.total}</strong></article><article class="clientes-stat"><span>VIP</span><strong id="clientesStatVip">${data.vip}</strong></article><article class="clientes-stat"><span>Visitas</span><strong id="clientesStatVisits">${data.visits}</strong></article><article class="clientes-stat"><span>Ticket medio</span><strong id="clientesStatTicket">${formatCurrency(data.ticket)}</strong></article></div>
            <div class="clientes-panel"><div class="clientes-toolbar"><input id="clientesSearch" class="form-input" type="search" placeholder="Buscar por nombre, teléfono o correo..." value="${esc(state.search)}"><select id="clientesType" class="form-input"><option value="todos">Todos los tipos</option><option value="Nuevo" ${state.type === 'Nuevo' ? 'selected' : ''}>Nuevo</option><option value="Regular" ${state.type === 'Regular' ? 'selected' : ''}>Regular</option><option value="VIP" ${state.type === 'VIP' ? 'selected' : ''}>VIP</option></select></div><div class="clientes-table-wrap"><table class="clientes-table"><thead><tr><th>ID</th><th>Cliente</th><th>Teléfono</th><th>Tipo</th><th>Visitas</th><th>Gasto total</th><th>Ticket medio</th><th>Acciones</th></tr></thead><tbody id="clientesTableBody">${renderRows(app)}</tbody></table></div></div>
            ${renderModal()}
        </section>`;
    }

    function refresh(app) {
        const container = root();
        if (!container) return;
        const body = container.querySelector('#clientesTableBody');
        if (body) body.innerHTML = renderRows(app);
        const data = stats();
        container.querySelector('#clientesStatTotal').textContent = data.total;
        container.querySelector('#clientesStatVip').textContent = data.vip;
        container.querySelector('#clientesStatVisits').textContent = data.visits;
        container.querySelector('#clientesStatTicket').textContent = formatCurrency(data.ticket);
    }

    function formError(message) {
        const box = root()?.querySelector('#clientesFormError');
        if (!box) return;
        box.textContent = message;
        box.hidden = false;
    }

    function openEditor(id = null) {
        const container = root();
        const modal = container?.querySelector('#clientesModal');
        const form = container?.querySelector('#clientesForm');
        const detail = container?.querySelector('#clientesDetail');
        if (!modal || !form || !detail) return;
        state.editId = id ? Number(id) : null;
        form.reset();
        form.hidden = false;
        detail.hidden = true;
        container.querySelector('#clientesFormError').hidden = true;
        const client = state.editId ? global.ClientesService.getById(state.editId) : null;
        container.querySelector('#clientesModalTitle').textContent = client ? 'Editar cliente' : 'Nuevo cliente';
        container.querySelector('#clientesModalSubtitle').textContent = client ? 'Actualiza la ficha del cliente.' : 'Completa los datos principales.';
        form.elements.nombre.value = client?.nombre || '';
        form.elements.telefono.value = client?.telefono || '';
        form.elements.email.value = client?.email || '';
        form.elements.tipo.value = client?.tipo || 'Nuevo';
        form.elements.cumpleanos.value = client?.cumpleanos || '';
        form.elements.preferencias.value = client?.preferencias || '';
        form.elements.alergias.value = client?.alergias || '';
        form.elements.notas.value = client?.notas || '';
        modal.hidden = false;
        requestAnimationFrame(() => form.elements.nombre.focus());
    }

    function openDetail(id) {
        const container = root();
        const modal = container?.querySelector('#clientesModal');
        const form = container?.querySelector('#clientesForm');
        const detail = container?.querySelector('#clientesDetail');
        const client = global.ClientesService.getById(id);
        if (!modal || !form || !detail || !client) return;
        form.hidden = true;
        detail.hidden = false;
        container.querySelector('#clientesModalTitle').textContent = client.nombre;
        container.querySelector('#clientesModalSubtitle').textContent = `${client.tipo || 'Nuevo'} · ${client.telefono || 'Sin teléfono'}`;
        const visits = Number(client.visitas || 0);
        const spend = Number(client.gastoTotal || 0);
        detail.innerHTML = `<div class="clientes-detail"><div class="clientes-detail-grid"><article><span>Visitas</span><strong>${visits}</strong></article><article><span>Gasto total</span><strong>${formatCurrency(spend)}</strong></article><article><span>Ticket medio</span><strong>${formatCurrency(visits ? spend / visits : 0)}</strong></article></div><p><strong>Correo:</strong> ${esc(client.email || '—')}</p><p><strong>Preferencias:</strong> ${esc(client.preferencias || '—')}</p><p><strong>Alergias:</strong> ${esc(client.alergias || 'Ninguna')}</p><p class="clientes-detail-notes"><strong>Notas:</strong> ${esc(client.notas || '—')}</p><div class="clientes-modal-footer"><button type="button" class="btn btn-secondary" data-clientes-action="close">Cerrar</button></div></div>`;
        modal.hidden = false;
    }

    function closeModal() {
        const modal = root()?.querySelector('#clientesModal');
        if (modal) modal.hidden = true;
        state.editId = null;
    }

    function submit(event, app) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;
        const input = Object.fromEntries(new FormData(form).entries());
        const result = state.editId ? global.ClientesService.update(state.editId, input) : global.ClientesService.create(input);
        if (!result.ok) {
            formError(result.message || 'No se pudo guardar el cliente.');
            app?.showToast?.(result.message || 'No se pudo guardar el cliente.', 'error');
            return;
        }
        closeModal();
        refresh(app);
        app?.showToast?.('Cliente guardado correctamente', 'success');
        global.CRMAudit?.log?.('clientes.cliente_guardado', { id: result.cliente?.id });
    }

    function bind(app) {
        const container = root();
        if (!container || container.dataset.clientesBound === 'true') return;
        container.dataset.clientesBound = 'true';

        container.addEventListener('click', (event) => {
            const button = event.target.closest('[data-clientes-action]');
            if (!button || !container.contains(button)) return;
            const action = button.dataset.clientesAction;
            const id = button.dataset.id;
            if (action === 'new') return openEditor();
            if (action === 'edit') return openEditor(id);
            if (action === 'view') return openDetail(Number(id));
            if (action === 'close') return closeModal();
            if (action === 'delete') {
                if (!confirm('¿Eliminar este cliente? Esta acción no se puede deshacer.')) return;
                const result = global.ClientesService.remove(id);
                if (!result.ok) return app?.showToast?.(result.message, 'error');
                refresh(app);
                app?.showToast?.('Cliente eliminado correctamente', 'success');
            }
        });

        container.addEventListener('input', (event) => {
            if (event.target.id === 'clientesSearch') {
                state.search = event.target.value;
                refresh(app);
            }
        });

        container.addEventListener('change', (event) => {
            if (event.target.id === 'clientesType') {
                state.type = event.target.value;
                refresh(app);
            }
        });

        container.querySelector('#clientesForm')?.addEventListener('submit', (event) => submit(event, app));
        container.querySelector('#clientesModal')?.addEventListener('click', (event) => {
            if (event.target.id === 'clientesModal') closeModal();
        });
    }

    global.CRMModules.register('clientes', {
        title: 'Clientes',
        render,
        afterRender({ app }) { bind(app); }
    });
})(window);
