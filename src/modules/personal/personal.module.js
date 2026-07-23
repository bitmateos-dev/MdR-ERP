(function (global) {
    'use strict';

    const state = {
        editId: null,
        search: '',
        status: 'todos'
    };

    const esc = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
    }[char]));

    function getRoot() {
        return document.getElementById('personalRoot');
    }

    function getFilteredEmployees() {
        const query = state.search.trim().toLowerCase();
        return global.PersonalService.getAll().filter((employee) => {
            const matchesQuery = !query || [
                employee.codigo,
                employee.nombre,
                employee.apellidos,
                employee.puesto,
                employee.email,
                employee.telefono
            ].join(' ').toLowerCase().includes(query);

            const matchesStatus = state.status === 'todos'
                || (state.status === 'activo' ? employee.activo : !employee.activo);

            return matchesQuery && matchesStatus;
        });
    }

    function renderRows() {
        const rows = getFilteredEmployees();
        if (!rows.length) {
            return `
                <tr>
                    <td colspan="8">
                        <div class="personal-empty">
                            <i class="fas fa-users"></i>
                            <h3>No hay empleados</h3>
                            <p>Crea la primera ficha del equipo o modifica los filtros.</p>
                            <button type="button" class="btn btn-primary" data-personal-action="new">
                                <i class="fas fa-user-plus"></i> Nuevo empleado
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }

        return rows.map((employee) => `
            <tr>
                <td><strong>${esc(employee.codigo)}</strong></td>
                <td>${esc(employee.nombre)} ${esc(employee.apellidos)}</td>
                <td>${esc(employee.puesto)}</td>
                <td>${employee.sucursal === 'plazaviva' ? 'Cholula' : 'Puebla'}</td>
                <td>${esc(employee.telefono || employee.email || '—')}</td>
                <td>${esc(employee.fechaIngreso || '—')}</td>
                <td>
                    <span class="personal-status ${employee.activo ? 'active' : 'inactive'}">
                        ${employee.activo ? 'Activo' : 'Inactivo'}
                    </span>
                </td>
                <td>
                    <div class="personal-actions">
                        <button type="button" class="btn-icon" data-personal-action="edit" data-id="${esc(employee.id)}" title="Editar">
                            <i class="fas fa-pen"></i>
                        </button>
                        <button type="button" class="btn-icon" data-personal-action="toggle" data-id="${esc(employee.id)}" title="${employee.activo ? 'Desactivar' : 'Reactivar'}">
                            <i class="fas fa-power-off"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderStats() {
        const employees = global.PersonalService.getAll();
        return {
            total: employees.length,
            active: employees.filter((employee) => employee.activo).length,
            positions: new Set(employees.map((employee) => employee.puesto)).size
        };
    }

    function renderModal() {
        return `
            <div class="personal-modal-overlay" id="personalModal" hidden>
                <div class="personal-modal" role="dialog" aria-modal="true" aria-labelledby="personalModalTitle">
                    <div class="personal-modal-header">
                        <div>
                            <h3 id="personalModalTitle">Nuevo empleado</h3>
                            <p>Completa los datos del integrante del equipo.</p>
                        </div>
                        <button type="button" class="personal-close" data-personal-action="close" aria-label="Cerrar">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>

                    <form id="personalForm" novalidate>
                        <div class="personal-modal-body">
                            <div class="personal-form-grid">
                                <div class="form-group">
                                    <label class="form-label" for="personalNombre">Nombre *</label>
                                    <input class="form-input" id="personalNombre" name="nombre" required autocomplete="given-name">
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="personalApellidos">Apellidos *</label>
                                    <input class="form-input" id="personalApellidos" name="apellidos" required autocomplete="family-name">
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="personalPuesto">Puesto</label>
                                    <select class="form-input" id="personalPuesto" name="puesto">
                                        ${global.PersonalService.getPuestos().map((position) => `<option value="${esc(position)}">${esc(position)}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="personalSucursal">Sucursal</label>
                                    <select class="form-input" id="personalSucursal" name="sucursal">
                                        <option value="plazaviva">Cholula</option>
                                        <option value="puebla">Puebla</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="personalTelefono">Teléfono</label>
                                    <input class="form-input" id="personalTelefono" name="telefono" autocomplete="tel">
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="personalEmail">Correo</label>
                                    <input class="form-input" id="personalEmail" name="email" type="email" autocomplete="email">
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="personalFechaIngreso">Fecha de ingreso</label>
                                    <input class="form-input" id="personalFechaIngreso" name="fechaIngreso" type="date">
                                </div>
                                <div class="form-group personal-form-full">
                                    <label class="form-label" for="personalNotas">Notas</label>
                                    <textarea class="form-input" id="personalNotas" name="notas" rows="3"></textarea>
                                </div>
                            </div>
                            <div class="form-error" id="personalFormError" hidden></div>
                        </div>
                        <div class="personal-modal-footer">
                            <button type="button" class="btn btn-secondary" data-personal-action="close">Cancelar</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Guardar empleado
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    function render() {
        const stats = renderStats();
        return `
            <section class="personal-module" id="personalRoot">
                <style>
                    .personal-module{display:flex;flex-direction:column;gap:18px}.personal-header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.personal-header h2{margin:0 0 5px}.personal-header p{margin:0;color:var(--text-secondary)}.personal-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.personal-stat{padding:16px;border:1px solid var(--border-color);border-radius:12px;background:var(--bg-card)}.personal-stat span{display:block;color:var(--text-secondary);font-size:12px;margin-bottom:6px}.personal-stat strong{font-size:24px}.personal-panel{border:1px solid var(--border-color);border-radius:12px;background:var(--bg-card);overflow:hidden}.personal-toolbar{display:flex;gap:10px;padding:15px;border-bottom:1px solid var(--border-color)}.personal-toolbar .form-input:first-child{flex:1}.personal-table-wrap{overflow:auto}.personal-table{width:100%;min-width:1000px;border-collapse:collapse}.personal-table th,.personal-table td{padding:12px 14px;border-bottom:1px solid var(--border-color);text-align:left;vertical-align:middle}.personal-table th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--text-secondary)}.personal-status{display:inline-flex;padding:5px 9px;border-radius:999px;font-size:12px;font-weight:600}.personal-status.active{color:#67d99b;background:rgba(46,190,120,.14)}.personal-status.inactive{color:#ffc46e;background:rgba(255,171,64,.14)}.personal-actions{display:flex;gap:6px}.personal-empty{text-align:center;padding:48px 18px;color:var(--text-secondary)}.personal-empty i{font-size:34px;margin-bottom:10px}.personal-empty h3{color:var(--text-primary)}.personal-modal-overlay{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:20px;background:rgba(4,5,13,.82);backdrop-filter:blur(4px)}.personal-modal-overlay[hidden]{display:none}.personal-modal{width:min(760px,100%);max-height:calc(100vh - 40px);overflow:auto;border:1px solid var(--border-color);border-radius:14px;background:var(--bg-card);box-shadow:0 24px 80px rgba(0,0,0,.5)}.personal-modal-header,.personal-modal-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 20px}.personal-modal-header{border-bottom:1px solid var(--border-color)}.personal-modal-header h3{margin:0 0 4px}.personal-modal-header p{margin:0;color:var(--text-secondary)}.personal-modal-body{padding:20px}.personal-modal-footer{justify-content:flex-end;border-top:1px solid var(--border-color)}.personal-close{display:grid;place-items:center;width:36px;height:36px;border:1px solid var(--border-color);border-radius:9px;background:transparent;color:inherit;cursor:pointer}.personal-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.personal-form-full{grid-column:1/-1}@media(max-width:700px){.personal-header,.personal-toolbar{flex-direction:column;align-items:stretch}.personal-stats,.personal-form-grid{grid-template-columns:1fr}.personal-form-full{grid-column:auto}}
                </style>

                <div class="personal-header">
                    <div>
                        <h2>Maestro de Empleados</h2>
                        <p>Gestiona el equipo, los puestos y su situación laboral.</p>
                    </div>
                    <button type="button" class="btn btn-primary" data-personal-action="new">
                        <i class="fas fa-user-plus"></i> Nuevo empleado
                    </button>
                </div>

                <div class="personal-stats">
                    <article class="personal-stat"><span>Total</span><strong id="personalStatTotal">${stats.total}</strong></article>
                    <article class="personal-stat"><span>Activos</span><strong id="personalStatActive">${stats.active}</strong></article>
                    <article class="personal-stat"><span>Puestos</span><strong id="personalStatPositions">${stats.positions}</strong></article>
                </div>

                <div class="personal-panel">
                    <div class="personal-toolbar">
                        <input id="personalSearch" class="form-input" type="search" placeholder="Buscar empleado..." value="${esc(state.search)}">
                        <select id="personalStatus" class="form-input">
                            <option value="todos" ${state.status === 'todos' ? 'selected' : ''}>Todos</option>
                            <option value="activo" ${state.status === 'activo' ? 'selected' : ''}>Activos</option>
                            <option value="inactivo" ${state.status === 'inactivo' ? 'selected' : ''}>Inactivos</option>
                        </select>
                    </div>
                    <div class="personal-table-wrap">
                        <table class="personal-table">
                            <thead>
                                <tr><th>Código</th><th>Empleado</th><th>Puesto</th><th>Sucursal</th><th>Contacto</th><th>Ingreso</th><th>Estado</th><th>Acciones</th></tr>
                            </thead>
                            <tbody id="personalTableBody">${renderRows()}</tbody>
                        </table>
                    </div>
                </div>

                ${renderModal()}
            </section>
        `;
    }

    function refreshTableAndStats() {
        const root = getRoot();
        if (!root) return;
        const tableBody = root.querySelector('#personalTableBody');
        if (tableBody) tableBody.innerHTML = renderRows();

        const stats = renderStats();
        const total = root.querySelector('#personalStatTotal');
        const active = root.querySelector('#personalStatActive');
        const positions = root.querySelector('#personalStatPositions');
        if (total) total.textContent = stats.total;
        if (active) active.textContent = stats.active;
        if (positions) positions.textContent = stats.positions;
    }

    function openModal(employeeId = null) {
        const root = getRoot();
        const modal = root?.querySelector('#personalModal');
        const form = root?.querySelector('#personalForm');
        const errorBox = root?.querySelector('#personalFormError');
        if (!modal || !form) return;

        state.editId = employeeId;
        form.reset();
        if (errorBox) {
            errorBox.hidden = true;
            errorBox.textContent = '';
        }

        const employee = employeeId ? global.PersonalService.getById(employeeId) : null;
        root.querySelector('#personalModalTitle').textContent = employee ? 'Editar empleado' : 'Nuevo empleado';
        form.elements.nombre.value = employee?.nombre || '';
        form.elements.apellidos.value = employee?.apellidos || '';
        form.elements.puesto.value = employee?.puesto || 'Mesero';
        form.elements.sucursal.value = employee?.sucursal || 'plazaviva';
        form.elements.telefono.value = employee?.telefono || '';
        form.elements.email.value = employee?.email || '';
        form.elements.fechaIngreso.value = employee?.fechaIngreso || new Date().toISOString().slice(0, 10);
        form.elements.notas.value = employee?.notas || '';

        modal.hidden = false;
        requestAnimationFrame(() => form.elements.nombre.focus());
    }

    function closeModal() {
        const modal = getRoot()?.querySelector('#personalModal');
        if (modal) modal.hidden = true;
        state.editId = null;
    }

    function showFormError(message) {
        const errorBox = getRoot()?.querySelector('#personalFormError');
        if (!errorBox) return;
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function handleSubmit(event, app) {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;

        const input = Object.fromEntries(new FormData(form).entries());
        const result = state.editId
            ? global.PersonalService.update(state.editId, input)
            : global.PersonalService.create(input);

        if (!result.ok) {
            showFormError(result.message || 'No se pudo guardar el empleado.');
            app?.showToast?.(result.message || 'No se pudo guardar el empleado.', 'error');
            return;
        }

        closeModal();
        refreshTableAndStats();
        app?.showToast?.('Empleado guardado correctamente', 'success');
        global.CRMAudit?.log?.('personal.employee_saved', { id: result.empleado?.id, puesto: result.empleado?.puesto });
    }

    function bind(app) {
        const root = getRoot();
        if (!root || root.dataset.personalBound === 'true') return;
        root.dataset.personalBound = 'true';

        root.addEventListener('click', (event) => {
            const button = event.target.closest('[data-personal-action]');
            if (!button || !root.contains(button)) return;

            const action = button.dataset.personalAction;
            const id = button.dataset.id || null;

            if (action === 'new') {
                openModal();
                return;
            }
            if (action === 'edit') {
                openModal(id);
                return;
            }
            if (action === 'close') {
                closeModal();
                return;
            }
            if (action === 'toggle') {
                const result = global.PersonalService.toggle(id);
                if (!result.ok) {
                    app?.showToast?.(result.message || 'No se pudo cambiar el estado.', 'error');
                    return;
                }
                refreshTableAndStats();
                app?.showToast?.('Estado del empleado actualizado', 'success');
                return;
            }
        });

        root.addEventListener('input', (event) => {
            if (event.target.id !== 'personalSearch') return;
            state.search = event.target.value;
            refreshTableAndStats();
        });

        root.addEventListener('change', (event) => {
            if (event.target.id !== 'personalStatus') return;
            state.status = event.target.value;
            refreshTableAndStats();
        });

        root.querySelector('#personalForm')?.addEventListener('submit', (event) => handleSubmit(event, app));
        root.querySelector('#personalModal')?.addEventListener('click', (event) => {
            if (event.target.id === 'personalModal') closeModal();
        });
    }

    global.CRMModules.register('personal', {
        title: 'Maestro de Empleados',
        description: 'Equipo, puestos y situación laboral',
        render,
        afterRender({ app }) {
            bind(app);
        }
    });
})(window);
