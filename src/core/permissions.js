(function (global) {
    const DEFAULT_ACTIONS = {
        admin: ['*'],
        gerente: [
            'clientes:view','clientes:create','clientes:update',
            'reservas:view','reservas:create','reservas:update','reservas:cancel',
            'mesas:view','mesas:update','menu:view','menu:update',
            'inventario:view','inventario:adjust','inventario:receive',
            'tpv:view','tpv:open','tpv:charge','tpv:discount','tpv:reprint',
            'cocina:view','cocina:update','caja:view','caja:open','caja:movement','caja:close',
            'reportes:view','reportes:export','personal:view'
        ],

        hostess: ['reservas:*','clientes:view','clientes:create','mesas:view','mesas:update'],
        mesero: ['mesas:view','mesas:update','tpv:*','pedidos:view','pedidos:update'],
        jefe_cocina: ['cocina:*','inventario:view','productos:view','pedidos:view','pedidos:update'],
        cocinero: ['cocina:view','cocina:update','pedidos:view','pedidos:update'],
        compras: ['compras:*','productos:view','inventario:view','inventario:receive'],
        almacen: ['inventario:*','productos:view','compras:receive'],
        contabilidad: ['caja:*','reportes:*','finanzas:*'],
        consulta: ['dashboard:view','reportes:view'],
        camarero: [
            'clientes:view','clientes:create','reservas:view','reservas:create','reservas:update',
            'mesas:view','mesas:update','tpv:view','tpv:open','tpv:charge',
            'cocina:view','cocina:update','pedidos:view','pedidos:update'
        ]
    };

    class PermissionService {
        constructor(roles = {}) { this.roles = roles; this.actionMatrix = { ...DEFAULT_ACTIONS }; }
        configure(roles, actionMatrix) {
            this.roles = roles || {};
            if (actionMatrix) this.actionMatrix = { ...this.actionMatrix, ...actionMatrix };
            return this;
        }
        role(user) { return user ? this.roles[user.rol] : null; }
        canView(user, view) { return Boolean(this.role(user)?.views?.includes(view)); }
        canEdit(user) { return Boolean(this.role(user)?.canEdit); }
        canDelete(user) { return Boolean(this.role(user)?.canDelete); }
        canManageUsers(user) { return Boolean(this.role(user)?.canManageUsers); }
        can(user, action, context = {}) {
            if (!user || !action) return false;
            const actions = this.actionMatrix[user.rol] || [];
            const allowed = actions.includes('*') || actions.includes(action) || actions.includes(`${action.split(':')[0]}:*`);
            if (!allowed) return false;
            if (context.sucursalId && user.sucursal && user.sucursal !== 'todas') {
                return String(user.sucursal) === String(context.sucursalId);
            }
            return true;
        }
        require(user, action, context = {}) {
            if (this.can(user, action, context)) return true;
            const error = new Error(`Permiso denegado: ${action}`);
            error.code = 'CRM_PERMISSION_DENIED';
            global.CRMLogger?.warn('Acción bloqueada por permisos', { action, userId: user?.id, context });
            global.CRMEventBus?.emit('permission:denied', { action, user, context });
            throw error;
        }
        listActions(roleName) { return [...(this.actionMatrix[roleName] || [])]; }
    }
    global.CRMPermissions = new PermissionService();
})(window);
