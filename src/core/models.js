(function (global) {
    const clone = value => JSON.parse(JSON.stringify(value));
    const now = () => new Date().toISOString();

    function nextId(collection) {
        const ids = (global.CRM_DATA?.[collection] || [])
            .map(item => Number(item.id))
            .filter(Number.isFinite);
        return ids.length ? Math.max(...ids) + 1 : 1;
    }

    function base(collection, input = {}) {
        return {
            id: input.id ?? nextId(collection),
            createdAt: input.createdAt || now(),
            updatedAt: now(),
            ...clone(input)
        };
    }

    const factories = {
        clientes(input = {}) {
            return base('clientes', { activo: true, puntos: 0, gastoTotal: 0, visitas: 0, ...input });
        },
        reservas(input = {}) {
            return base('reservas', { estado: 'pendiente', personas: 1, ...input });
        },
        pedidos(input = {}) {
            return base('pedidos', { estado: 'pendiente', items: [], total: 0, ...input });
        },
        inventario(input = {}) {
            return base('inventario', { stock: 0, stockMinimo: 0, activo: true, ...input });
        },
        mesas(input = {}) {
            return base('mesas', { estado: 'libre', capacidad: 2, ...input });
        }
    };

    global.CRMModels = {
        create(collection, input = {}) {
            const factory = factories[collection] || (value => base(collection, value));
            const entity = factory(input);
            global.CRMValidation?.assert(collection, entity);
            return entity;
        },
        update(collection, current, patch = {}) {
            const entity = { ...clone(current), ...clone(patch), id: current.id, updatedAt: now() };
            global.CRMValidation?.assert(collection, entity);
            return entity;
        },
        clone
    };
})(window);
