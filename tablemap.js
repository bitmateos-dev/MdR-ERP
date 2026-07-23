(function (global) {
    const esc = (value) => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
    const money = (value) => global.CRMUtils?.currency ? global.CRMUtils.currency(Number(value || 0)) : `${Number(value || 0).toFixed(2)} €`;

    class TableMap {
        constructor(app) {
            this.app = app;
            this.sucursal = app.mesasSucursal || (app.currentSucursal !== 'todas' ? app.currentSucursal : 'plazaviva');
            this.zone = app.tableMapZone || 'Todas';
            this.selectedId = app.tableMapSelected || null;
            this.editMode = Boolean(app.tableMapEditMode);
            this.storageKey = `meson_tablemap_layout_${this.sucursal}`;
        }

        get mesas() {
            try {
                if (global.DataStore?.getMesas) return global.DataStore.getMesas(this.sucursal) || [];
                return global.CRM_DATA?.mesas?.[this.sucursal] || [];
            } catch (error) {
                console.error('[TableMap] No se pudieron cargar las mesas', error);
                return [];
            }
        }
        get sucursales() { return global.DataStore?.getSucursales?.() || global.CRM_DATA?.sucursales || []; }
        get zones() {
            let saved = [];
            try { saved = CRMStorage.get(`meson_tablemap_zones_${this.sucursal}`, []); } catch {}
            return [...new Set([...saved, ...this.mesas.map(m => m.zona || 'Salón Principal')].filter(Boolean))];
        }
        get filtered() { return this.zone === 'Todas' ? this.mesas : this.mesas.filter(m => (m.zona || 'Salón') === this.zone); }
        get selected() { return this.mesas.find(m => m.id === this.selectedId) || null; }

        loadLayout() {
            try { return CRMStorage.get(this.storageKey, {}); }
            catch { return {}; }
        }

        defaultPosition(mesa, index, zoneIndex = 0) {
            const cols = 4;
            return { x: 5 + (index % cols) * 23, y: 8 + Math.floor(index / cols) * 28 + zoneIndex * 2 };
        }

        positionFor(mesa, index) {
            const saved = this.loadLayout()[mesa.id] || {};
            return { ...this.defaultPosition(mesa, index, this.zones.indexOf(mesa.zona || 'Salón')), ...saved };
        }

        stateMeta(estado) {
            return ({
                libre: ['Libre', 'fa-check'], reservada: ['Reservada', 'fa-calendar-check'], ocupada: ['Ocupada', 'fa-users'],
                limpieza: ['Limpieza', 'fa-broom'], cuenta: ['Esperando cuenta', 'fa-receipt'], cocina: ['Cocina pendiente', 'fa-fire-burner'],
                fuera_servicio: ['Fuera de servicio', 'fa-ban']
            })[estado] || [estado || 'Libre', 'fa-circle'];
        }

        getPedido(mesa) {
            return (global.DataStore?.getPedidos?.() || global.CRM_DATA?.pedidos || []).find(p => p.sucursal === this.sucursal && String(p.mesa || '').toLowerCase().includes(String(mesa.numero).toLowerCase()) && !['pagado','cancelado'].includes(p.estado));
        }

        getReserva(mesa) {
            return mesa.reservaId ? (global.DataStore?.getReservas?.() || global.CRM_DATA?.reservas || []).find(r => r.id === mesa.reservaId) : null;
        }

        parseDateTime(date, time) {
            if (!date) return null;
            const value = new Date(`${date}T${time || '00:00'}:00`);
            return Number.isNaN(value.getTime()) ? null : value;
        }

        elapsedFor(mesa, pedido = this.getPedido(mesa), reserva = this.getReserva(mesa)) {
            const start = pedido ? this.parseDateTime(pedido.fecha, pedido.hora) : reserva ? this.parseDateTime(reserva.fecha, reserva.hora) : null;
            if (!start) return null;
            const minutes = Math.max(0, Math.floor((Date.now() - start.getTime()) / 60000));
            return { minutes, label: minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min` };
        }

        urgencyFor(mesa, elapsed) {
            if (!elapsed) return '';
            const thresholds = mesa.estado === 'cuenta' ? [8, 15] : mesa.estado === 'cocina' ? [15, 25] : [60, 100];
            return elapsed.minutes >= thresholds[1] ? ' urgency-high' : elapsed.minutes >= thresholds[0] ? ' urgency-medium' : '';
        }

        renderTable(mesa, index) {
            const pos = this.positionFor(mesa, index);
            const [label, icon] = this.stateMeta(mesa.estado);
            const pedido = this.getPedido(mesa);
            const reserva = this.getReserva(mesa);
            const selected = mesa.id === this.selectedId ? ' selected' : '';
            const linked = mesa.unidaA || mesa.unidas?.length ? ' linked' : '';
            const elapsed = this.elapsedFor(mesa, pedido, reserva);
            const urgency = this.urgencyFor(mesa, elapsed);
            const shape = ['round','square','rect'].includes(pos.shape) ? pos.shape : 'square';
            const size = ['small','medium','large'].includes(pos.size) ? pos.size : 'medium';
            const rotation = Number(pos.rotation || 0);
            return `<button class="tablemap-table shape-${shape} size-${size} state-${esc(mesa.estado)}${selected}${linked}${urgency}" data-table-id="${esc(mesa.id)}" style="left:${pos.x}%;top:${pos.y}%;--table-rotation:${rotation}deg" onclick="crm.tableMapSelect('${esc(mesa.id)}')" aria-label="Mesa ${esc(mesa.numero)}: ${esc(label)}">
                <span class="tablemap-number">${esc(mesa.numero)}</span>
                <span class="tablemap-capacity"><i class="fas fa-user-friends"></i> ${Number(mesa.capacidad || 0)}</span>
                <span class="tablemap-state"><i class="fas ${icon}"></i> ${esc(label)}</span>
                <span class="tablemap-indicators">${reserva ? '<i class="fas fa-calendar-check" title="Reserva"></i>' : ''}${pedido ? '<i class="fas fa-fire-burner" title="Comanda activa"></i>' : ''}${mesa.unidaA || mesa.unidas?.length ? '<i class="fas fa-link" title="Mesa unida"></i>' : ''}</span>
                ${elapsed && ['ocupada','cocina','cuenta'].includes(mesa.estado) ? `<span class="tablemap-timer"><i class="fas fa-clock"></i> ${esc(elapsed.label)}</span>` : ''}
            </button>`;
        }

        renderPanel() {
            const mesa = this.selected;
            if (!mesa) return `<aside class="tablemap-panel empty"><i class="fas fa-arrow-pointer"></i><h3>Selecciona una mesa</h3><p>Consulta su estado, reserva, comanda y acciones operativas.</p></aside>`;
            const reserva = this.getReserva(mesa);
            const pedido = this.getPedido(mesa);
            const [label] = this.stateMeta(mesa.estado);
            const total = pedido ? Number(pedido.total || 0) + Number(pedido.propina || 0) : 0;
            const elapsed = this.elapsedFor(mesa, pedido, reserva);
            const freeTargets = this.mesas.filter(item => item.id !== mesa.id && item.estado === 'libre');
            return `<aside class="tablemap-panel">
                <div class="tablemap-panel-head"><div><span class="eyebrow">${esc(mesa.zona || 'Salón')}</span><h2>Mesa ${esc(mesa.numero)}</h2></div><span class="tablemap-status state-${esc(mesa.estado)}">${esc(label)}</span></div>
                <div class="tablemap-facts">
                    <div><span>Capacidad</span><strong>${Number(mesa.capacidad || 0)} personas</strong></div>
                    <div><span>Cuenta activa</span><strong>${money(total)}</strong></div>
                    <div><span>Reserva</span><strong>${reserva ? esc(`${reserva.hora} · ${reserva.clienteNombre}`) : 'Sin reserva'}</strong></div>
                    <div><span>Cocina</span><strong>${pedido ? esc(pedido.estado) : 'Sin comanda'}</strong></div>
                    <div><span>Tiempo operativo</span><strong>${elapsed ? esc(elapsed.label) : 'Sin temporizador'}</strong></div>
                    <div><span>Propina</span><strong>${pedido ? money(pedido.propina || 0) : money(0)}</strong></div>
                </div>
                ${reserva ? `<div class="tablemap-note"><i class="fas fa-user"></i><div><strong>${esc(reserva.clienteNombre)}</strong><span>${Number(reserva.personas || 0)} comensales · ${esc(reserva.notas || 'Sin observaciones')}</span></div></div>` : ''}
                <div class="tablemap-actions">
                    <button class="btn btn-primary" onclick="crm.tableMapOpenTPV('${esc(mesa.id)}')"><i class="fas fa-cash-register"></i> Abrir TPV</button>
                    <button class="btn btn-secondary" onclick="crm.verMesa('${esc(mesa.id)}','${esc(this.sucursal)}')"><i class="fas fa-eye"></i> Ficha completa</button>
                    <button class="btn btn-secondary" onclick="crm.tableMapCycleState('${esc(mesa.id)}')"><i class="fas fa-rotate"></i> Cambiar estado</button>
                    <button class="btn btn-secondary" onclick="crm.tableMapEditTable('${esc(mesa.id)}')"><i class="fas fa-pen"></i> Editar mesa</button>
                    ${freeTargets.length ? `<button class="btn btn-secondary" onclick="crm.tableMapMoveService('${esc(mesa.id)}')"><i class="fas fa-right-left"></i> Cambiar de mesa</button>` : ''}
                    ${mesa.unidaA || mesa.unidas?.length ? `<button class="btn btn-secondary" onclick="crm.separarMesas('${esc(mesa.id)}','${esc(this.sucursal)}')"><i class="fas fa-unlink"></i> Separar</button>` : `<button class="btn btn-secondary" onclick="crm.unirMesas('${esc(mesa.id)}','${esc(this.sucursal)}')"><i class="fas fa-link"></i> Unir mesa</button>`}
                    <button class="btn btn-danger" onclick="crm.tableMapDeleteTable('${esc(mesa.id)}')"><i class="fas fa-trash"></i> Eliminar</button>
                </div>
            </aside>`;
        }

        render() {
            const counts = this.mesas.reduce((acc, mesa) => (acc[mesa.estado] = (acc[mesa.estado] || 0) + 1, acc), {});
            return `<div class="view-section tablemap-view">
                <div class="tablemap-toolbar">
                    <div><h2>Plano operativo</h2><p>${this.sucursal === 'plazaviva' ? 'PLAZA VIVA' : 'Puebla'} · ${this.mesas.length} mesas</p></div>
                    <div class="header-actions">
                        ${this.app.currentSucursal === 'todas' ? `<select class="form-input tablemap-select" onchange="crm.tableMapSetSucursal(this.value)">${this.sucursales.map(s => `<option value="${esc(s.id)}" ${this.sucursal===s.id?'selected':''}>${esc(s.nombre || s.id)}</option>`).join('')}</select>` : ''}
                        <button class="btn btn-primary" onclick="crm.tableMapAddTable()"><i class="fas fa-plus"></i> Nueva mesa</button>
                        <button class="btn btn-secondary" onclick="crm.tableMapManageZones()"><i class="fas fa-layer-group"></i> Gestionar salones</button>
                        <button class="btn ${this.editMode ? 'btn-primary' : 'btn-secondary'}" onclick="crm.tableMapToggleEdit()"><i class="fas fa-up-down-left-right"></i> ${this.editMode ? 'Guardar plano' : 'Editar plano'}</button>
                        <button class="btn btn-secondary" onclick="crm.tableMapResetLayout()"><i class="fas fa-rotate-left"></i> Restablecer</button>
                    </div>
                </div>
                <div class="operational-summary tablemap-summary">
                    <button onclick="crm.tableMapFilterState('')"><span>Total</span><strong>${this.mesas.length}</strong></button>
                    <button onclick="crm.tableMapFilterState('libre')"><span>Libres</span><strong>${counts.libre || 0}</strong></button>
                    <button onclick="crm.tableMapFilterState('reservada')"><span>Reservadas</span><strong>${counts.reservada || 0}</strong></button>
                    <button onclick="crm.tableMapFilterState('ocupada')"><span>Ocupadas</span><strong>${counts.ocupada || 0}</strong></button>
                    <button onclick="crm.tableMapFilterState('limpieza')"><span>Limpieza</span><strong>${counts.limpieza || 0}</strong></button>
                </div>
                <div class="tablemap-zones"><button class="${this.zone==='Todas'?'active':''}" onclick="crm.tableMapSetZone('Todas')">Todas</button>${this.zones.map(z => `<button class="${this.zone===z?'active':''}" onclick="crm.tableMapSetZone('${esc(z)}')">${esc(z)}</button>`).join('')}</div>
                <div class="tablemap-layout">
                    <section class="tablemap-canvas ${this.editMode ? 'edit-mode' : ''}" id="tableMapCanvas">
                        <div class="tablemap-grid"></div>
                        ${this.filtered.map((m, i) => this.renderTable(m, i)).join('') || '<div class="empty-operational"><i class="fas fa-chair"></i><strong>Sin mesas en esta zona</strong><span>Crea una mesa nueva para comenzar.</span><button class="btn btn-primary" onclick="crm.tableMapAddTable()">Nueva mesa</button></div>'}
                        ${this.editMode ? '<div class="tablemap-edit-hint"><i class="fas fa-hand"></i> Arrastra las mesas. Edita forma, tamaño y giro desde la ficha</div>' : ''}
                    </section>
                    ${this.renderPanel()}
                </div>
                <div class="mesa-legend tablemap-legend"><span><i class="dot libre"></i>Libre</span><span><i class="dot reservada"></i>Reservada</span><span><i class="dot ocupada"></i>Ocupada</span><span><i class="dot limpieza"></i>Limpieza</span><span><i class="dot cuenta"></i>Cuenta</span><span><i class="dot cocina"></i>Cocina</span></div>
            </div>`;
        }

        bind() {
            clearInterval(global.__tableMapRefreshTimer);
            global.__tableMapRefreshTimer = setInterval(() => {
                if (this.app.currentView === 'mesas' && !this.app.tableMapEditMode) this.app.navigateTo('mesas');
            }, 60000);
            if (!this.editMode) return;
            const canvas = document.getElementById('tableMapCanvas');
            if (!canvas) return;
            const layout = this.loadLayout();
            canvas.querySelectorAll('.tablemap-table').forEach(node => {
                node.addEventListener('pointerdown', event => {
                    event.preventDefault();
                    node.setPointerCapture(event.pointerId);
                    const move = ev => {
                        const rect = canvas.getBoundingClientRect();
                        const x = Math.max(0, Math.min(88, ((ev.clientX - rect.left - node.offsetWidth / 2) / rect.width) * 100));
                        const y = Math.max(0, Math.min(84, ((ev.clientY - rect.top - node.offsetHeight / 2) / rect.height) * 100));
                        node.style.left = `${x}%`; node.style.top = `${y}%`;
                        layout[node.dataset.tableId] = { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
                    };
                    const up = () => { CRMStorage.set(this.storageKey, layout); node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); };
                    node.addEventListener('pointermove', move); node.addEventListener('pointerup', up);
                });
            });
        }
    }

    global.TableMap = TableMap;
    global.renderTableMap = app => new TableMap(app).render();
    global.bindTableMap = app => new TableMap(app).bind();
})(window);
