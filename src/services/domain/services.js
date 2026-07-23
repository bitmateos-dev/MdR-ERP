(function (global) {
    const requireFields = (payload, fields) => {
        const missing = fields.filter(field => payload?.[field] === undefined || payload?.[field] === null || payload?.[field] === '');
        if (missing.length) throw new Error(`Faltan campos obligatorios: ${missing.join(', ')}`);
    };
    const user = () => global.CRMAuth?.current?.() || global.crm?.currentUser || null;

    class ClientesService extends global.BaseDomainService {
        constructor() { super('clientes'); }
        create(payload) { requireFields(payload, ['nombre']); global.CRMPermissions?.require(user(), 'clientes:create', payload); return super.create(payload); }
        update(id, patch) { global.CRMPermissions?.require(user(), 'clientes:update', patch); return super.update(id, patch); }
        registerVisit(id, amount = 0) {
            const customer = this.find(id); if (!customer) return null;
            return super.update(id, { visitas: Number(customer.visitas || 0) + 1, gastoTotal: Number(customer.gastoTotal || 0) + Number(amount || 0), ultimaVisita: new Date().toISOString() });
        }
    }
    class ReservasService extends global.BaseDomainService {
        constructor() { super('reservas'); }
        create(payload) { requireFields(payload, ['fecha','hora','personas']); global.CRMPermissions?.require(user(), 'reservas:create', payload); return super.create(payload); }
        byDate(date, sucursalId) { return this.all(r => r.fecha === date && (!sucursalId || String(r.sucursalId || r.sucursal) === String(sucursalId))); }
        changeStatus(id, estado) { global.CRMPermissions?.require(user(), estado === 'cancelada' ? 'reservas:cancel' : 'reservas:update'); return super.update(id, { estado }); }
    }
    class TPVService extends global.BaseDomainService {
        constructor() { super('tickets'); }
        closeSale(ticket) {
            requireFields(ticket, ['total']); global.CRMPermissions?.require(user(), 'tpv:charge', ticket);
            return this.transaction('close-sale', () => {
                const saved = super.create({ ...ticket, estado: 'cobrado', fecha: ticket.fecha || new Date().toISOString() });
                global.CRMEventBus?.emit('sale:closed', saved); return saved;
            });
        }
    }
    class InventarioService extends global.BaseDomainService {
        constructor() { super('inventario'); }
        adjust(id, quantity, reason = 'ajuste') {
            global.CRMPermissions?.require(user(), quantity >= 0 ? 'inventario:receive' : 'inventario:adjust');
            const item = this.find(id); if (!item) throw new Error('Artículo de inventario no encontrado');
            const stock = Number(item.stock || 0) + Number(quantity || 0);
            const updated = super.update(id, { stock });
            global.CRMEventBus?.emit('inventory:adjusted', { item: updated, quantity, reason }); return updated;
        }
    }
    class CajaService extends global.BaseDomainService {
        constructor() { super('movimientosCaja'); }
        registerMovement(payload) { requireFields(payload, ['tipo','importe']); global.CRMPermissions?.require(user(), 'caja:movement', payload); return super.create({ fecha: new Date().toISOString(), ...payload }); }
    }
    global.CRMServices = Object.freeze({ clientes: new ClientesService(), reservas: new ReservasService(), tpv: new TPVService(), inventario: new InventarioService(), caja: new CajaService() });
})(window);
