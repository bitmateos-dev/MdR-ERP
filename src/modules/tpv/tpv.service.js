(function (global) {
    'use strict';

    const clone = value => global.structuredClone ? global.structuredClone(value) : JSON.parse(JSON.stringify(value));
    const round = value => Number(Number(value || 0).toFixed(2));
    const uid = () => global.crypto?.randomUUID?.() || `cta_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    function repository() {
        if (!global.TPVRepository) throw new Error('TPVRepository no está disponible.');
        return global.TPVRepository;
    }


    function ensureCollections() {
        repository().ensure();
        return true;
    }

    function getOpenAccountCount(filters = {}) {
        return repository().getAccounts().filter(account =>
            account.estado === 'abierta' &&
            (!filters.sucursal || account.sucursal === filters.sucursal)
        ).length;
    }

    function getAvailableTables(sucursal) {
        if (global.MesaService?.list) return global.MesaService.list(sucursal);
        const raw = global.DataStore?.getMesas?.();
        if (Array.isArray(raw)) return raw.filter(mesa => !sucursal || mesa.sucursal === sucursal);
        if (raw && typeof raw === 'object') return raw[String(sucursal || '').toLowerCase()] || [];
        return [];
    }

    function normalizeItems(items) {
        return (Array.isArray(items) ? items : [])
            .map(item => ({
                id: item.id ?? item.platoId ?? item.menuId ?? null,
                platoId: item.platoId ?? item.id ?? null,
                plato: String(item.plato || item.nombre || '').trim(),
                nombre: String(item.nombre || item.plato || '').trim(),
                cantidad: Math.max(0, Number(item.cantidad || 0)),
                precio: Math.max(0, Number(item.precio || 0))
            }))
            .filter(item => item.nombre && item.cantidad > 0);
    }

    function calculateTotals(items, taxRate = 0.10) {
        const normalized = normalizeItems(items);
        const subtotal = round(normalized.reduce((sum, item) => sum + item.precio * item.cantidad, 0));
        const tax = round(subtotal * Number(taxRate || 0));
        return { subtotal, tax, total: round(subtotal + tax) };
    }

    function saveAccount(input = {}) {
        const items = normalizeItems(input.items);
        if (!items.length) return { ok: false, message: 'La cuenta está vacía.' };
        const now = new Date().toISOString();
        const totals = calculateTotals(items, input.taxRate ?? 0.10);
        const existing = input.id ? repository().getAccountById(input.id) : null;
        const account = {
            ...(existing || {}),
            id: existing?.id || uid(),
            estado: 'abierta',
            creadaEn: existing?.creadaEn || now,
            actualizadaEn: now,
            mesa: String(input.mesa || 'Mostrador'),
            sucursal: String(input.sucursal || 'plazaviva'),
            items,
            subtotal: totals.subtotal,
            impuestos: totals.tax,
            total: totals.total
        };
        repository().saveAccount(account);
        global.CRMEventBus?.emit?.('tpv:account-saved', { accountId: account.id, sucursal: account.sucursal });
        return { ok: true, account };
    }

    function createKitchenOrder(input = {}) {
        const items = normalizeItems(input.items);
        if (!items.length) return { ok: false, message: 'La cuenta está vacía.' };
        const accountId = input.accountId ? String(input.accountId) : '';
        const duplicate = accountId && global.KDSService?.findActiveByAccount?.(accountId);
        if (duplicate) return { ok: false, duplicate: true, message: `La cuenta ya tiene la comanda #${duplicate.id} activa.`, order: duplicate };
        const now = new Date();
        const order = {
            id: repository().nextOrderId(),
            reservaId: null,
            mesa: String(input.mesa || 'Mostrador'),
            sucursal: String(input.sucursal || 'plazaviva'),
            items,
            estado: 'pendiente',
            fecha: now.toLocaleDateString('en-CA'),
            hora: now.toTimeString().slice(0, 5),
            origen: String(input.origen || 'TPV'),
            cuentaId: accountId || null,
            subtotal: calculateTotals(items, input.taxRate ?? 0.10).subtotal,
            impuestos: calculateTotals(items, input.taxRate ?? 0.10).tax,
            total: calculateTotals(items, input.taxRate ?? 0.10).total,
            creadaEn: now.toISOString()
        };
        repository().createOrder(order);
        global.CRMEventBus?.emit?.('tpv:kitchen-order-created', { orderId: order.id, sucursal: order.sucursal });
        return { ok: true, order };
    }

    function snapshot() {
        return {
            accounts: clone(repository().getAccounts()),
            orders: clone(repository().getOrders()),
            caja: clone(global.CajaService?.snapshot?.() || global.CRM_DATA?.caja || { sesiones: [], movimientos: [] }),
            products: clone(global.ProductosService?.getAll?.() || []),
            movements: clone(global.MovimientoInventarioService?.getAll?.() || [])
        };
    }

    function restore(data) {
        repository().replaceAccounts(data.accounts || []);
        repository().replaceOrders(data.orders || []);
        if (global.CajaService?.restore) global.CajaService.restore(data.caja || { sesiones: [], movimientos: [] });
        else if (global.CRM_DATA) global.CRM_DATA.caja = clone(data.caja || { sesiones: [], movimientos: [] });
        global.ProductosRepository?.replaceAll?.(data.products || []);
        global.MovimientoInventarioRepository?.replaceAll?.(data.movements || []);
        global.StorageManager?.save?.();
    }

    function buildPaidOrder(input = {}) {
        const items = normalizeItems(input.items);
        if (!items.length) throw new Error('La cuenta está vacía.');
        const now = new Date();
        const payment = input.payment || {};
        return {
            id: repository().nextOrderId(),
            reservaId: null,
            mesa: String(input.mesa || 'Mostrador'),
            sucursal: String(input.sucursal || 'plazaviva'),
            items,
            subtotal: round(payment.subtotal),
            impuestos: round(payment.tax),
            descuento: round(payment.discount),
            descuentoPorcentaje: Number(payment.pct || 0),
            invitacion: round(payment.invitation),
            total: round(payment.total),
            propina: round(payment.tip),
            totalCobrado: round(payment.totalCobrado),
            metodoPago: String(input.method || 'efectivo'),
            pagos: clone(input.payments || {}),
            divididoEntre: Math.max(1, Math.round(Number(payment.split || 1))),
            estado: 'pagado',
            fecha: now.toLocaleDateString('en-CA'),
            hora: now.toTimeString().slice(0, 5),
            creadaEn: now.toISOString(),
            usuario: String(input.usuario || 'TPV')
        };
    }

    function completePayment(input = {}) {
        const backup = snapshot();
        try {
            if (!global.InventarioService?.consumeOrder) throw new Error('InventarioService no está disponible.');
            if (!global.CajaService?.recordSale || !global.CajaService?.getOpen) throw new Error('CajaService no está disponible.');
            if (!global.TicketService?.validate) throw new Error('TicketService no está disponible.');
            const sucursal = String(input.sucursal || 'plazaviva');
            if (!global.CajaService.getOpen(sucursal)) throw new Error('Debes abrir la caja de la sucursal antes de cobrar.');

            const order = buildPaidOrder(input);
            const ticketValidation = global.TicketService.validate(order);
            if (!ticketValidation?.ok) throw new Error(ticketValidation?.message || 'No se pudo generar el ticket.');
            const inventory = global.InventarioService.consumeOrder(order, { usuario: order.usuario });
            if (!inventory?.ok) throw new Error(inventory?.message || 'No se pudo actualizar el inventario.');

            repository().createOrder(order);
            const cashResult = global.CajaService.recordSale(order);
            if (!cashResult?.ok) throw new Error(cashResult?.message || 'No se pudo registrar la venta en caja.');

            if (input.accountId) repository().closeAccount(input.accountId, order.id, order.creadaEn);
            global.StorageManager?.save?.();
            global.CRMEventBus?.emit?.('tpv:payment-completed', {
                orderId: order.id,
                sucursal: order.sucursal,
                total: order.totalCobrado,
                inventoryWarnings: inventory.warnings || []
            });
            return { ok: true, order, inventoryWarnings: inventory.warnings || [] };
        } catch (error) {
            restore(backup);
            global.CRMEventBus?.emit?.('tpv:payment-failed', { message: error.message || String(error) });
            return { ok: false, message: error.message || 'No se pudo completar el cobro.' };
        }
    }



    function payExistingOrder(orderId, input = {}) {
        const backup = snapshot();
        try {
            const source = repository().getOrderById(orderId);
            if (!source) throw new Error('Comanda no encontrada.');
            if (String(source.estado || '').toLowerCase() === 'pagado') throw new Error('La comanda ya fue cobrada.');
            if (!global.InventarioService?.consumeOrder) throw new Error('InventarioService no está disponible.');
            if (!global.CajaService?.recordSale || !global.CajaService?.getOpen) throw new Error('CajaService no está disponible.');
            if (!global.TicketService?.validate) throw new Error('TicketService no está disponible.');
            const sucursal = String(source.sucursal || input.sucursal || 'plazaviva');
            if (!global.CajaService.getOpen(sucursal)) throw new Error('Debes abrir la caja de la sucursal antes de cobrar.');
            const tip = round(input.tip || 0);
            const total = round(source.total || (Number(source.subtotal || 0) + Number(source.impuestos || 0) - Number(source.descuento || 0)));
            const paid = {
                ...source,
                estado: 'pagado',
                propina: tip,
                totalCobrado: round(total + tip),
                metodoPago: String(input.method || 'efectivo'),
                pagos: clone(input.payments || { [String(input.method || 'efectivo')]: round(total + tip) }),
                fechaCobro: new Date().toLocaleDateString('en-CA'),
                horaCobro: new Date().toTimeString().slice(0, 5),
                cobradaEn: new Date().toISOString(),
                usuario: String(input.usuario || 'KDS')
            };
            const validation = global.TicketService.validate(paid);
            if (!validation?.ok) throw new Error(validation?.message || 'No se pudo generar el ticket.');
            const inventory = global.InventarioService.consumeOrder(paid, { usuario: paid.usuario });
            if (!inventory?.ok) throw new Error(inventory?.message || 'No se pudo actualizar el inventario.');
            repository().updateOrder(paid);
            const cash = global.CajaService.recordSale(paid);
            if (!cash?.ok) throw new Error(cash?.message || 'No se pudo registrar la venta en caja.');
            if (paid.cuentaId) repository().closeAccount(paid.cuentaId, paid.id, paid.cobradaEn);
            global.CRMEventBus?.emit?.('tpv:existing-order-paid', { orderId: paid.id, sucursal: paid.sucursal, total: paid.totalCobrado });
            return { ok: true, order: paid, inventoryWarnings: inventory.warnings || [] };
        } catch (error) {
            restore(backup);
            return { ok: false, message: error.message || 'No se pudo completar el cobro.' };
        }
    }

    global.TPVService = {
        ensureCollections,
        getOpenAccountCount,
        getAvailableTables,
        calculateTotals,
        saveAccount,
        createKitchenOrder,
        completePayment,
        payExistingOrder,
        getAccounts(filters = {}) {
            return repository().getAccounts().filter(account =>
                (!filters.estado || account.estado === filters.estado) &&
                (!filters.sucursal || account.sucursal === filters.sucursal)
            );
        },
        getAccountById(id) { return repository().getAccountById(id); },
        deleteAccount(id) { return repository().deleteAccount(id); },
        getOrders(filters = {}) {
            return repository().getOrders().filter(order =>
                (!filters.estado || order.estado === filters.estado) &&
                (!filters.sucursal || order.sucursal === filters.sucursal)
            );
        },
        getOrderById(id) { return repository().getOrderById(id); }
    };
})(window);
