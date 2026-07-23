(function () {
    'use strict';
    const esc = v => window.CRMUtils?.escapeHtml ? CRMUtils.escapeHtml(String(v ?? '')) : String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
    const money = v => window.CRMUtils?.currency ? CRMUtils.currency(Number(v)||0) : `${(Number(v)||0).toFixed(2)} €`;
    const num = v => Number(v)||0;

    function initData() {
        CRM_DATA.escandallos = Array.isArray(CRM_DATA.escandallos) ? CRM_DATA.escandallos : [
            { plato:'Jamón Ibérico', ingredientes:[{producto:'Jamón Ibérico de Bellota',cantidad:0.10}] },
            { plato:'Vino Tinto Rioja', ingredientes:[{producto:'Vino Tinto Rioja Reserva',cantidad:0.75}] },
            { plato:'Vino Tinto Rioja Reserva', ingredientes:[{producto:'Vino Tinto Rioja Reserva',cantidad:0.75}] },
            { plato:'Queso Manchego', ingredientes:[{producto:'Queso Manchego Curado',cantidad:0.12}] },
            { plato:'Pulpo a la Gallega', ingredientes:[{producto:'Pulpo Fresco',cantidad:0.22},{producto:'Patatas',cantidad:0.18}] },
            { plato:'Sangría de la Casa', ingredientes:[{producto:'Vino Tinto Rioja Reserva',cantidad:0.50}] }
        ];
        CRM_DATA.movimientosInventario = Array.isArray(CRM_DATA.movimientosInventario) ? CRM_DATA.movimientosInventario : [];
        CRM_DATA.alertasInventario = Array.isArray(CRM_DATA.alertasInventario) ? CRM_DATA.alertasInventario : [];
    }
    initData();

    const originalRender = MesonCRM.prototype.renderInventarioLegacy;
    MesonCRM.prototype.renderInventarioLegacy = function () {
        initData();
        const suc = this.currentSucursal !== 'todas' ? this.currentSucursal : null;
        const rows = DataStore.getInventario(suc);
        const low = rows.filter(x=>num(x.stock)<=num(x.stockMinimo));
        const out = rows.filter(x=>num(x.stock)<=0);
        const value = rows.reduce((s,x)=>s+num(x.stock)*num(x.precioCompra),0);
        const moves = CRM_DATA.movimientosInventario.filter(x=>!suc||x.sucursal===suc).slice().sort((a,b)=>String(b.fechaHora).localeCompare(String(a.fechaHora))).slice(0,5);
        const panel = `<div class="inventory-smart-panel">
            <div class="section-header"><div><h3><i class="fas fa-brain"></i> Inventario inteligente</h3><p>Stock conectado al TPV, escandallos, movimientos y alertas.</p></div><div class="section-actions">
                <button class="btn btn-secondary" onclick="crm.inventarioVerMovimientos()"><i class="fas fa-clock-rotate-left"></i> Movimientos</button>
                <button class="btn btn-secondary" onclick="crm.inventarioGestionEscandallos()"><i class="fas fa-list-check"></i> Escandallos</button>
                <button class="btn btn-primary" onclick="crm.inventarioRegistrarEntrada()"><i class="fas fa-truck-ramp-box"></i> Registrar entrada</button>
            </div></div>
            <div class="inventory-smart-kpis">
                <div><span>Valor del almacén</span><strong>${money(value)}</strong></div>
                <div><span>Stock bajo</span><strong>${low.length}</strong></div>
                <div><span>Agotados</span><strong>${out.length}</strong></div>
                <div><span>Escandallos activos</span><strong>${CRM_DATA.escandallos.length}</strong></div>
            </div>
            ${low.length?`<div class="inventory-alert"><i class="fas fa-triangle-exclamation"></i><div><strong>${low.length} referencias requieren atención</strong><span>${low.slice(0,4).map(x=>`${esc(x.producto)} (${num(x.stock)} ${esc(x.unidad)})`).join(' · ')}</span></div><button class="btn btn-sm btn-secondary" onclick="crm.inventarioFiltroEstado='bajo';crm.navigateTo('inventario')">Revisar</button></div>`:''}
            ${moves.length?`<div class="inventory-last-moves"><strong>Últimos movimientos:</strong>${moves.map(m=>`<span>${esc(m.tipo)} · ${esc(m.producto)} · ${m.cantidad>0?'+':''}${m.cantidad}</span>`).join('')}</div>`:''}
        </div>`;
        return panel + originalRender.call(this);
    };

    MesonCRM.prototype.inventarioRecalcularEstado = function (item) {
        item.estado = num(item.stock)<=0 ? 'critico' : num(item.stock)<=num(item.stockMinimo) ? 'bajo' : 'ok';
        return item.estado;
    };
    MesonCRM.prototype.inventarioMovimiento = function ({productoId, producto, sucursal, cantidad, tipo, motivo, pedidoId=null}) {
        CRM_DATA.movimientosInventario.push({id:Date.now()+Math.random(),productoId,producto,sucursal,cantidad:Number(cantidad),tipo,motivo,pedidoId,usuario:this.currentUser?.nombre||this.currentUser?.username||'Sistema',fechaHora:new Date().toISOString()});
    };
    MesonCRM.prototype.inventarioRegistrarEntrada = function () {
        const suc=this.currentSucursal!=='todas'?this.currentSucursal:(this.currentUser?.sucursal||'plazaviva');
        const items=CRM_DATA.inventario.filter(x=>x.sucursal===suc);
        this.openModal('Registrar entrada de mercancía',`<form onsubmit="crm.inventarioGuardarEntrada(event)"><div class="form-group"><label class="form-label">Producto</label><select id="invEntradaProducto" class="form-select" required>${items.map(x=>`<option value="${x.id}">${esc(x.producto)} · actual ${x.stock} ${esc(x.unidad)}</option>`).join('')}</select></div><div class="grid-2"><div class="form-group"><label class="form-label">Cantidad recibida</label><input id="invEntradaCantidad" class="form-input" type="number" min="0.001" step="0.001" required></div><div class="form-group"><label class="form-label">Coste unitario</label><input id="invEntradaCoste" class="form-input" type="number" min="0" step="0.01"></div></div><div class="form-group"><label class="form-label">Motivo / albarán</label><input id="invEntradaMotivo" class="form-input" placeholder="Compra, regularización, albarán..."></div><button class="btn btn-primary" style="width:100%"><i class="fas fa-check"></i> Guardar entrada</button></form>`);
    };
    MesonCRM.prototype.inventarioGuardarEntrada = function (e) {
        e.preventDefault(); const id=Number(document.getElementById('invEntradaProducto').value), qty=num(document.getElementById('invEntradaCantidad').value), cost=document.getElementById('invEntradaCoste').value, motivo=document.getElementById('invEntradaMotivo').value||'Entrada manual'; const item=CRM_DATA.inventario.find(x=>Number(x.id)===id); if(!item||qty<=0)return;
        item.stock=Number((num(item.stock)+qty).toFixed(3)); if(cost!=='')item.precioCompra=num(cost); item.ultimaCompra=new Date().toLocaleDateString('en-CA'); this.inventarioRecalcularEstado(item); this.inventarioMovimiento({productoId:item.id,producto:item.producto,sucursal:item.sucursal,cantidad:qty,tipo:'entrada',motivo}); StorageManager.save(); this.closeModal(); this.showToast('Entrada registrada correctamente','success'); this.navigateTo('inventario');
    };
    MesonCRM.prototype.inventarioVerMovimientos = function () {
        const suc=this.currentSucursal!=='todas'?this.currentSucursal:null; const rows=CRM_DATA.movimientosInventario.filter(x=>!suc||x.sucursal===suc).slice().sort((a,b)=>String(b.fechaHora).localeCompare(String(a.fechaHora))).slice(0,100);
        this.openModal('Historial de movimientos',`<div class="inventory-movements">${rows.map(m=>`<div class="inventory-move ${m.cantidad<0?'out':'in'}"><i class="fas ${m.cantidad<0?'fa-arrow-down':'fa-arrow-up'}"></i><div><strong>${esc(m.producto)}</strong><small>${new Date(m.fechaHora).toLocaleString('es-MX')} · ${esc(m.motivo||m.tipo)}${m.pedidoId?` · Ticket #${m.pedidoId}`:''}</small></div><b>${m.cantidad>0?'+':''}${m.cantidad}</b></div>`).join('')||'<div class="empty-state">No hay movimientos registrados.</div>'}</div>`);
    };
    MesonCRM.prototype.inventarioGestionEscandallos = function () {
        this.openModal('Escandallos de la carta',`<div class="recipe-list">${CRM_DATA.escandallos.map((r,i)=>`<div class="recipe-row"><div><strong>${esc(r.plato)}</strong><small>${r.ingredientes.map(x=>`${x.cantidad} × ${esc(x.producto)}`).join(' · ')}</small></div><button class="btn btn-sm btn-secondary" onclick="crm.inventarioEditarEscandallo(${i})"><i class="fas fa-edit"></i></button></div>`).join('')}<button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="crm.inventarioEditarEscandallo(-1)"><i class="fas fa-plus"></i> Nuevo escandallo</button></div>`);
    };
    MesonCRM.prototype.inventarioEditarEscandallo = function (index) {
        const r=index>=0?CRM_DATA.escandallos[index]:{plato:'',ingredientes:[{producto:'',cantidad:0}]}; const menu=CRM_DATA.menu||[]; const inv=[...new Set(CRM_DATA.inventario.map(x=>x.producto))];
        this.closeModal(); this.openModal(index>=0?'Editar escandallo':'Nuevo escandallo',`<form onsubmit="crm.inventarioGuardarEscandallo(event,${index})"><div class="form-group"><label class="form-label">Plato</label><select id="recipePlate" class="form-select" required><option value="">Selecciona…</option>${menu.map(x=>`<option ${x.nombre===r.plato?'selected':''}>${esc(x.nombre)}</option>`).join('')}</select></div><div id="recipeIngredients">${r.ingredientes.map((x,i)=>`<div class="recipe-edit-row"><select class="form-select recipe-product" required><option value="">Ingrediente…</option>${inv.map(p=>`<option ${p===x.producto?'selected':''}>${esc(p)}</option>`).join('')}</select><input class="form-input recipe-qty" type="number" min="0.001" step="0.001" value="${x.cantidad}" required><button type="button" class="btn btn-danger" onclick="this.parentElement.remove()"><i class="fas fa-trash"></i></button></div>`).join('')}</div><button type="button" class="btn btn-secondary" onclick="crm.inventarioAgregarIngrediente()"><i class="fas fa-plus"></i> Ingrediente</button><button class="btn btn-primary" style="width:100%;margin-top:16px">Guardar escandallo</button></form>`);
    };
    MesonCRM.prototype.inventarioAgregarIngrediente = function () { const inv=[...new Set(CRM_DATA.inventario.map(x=>x.producto))]; document.getElementById('recipeIngredients').insertAdjacentHTML('beforeend',`<div class="recipe-edit-row"><select class="form-select recipe-product" required><option value="">Ingrediente…</option>${inv.map(p=>`<option>${esc(p)}</option>`).join('')}</select><input class="form-input recipe-qty" type="number" min="0.001" step="0.001" value="0.1" required><button type="button" class="btn btn-danger" onclick="this.parentElement.remove()"><i class="fas fa-trash"></i></button></div>`); };
    MesonCRM.prototype.inventarioGuardarEscandallo = function (e,index) { e.preventDefault(); const plato=document.getElementById('recipePlate').value; const ps=[...document.querySelectorAll('.recipe-product')],qs=[...document.querySelectorAll('.recipe-qty')]; const ingredientes=ps.map((p,i)=>({producto:p.value,cantidad:num(qs[i].value)})).filter(x=>x.producto&&x.cantidad>0); if(!ingredientes.length){this.showToast('Añade al menos un ingrediente','error');return;} const row={plato,ingredientes}; if(index>=0)CRM_DATA.escandallos[index]=row; else {const old=CRM_DATA.escandallos.findIndex(x=>x.plato===plato); if(old>=0)CRM_DATA.escandallos[old]=row; else CRM_DATA.escandallos.push(row);} StorageManager.save(); this.closeModal(); this.showToast('Escandallo guardado','success'); this.navigateTo('inventario'); };
})();
