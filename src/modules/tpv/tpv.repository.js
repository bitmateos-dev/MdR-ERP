(function (global) {
    'use strict';

    function ensureCollections() {
        if (!global.CRM_DATA) throw new Error('CRM_DATA no está disponible.');
        if (!Array.isArray(global.CRM_DATA.tpvCuentas)) global.CRM_DATA.tpvCuentas = [];
        if (!Array.isArray(global.CRM_DATA.pedidos)) global.CRM_DATA.pedidos = [];
    }

    function persist() {
        if (!global.StorageManager?.save?.()) {
            throw new Error('No se pudo guardar la información del TPV.');
        }
    }

    function nextOrderId() {
        ensureCollections();
        return Math.max(...global.CRM_DATA.pedidos.map(item => Number(item.id) || 0), 0) + 1;
    }

    global.TPVRepository = {
        ensure: ensureCollections,

        getAccounts() {
            ensureCollections();
            return global.CRM_DATA.tpvCuentas;
        },

        getAccountById(id) {
            return this.getAccounts().find(item => String(item.id) === String(id)) || null;
        },

        saveAccount(account) {
            ensureCollections();
            const index = global.CRM_DATA.tpvCuentas.findIndex(item => String(item.id) === String(account.id));
            if (index >= 0) global.CRM_DATA.tpvCuentas[index] = account;
            else global.CRM_DATA.tpvCuentas.push(account);
            persist();
            return account;
        },

        deleteAccount(id) {
            ensureCollections();
            const before = global.CRM_DATA.tpvCuentas.length;
            global.CRM_DATA.tpvCuentas = global.CRM_DATA.tpvCuentas.filter(item => String(item.id) !== String(id));
            if (global.CRM_DATA.tpvCuentas.length === before) return false;
            persist();
            return true;
        },

        closeAccount(id, orderId, closedAt = new Date().toISOString()) {
            const account = this.getAccountById(id);
            if (!account) return null;
            Object.assign(account, { estado: 'cerrada', pedidoId: orderId, cerradaEn: closedAt });
            persist();
            return account;
        },

        nextOrderId,

        getOrders() {
            ensureCollections();
            return global.CRM_DATA.pedidos;
        },

        getOrderById(id) {
            return this.getOrders().find(item => String(item.id) === String(id)) || null;
        },

        createOrder(order) {
            ensureCollections();
            if (this.getOrderById(order.id)) throw new Error(`Ya existe el pedido ${order.id}.`);
            global.CRM_DATA.pedidos.push(order);
            persist();
            return order;
        },

        updateOrder(order) {
            ensureCollections();
            const index = global.CRM_DATA.pedidos.findIndex(item => String(item.id) === String(order.id));
            if (index < 0) throw new Error(`No existe el pedido ${order.id}.`);
            global.CRM_DATA.pedidos[index] = order;
            persist();
            return order;
        },

        removeOrder(id) {
            ensureCollections();
            global.CRM_DATA.pedidos = global.CRM_DATA.pedidos.filter(item => String(item.id) !== String(id));
            persist();
        },

        replaceAccounts(items) {
            ensureCollections();
            global.CRM_DATA.tpvCuentas = Array.isArray(items) ? items : [];
            persist();
        },

        replaceOrders(items) {
            ensureCollections();
            global.CRM_DATA.pedidos = Array.isArray(items) ? items : [];
            persist();
        }
    };
})(window);
