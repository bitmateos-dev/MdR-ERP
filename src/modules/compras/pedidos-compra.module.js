(function (global) {
    'use strict';

    const state = {
        search: '',
        status: 'todos',
        editingId: null,
        lines: []
    };

    const esc = value => String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');

    const money = value => Number(value || 0).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN'
    });

    const today = () => new Date().toISOString().slice(0, 10);

    function providers() {
        return (global.ProveedorService?.getAll?.() || [])
            .filter(provider => provider.estado !== 'inactivo');
    }

    function products() {
        return (global.ProductosService?.getAll?.() || [])
            .filter(product => product.activo !== false);
    }

    function orders() {
        return global.PedidoService?.search?.({
            text: state.search,
            estado: state.status
        }) || [];
    }

    function lineTotals(line) {
        const quantity = Number(line.cantidad || 0);
        const price = Number(line.precioUnitario || 0);
        const discount = Math.max(0, Math.min(100, Number(line.descuento || 0)));
        const base = quantity * price * (1 - discount / 100);
        const tax = base * (Number(line.iva || 0) / 100);
        return { base, tax, total: base + tax };
    }

    function orderTotals(lines) {
        return lines.reduce((totals, line) => {
            const current = lineTotals(line);
            totals.base += current.base;
            totals.iva += current.tax;
            totals.total += current.total;
            return totals;
        }, { base: 0, iva: 0, total: 0 });
    }

    function statusLabel(status) {
        return ({
            borrador: 'Borrador',
            enviado: 'Enviado',
            recibido_parcial: 'Recepción parcial',
            recibido: 'Recibido',
            cerrado: 'Cerrado',
            cancelado: 'Cancelado'
        })[status] || status;
    }

    function canEditOrder(order) {
        return !order || ['borrador', 'enviado'].includes(order.estado);
    }

    function renderRows() {
        const list = orders();

        if (!list.length) {
            return `
                <tr>
                    <td colspan="8">
                        <div class="pc-empty">
                            <i class="fas fa-file-circle-plus"></i>
                            <h3>No hay pedidos de compra</h3>
                            <p>Crea el primer pedido usando productos del catálogo maestro.</p>
                            <button type="button" class="btn btn-primary" data-action="new-order">
                                <i class="fas fa-plus"></i> Nuevo pedido
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }

        return list.map(order => {
            const editable = canEditOrder(order);
            const receivable = ['enviado', 'recibido_parcial'].includes(order.estado);
            const deletable = ['borrador', 'cancelado'].includes(order.estado);

            return `
                <tr>
                    <td><strong>${esc(order.codigo)}</strong></td>
                    <td>${esc(order.proveedorNombre || '—')}</td>
                    <td>${esc(order.fechaPedido || '—')}</td>
                    <td>${esc(order.fechaEntregaPrevista || '—')}</td>
                    <td>${order.lineas?.length || 0}</td>
                    <td><span class="pc-status pc-${esc(order.estado)}">${esc(statusLabel(order.estado))}</span></td>
                    <td><strong>${money(order.total)}</strong></td>
                    <td class="pc-actions">
                        ${receivable ? `
                            <button type="button" class="pc-icon" data-action="receive-order" data-id="${esc(order.id)}" title="Recibir mercancía">
                                <i class="fas fa-dolly"></i>
                            </button>
                        ` : ''}
                        <button type="button" class="pc-icon" data-action="edit-order" data-id="${esc(order.id)}" title="${editable ? 'Editar' : 'Consultar'}">
                            <i class="fas ${editable ? 'fa-pen' : 'fa-eye'}"></i>
                        </button>
                        ${deletable ? `
                            <button type="button" class="pc-icon pc-danger" data-action="delete-order" data-id="${esc(order.id)}" title="Eliminar">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `;
        }).join('');
    }

    function renderLine(line, index, readonly = false) {
        const productOptions = products().map(product => `
            <option value="${esc(product.id)}" ${product.id === line.productoId ? 'selected' : ''}>
                ${esc(product.codigo)} · ${esc(product.nombre)}
            </option>
        `).join('');
        const totals = lineTotals(line);
        const disabled = readonly ? 'disabled' : '';

        return `
            <tr data-line-index="${index}">
                <td>
                    <select class="form-input pc-product" data-field="productoId" ${disabled}>
                        <option value="">Seleccionar producto...</option>
                        ${productOptions}
                    </select>
                </td>
                <td><span class="pc-unit">${esc(line.unidad || '—')}</span></td>
                <td><input class="form-input pc-number" type="number" min="0.001" step="0.001" value="${Number(line.cantidad || 1)}" data-field="cantidad" ${disabled}></td>
                <td><input class="form-input pc-number" type="number" min="0" step="0.01" value="${Number(line.precioUnitario || 0)}" data-field="precioUnitario" ${disabled}></td>
                <td><input class="form-input pc-number" type="number" min="0" max="100" step="0.01" value="${Number(line.descuento || 0)}" data-field="descuento" ${disabled}></td>
                <td><span class="pc-tax">${Number(line.iva || 0)}%</span></td>
                <td><strong class="pc-line-total">${money(totals.total)}</strong></td>
                <td>
                    ${readonly ? '' : `
                        <button type="button" class="pc-icon pc-danger" data-action="remove-line" data-index="${index}" title="Eliminar línea">
                            <i class="fas fa-trash"></i>
                        </button>
                    `}
                </td>
            </tr>
        `;
    }

    function renderModal() {
        const order = state.editingId ? global.PedidoService?.getById?.(state.editingId) : null;
        const readonly = !canEditOrder(order);
        const providerOptions = providers().map(provider => `
            <option value="${esc(provider.id)}" ${provider.id === order?.proveedorId ? 'selected' : ''}>
                ${esc(provider.codigo)} · ${esc(provider.nombreComercial)}
            </option>
        `).join('');
        const totals = orderTotals(state.lines);

        return `
            <div class="pc-overlay" id="pcOrderModal">
                <div class="pc-modal" role="dialog" aria-modal="true" aria-labelledby="pcModalTitle">
                    <div class="pc-modal-header">
                        <div>
                            <h3 id="pcModalTitle">${order ? (readonly ? 'Consultar pedido' : 'Editar pedido') : 'Nuevo pedido de compra'}</h3>
                            <p>Selecciona proveedor y productos del catálogo maestro.</p>
                        </div>
                        <button type="button" class="pc-icon" data-action="close-modal" aria-label="Cerrar">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="pcOrderForm">
                        <div class="pc-modal-body">
                            <div class="pc-grid">
                                <label class="form-group">
                                    <span class="form-label">Proveedor *</span>
                                    <select class="form-input" id="pcProvider" required ${readonly ? 'disabled' : ''}>
                                        <option value="">Seleccionar...</option>
                                        ${providerOptions}
                                    </select>
                                </label>
                                <label class="form-group">
                                    <span class="form-label">Fecha *</span>
                                    <input class="form-input" id="pcDate" type="date" value="${esc(order?.fechaPedido || today())}" required ${readonly ? 'disabled' : ''}>
                                </label>
                                <label class="form-group">
                                    <span class="form-label">Entrega prevista</span>
                                    <input class="form-input" id="pcDelivery" type="date" value="${esc(order?.fechaEntregaPrevista || '')}" ${readonly ? 'disabled' : ''}>
                                </label>
                                <label class="form-group">
                                    <span class="form-label">Estado</span>
                                    <select class="form-input" id="pcStatus" ${readonly ? 'disabled' : ''}>
                                        ${['borrador', 'enviado', 'cancelado'].map(status => `
                                            <option value="${status}" ${status === (order?.estado || 'borrador') ? 'selected' : ''}>${statusLabel(status)}</option>
                                        `).join('')}
                                    </select>
                                </label>
                                <label class="form-group pc-full">
                                    <span class="form-label">Observaciones</span>
                                    <textarea class="form-input" id="pcNotes" rows="3" ${readonly ? 'disabled' : ''}>${esc(order?.observaciones || '')}</textarea>
                                </label>
                            </div>
                            <div class="pc-lines-header">
                                <h4>Líneas del pedido</h4>
                                ${readonly ? '' : `
                                    <button type="button" class="btn btn-secondary" data-action="add-line">
                                        <i class="fas fa-plus"></i> Añadir producto
                                    </button>
                                `}
                            </div>
                            <div class="pc-table-wrap">
                                <table class="pc-lines">
                                    <thead>
                                        <tr><th>Producto</th><th>Unidad</th><th>Cantidad</th><th>Precio</th><th>Dto.</th><th>IVA</th><th>Total</th><th></th></tr>
                                    </thead>
                                    <tbody id="pcLinesBody">${state.lines.map((line, index) => renderLine(line, index, readonly)).join('')}</tbody>
                                </table>
                            </div>
                            <div class="pc-summary">
                                <span>Base <strong id="pcBase">${money(totals.base)}</strong></span>
                                <span>IVA <strong id="pcTax">${money(totals.iva)}</strong></span>
                                <span>Total <strong id="pcTotal">${money(totals.total)}</strong></span>
                            </div>
                        </div>
                        <div class="pc-modal-footer">
                            <button type="button" class="btn btn-secondary" data-action="close-modal">${readonly ? 'Cerrar' : 'Cancelar'}</button>
                            ${readonly ? '' : `
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-save"></i> Guardar pedido
                                </button>
                            `}
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    function newLine() {
        return {
            id: global.crypto?.randomUUID?.() || `line-${Date.now()}-${Math.random()}`,
            productoId: '',
            productoNombre: '',
            unidad: 'unidad',
            cantidad: 1,
            precioUnitario: 0,
            descuento: 0,
            iva: 16,
            cantidadRecibida: 0
        };
    }

    function closeModal() {
        document.getElementById('pcOrderModal')?.remove();
        state.editingId = null;
        state.lines = [];
    }

    function openModal(order = null) {
        closeModal();
        state.editingId = order?.id || null;
        state.lines = (order?.lineas || [newLine()]).map(line => ({ ...line }));
        document.body.insertAdjacentHTML('beforeend', renderModal());
        bindModal();
        setTimeout(() => document.querySelector('#pcOrderModal select, #pcOrderModal input')?.focus(), 0);
    }

    function refreshLines() {
        const body = document.getElementById('pcLinesBody');
        if (!body) return;
        body.innerHTML = state.lines.map((line, index) => renderLine(line, index)).join('');
        updateSummary();
    }

    function updateSummary() {
        const totals = orderTotals(state.lines);
        const base = document.getElementById('pcBase');
        const tax = document.getElementById('pcTax');
        const total = document.getElementById('pcTotal');
        if (base) base.textContent = money(totals.base);
        if (tax) tax.textContent = money(totals.iva);
        if (total) total.textContent = money(totals.total);
    }

    function updateLineFromControl(control) {
        const row = control.closest('[data-line-index]');
        if (!row) return;
        const index = Number(row.dataset.lineIndex);
        const line = state.lines[index];
        if (!line) return;

        const field = control.dataset.field;
        if (!field) return;

        if (field === 'productoId') {
            const product = global.ProductosService?.getById?.(control.value);
            line.productoId = control.value;
            line.productoNombre = product?.nombre || '';
            line.unidad = product?.unidadConsumo || product?.unidadCompra || 'unidad';
            line.precioUnitario = Number(product?.precioCompra || 0);
            line.iva = Number(product?.iva ?? 16);
            const unit = row.querySelector('.pc-unit');
            const price = row.querySelector('[data-field="precioUnitario"]');
            const tax = row.querySelector('.pc-tax');
            if (unit) unit.textContent = line.unidad;
            if (price) price.value = line.precioUnitario;
            if (tax) tax.textContent = `${line.iva}%`;
        } else {
            line[field] = Number(control.value || 0);
        }

        const lineTotal = row.querySelector('.pc-line-total');
        if (lineTotal) lineTotal.textContent = money(lineTotals(line).total);
        updateSummary();
    }

    function saveOrder(event) {
        event.preventDefault();
        const modal = document.getElementById('pcOrderModal');
        if (!modal) return;

        const providerId = modal.querySelector('#pcProvider')?.value || '';
        const provider = global.ProveedorService?.getById?.(providerId)
            || providers().find(item => item.id === providerId);
        const validLines = state.lines.filter(line => line.productoId && Number(line.cantidad) > 0);

        const data = {
            proveedorId,
            proveedorNombre: provider?.nombreComercial || '',
            fechaPedido: modal.querySelector('#pcDate')?.value || today(),
            fechaEntregaPrevista: modal.querySelector('#pcDelivery')?.value || '',
            estado: modal.querySelector('#pcStatus')?.value || 'borrador',
            observaciones: modal.querySelector('#pcNotes')?.value.trim() || '',
            lineas: validLines
        };

        const result = state.editingId
            ? global.PedidoService?.update?.(state.editingId, data)
            : global.PedidoService?.create?.(data);

        if (!result?.ok) {
            global.crm?.showToast?.(result?.message || 'No se pudo guardar el pedido.', 'error');
            return;
        }

        global.CRMEventBus?.emit?.('purchase:order-saved', result.pedido);
        global.crm?.showToast?.('Pedido guardado correctamente.', 'success');
        closeModal();
        global.crm?.navigateTo?.('pedidos-compra');
    }

    function bindModal() {
        const modal = document.getElementById('pcOrderModal');
        if (!modal) return;

        modal.addEventListener('click', event => {
            if (event.target === modal) closeModal();
            const button = event.target.closest('[data-action]');
            if (!button) return;

            const action = button.dataset.action;
            if (action === 'close-modal') closeModal();
            if (action === 'add-line') {
                state.lines.push(newLine());
                refreshLines();
            }
            if (action === 'remove-line') {
                state.lines.splice(Number(button.dataset.index), 1);
                if (!state.lines.length) state.lines.push(newLine());
                refreshLines();
            }
        });

        modal.addEventListener('input', event => {
            if (event.target.matches('[data-field]')) updateLineFromControl(event.target);
        });

        modal.addEventListener('change', event => {
            if (event.target.matches('[data-field]')) updateLineFromControl(event.target);
        });

        modal.querySelector('#pcOrderForm')?.addEventListener('submit', saveOrder);
        document.addEventListener('keydown', function onEscape(event) {
            if (event.key === 'Escape' && document.getElementById('pcOrderModal')) {
                closeModal();
                document.removeEventListener('keydown', onEscape);
            }
        });
    }

    function bindPage(app) {
        const page = document.querySelector('.pc-page');
        if (!page || page.dataset.bound === 'true') return;
        page.dataset.bound = 'true';

        page.addEventListener('click', event => {
            const button = event.target.closest('[data-action]');
            if (!button || !page.contains(button)) return;
            const id = button.dataset.id;
            const action = button.dataset.action;

            if (action === 'new-order') openModal();
            if (action === 'edit-order') openModal(global.PedidoService?.getById?.(id));
            if (action === 'receive-order') {
                global.sessionStorage?.setItem('mdr_selected_purchase_order', id);
                app?.navigateTo?.('recepciones');
            }
            if (action === 'delete-order') {
                const order = global.PedidoService?.getById?.(id);
                if (!order || !global.confirm(`¿Eliminar el pedido ${order.codigo}?`)) return;
                const result = global.PedidoService?.delete?.(id);
                app?.showToast?.(result?.ok ? 'Pedido eliminado.' : result?.message, result?.ok ? 'success' : 'error');
                if (result?.ok) app?.navigateTo?.('pedidos-compra');
            }
        });

        page.querySelector('#pcSearch')?.addEventListener('input', event => {
            state.search = event.target.value;
            const body = page.querySelector('.pc-table tbody');
            if (body) body.innerHTML = renderRows();
        });

        page.querySelector('#pcStatusFilter')?.addEventListener('change', event => {
            state.status = event.target.value;
            const body = page.querySelector('.pc-table tbody');
            if (body) body.innerHTML = renderRows();
        });
    }

    function renderStyles() {
        return `<style>
            .pc-page{display:flex;flex-direction:column;gap:18px}.pc-header,.pc-toolbar,.pc-lines-header,.pc-modal-header,.pc-modal-footer,.pc-summary{display:flex;align-items:center;justify-content:space-between;gap:14px}.pc-header h2,.pc-toolbar h3,.pc-lines-header h4{margin:0}.pc-header p,.pc-toolbar p,.pc-modal-header p{margin:4px 0 0;opacity:.65}.pc-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.pc-stat,.pc-panel{border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.025);border-radius:12px}.pc-stat{padding:16px}.pc-stat span{display:block;font-size:12px;opacity:.65}.pc-stat strong{font-size:24px}.pc-toolbar{padding:15px;border-bottom:1px solid rgba(255,255,255,.08)}.pc-filters{display:flex;gap:10px}.pc-table-wrap{overflow:auto}.pc-table,.pc-lines{width:100%;border-collapse:collapse;min-width:900px}.pc-table th,.pc-table td,.pc-lines th,.pc-lines td{padding:12px;border-bottom:1px solid rgba(255,255,255,.06);text-align:left}.pc-status{padding:5px 9px;border-radius:999px;font-size:12px}.pc-borrador{background:rgba(150,150,170,.15)}.pc-enviado{background:rgba(50,140,255,.15);color:#7db8ff}.pc-recibido_parcial{background:rgba(255,180,50,.15);color:#ffc366}.pc-recibido,.pc-cerrado{background:rgba(50,190,120,.15);color:#66d99a}.pc-cancelado{background:rgba(255,70,100,.15);color:#ff7187}.pc-icon{width:34px;height:34px;border:1px solid rgba(255,255,255,.1);border-radius:8px;background:rgba(255,255,255,.04);color:inherit;cursor:pointer}.pc-danger{color:#ff7187}.pc-actions{white-space:nowrap}.pc-empty{text-align:center;padding:50px}.pc-empty i{font-size:34px;opacity:.45}.pc-overlay{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:rgba(5,6,15,.8)}.pc-modal{width:min(1100px,100%);max-height:calc(100vh - 40px);overflow:auto;background:#171827;border:1px solid rgba(255,255,255,.1);border-radius:14px}.pc-modal-header,.pc-modal-footer{padding:18px 20px}.pc-modal-header{border-bottom:1px solid rgba(255,255,255,.08)}.pc-modal-footer{border-top:1px solid rgba(255,255,255,.08);justify-content:flex-end}.pc-modal-body{padding:20px}.pc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.pc-full{grid-column:1/-1}.pc-lines-header{margin:20px 0 10px}.pc-number{min-width:90px}.pc-summary{justify-content:flex-end;padding:16px;flex-wrap:wrap}.pc-summary span{min-width:130px}.pc-summary span:last-child{font-size:18px}.pc-unit,.pc-tax{white-space:nowrap}@media(max-width:850px){.pc-stats{grid-template-columns:repeat(2,1fr)}.pc-toolbar,.pc-header{align-items:stretch;flex-direction:column}.pc-filters{flex-direction:column}.pc-grid{grid-template-columns:1fr}.pc-full{grid-column:auto}}@media(max-width:520px){.pc-stats{grid-template-columns:1fr}}
        </style>`;
    }

    global.CRMModules.register('pedidos-compra', {
        title: 'Pedidos de Compra',
        description: 'Pedidos a proveedores con productos del catálogo maestro',
        render() {
            const list = global.PedidoService?.getAll?.() || [];
            const pending = list.filter(order => ['borrador', 'enviado', 'recibido_parcial'].includes(order.estado)).length;
            const month = today().slice(0, 7);
            const monthTotal = list
                .filter(order => String(order.fechaPedido || '').startsWith(month))
                .reduce((sum, order) => sum + Number(order.total || 0), 0);

            return `${renderStyles()}
                <section class="pc-page">
                    <div class="pc-header">
                        <div>
                            <h2><i class="fas fa-file-invoice-dollar"></i> Pedidos de Compra</h2>
                            <p>Gestiona pedidos usando proveedores y productos maestros.</p>
                        </div>
                        <button type="button" class="btn btn-primary" data-action="new-order">
                            <i class="fas fa-plus"></i> Nuevo pedido
                        </button>
                    </div>
                    <div class="pc-stats">
                        <article class="pc-stat"><span>Total pedidos</span><strong>${list.length}</strong></article>
                        <article class="pc-stat"><span>Pendientes</span><strong>${pending}</strong></article>
                        <article class="pc-stat"><span>Proveedores</span><strong>${providers().length}</strong></article>
                        <article class="pc-stat"><span>Compras del mes</span><strong>${money(monthTotal)}</strong></article>
                    </div>
                    <div class="pc-panel">
                        <div class="pc-toolbar">
                            <div><h3>Listado de pedidos</h3><p>${orders().length} resultado(s)</p></div>
                            <div class="pc-filters">
                                <input class="form-input" id="pcSearch" placeholder="Buscar pedido..." value="${esc(state.search)}">
                                <select class="form-input" id="pcStatusFilter">
                                    <option value="todos">Todos los estados</option>
                                    ${['borrador', 'enviado', 'recibido_parcial', 'recibido', 'cerrado', 'cancelado'].map(status => `
                                        <option value="${status}" ${state.status === status ? 'selected' : ''}>${statusLabel(status)}</option>
                                    `).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="pc-table-wrap">
                            <table class="pc-table">
                                <thead><tr><th>Código</th><th>Proveedor</th><th>Fecha</th><th>Entrega</th><th>Líneas</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
                                <tbody>${renderRows()}</tbody>
                            </table>
                        </div>
                    </div>
                </section>
            `;
        },
        afterRender({ app }) {
            bindPage(app);
        }
    });
})(window);
