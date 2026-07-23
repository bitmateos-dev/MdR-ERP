(function (global) {
    'use strict';

    function repository() {
        if (!global.PlatosRepository) throw new Error('PlatosRepository no disponible.');
        return global.PlatosRepository;
    }
    function model() {
        if (!global.PlatosModel) throw new Error('PlatosModel no disponible.');
        return global.PlatosModel;
    }
    function products() { return global.ProductosService?.getAll?.() || []; }
    function emit(event, payload) { global.CRMEventBus?.emit?.(event, payload); }

    function generateCode(items) {
        const max = items.reduce((current, item) => {
            const n = Number(String(item.codigo || '').replace(/\D/g, ''));
            return Number.isFinite(n) ? Math.max(current, n) : current;
        }, 0);
        return `PLA-${String(max + 1).padStart(6, '0')}`;
    }

    function productCostPerConsumptionUnit(product) {
        const purchaseCost = Number(product?.costeMedio || product?.precioCompra || 0);
        const factor = Math.max(Number(product?.factorConversion || 1), 0.000001);
        return purchaseCost / factor;
    }

    function refreshIngredientCosts(data) {
        const catalog = products();
        data.ingredientes = data.ingredientes.map(item => {
            const product = catalog.find(p => p.id === item.productoId);
            return product ? {
                ...item,
                productoCodigo: product.codigo,
                productoNombre: product.nombre,
                unidad: product.unidadConsumo || product.unidad || 'unidad',
                costeUnitario: productCostPerConsumptionUnit(product)
            } : item;
        });
        return data;
    }

    function calculate(input) {
        const data = refreshIngredientCosts(model().normalize(input));
        const costeIngredientes = data.ingredientes.reduce((sum, item) => sum + item.cantidad * item.costeUnitario, 0);
        const costeMerma = costeIngredientes * (data.mermaPorcentaje / 100);
        const costeTotalReceta = costeIngredientes + costeMerma + data.consumibles + data.otrosCostes;
        const costePorRacion = costeTotalReceta / data.raciones;
        const precioSinIva = data.precioVenta / (1 + data.ivaVenta / 100);
        const beneficioBruto = precioSinIva - costePorRacion;
        const margenPorcentaje = precioSinIva > 0 ? (beneficioBruto / precioSinIva) * 100 : 0;
        const foodCostPorcentaje = precioSinIva > 0 ? (costePorRacion / precioSinIva) * 100 : 0;
        return {
            data,
            costes: {
                costeIngredientes: Number(costeIngredientes.toFixed(4)),
                costeMerma: Number(costeMerma.toFixed(4)),
                costeTotalReceta: Number(costeTotalReceta.toFixed(4)),
                costePorRacion: Number(costePorRacion.toFixed(4)),
                precioSinIva: Number(precioSinIva.toFixed(4)),
                beneficioBruto: Number(beneficioBruto.toFixed(4)),
                margenPorcentaje: Number(margenPorcentaje.toFixed(2)),
                foodCostPorcentaje: Number(foodCostPorcentaje.toFixed(2))
            }
        };
    }

    function validate(data, currentId = null) {
        if (!data.nombre) return { ok: false, message: 'El nombre del plato es obligatorio.' };
        if (data.precioVenta <= 0) return { ok: false, message: 'El precio de venta debe ser mayor que cero.' };
        if (!data.ingredientes.length) return { ok: false, message: 'Añade al menos un ingrediente al escandallo.' };
        if (data.ingredientes.some(item => item.cantidad <= 0)) return { ok: false, message: 'Todas las cantidades deben ser mayores que cero.' };
        const duplicate = repository().getAll().some(item => item.id !== currentId && String(item.nombre).toLowerCase() === data.nombre.toLowerCase());
        if (duplicate) return { ok: false, message: 'Ya existe un plato con ese nombre.' };
        return { ok: true };
    }

    function hydrated(item) { return item ? { ...item, ...calculate(item).costes } : null; }

    global.PlatosService = {
        getAll() { return repository().getAll().map(hydrated); },
        getById(id) { return hydrated(repository().getById(id)); },
        getFamilies() { return [...model().familias]; },
        getTaxRates() { return [...model().ivas]; },
        getAvailableProducts() {
            return products().filter(product => product.activo && ['ingrediente', 'consumible', 'venta_directa'].includes(product.tipoUso));
        },
        getProductCostPerConsumptionUnit: productCostPerConsumptionUnit,
        calculate,
        create(input) {
            const calculated = calculate(input);
            const validation = validate(calculated.data);
            if (!validation.ok) return validation;
            const now = new Date().toISOString();
            const item = {
                id: global.crypto?.randomUUID?.() || `plato-${Date.now()}`,
                codigo: generateCode(repository().getAll()),
                ...calculated.data,
                ...calculated.costes,
                fechaAlta: now,
                fechaModificacion: null
            };
            repository().create(item);
            global.CRMAudit?.log?.('platos.plato_creado', { id: item.id, codigo: item.codigo });
            emit('recipes:changed', { type: 'created', plato: item });
            return { ok: true, plato: item };
        },
        update(id, input) {
            const current = repository().getById(id);
            if (!current) return { ok: false, message: 'Plato no encontrado.' };
            const calculated = calculate({ ...current, ...input });
            const validation = validate(calculated.data, id);
            if (!validation.ok) return validation;
            const item = repository().update(id, { ...calculated.data, ...calculated.costes, fechaModificacion: new Date().toISOString() });
            global.CRMAudit?.log?.('platos.plato_actualizado', { id });
            emit('recipes:changed', { type: 'updated', plato: item });
            return { ok: true, plato: item };
        },
        toggleActive(id) {
            const current = repository().getById(id);
            if (!current) return { ok: false, message: 'Plato no encontrado.' };
            const plato = repository().update(id, { activo: !current.activo, fechaModificacion: new Date().toISOString() });
            emit('recipes:changed', { type: 'status', plato });
            return { ok: true, plato };
        },
        remove(id) {
            const removed = repository().remove(id);
            if (removed) emit('recipes:changed', { type: 'deleted', id });
            return removed ? { ok: true } : { ok: false, message: 'Plato no encontrado.' };
        },
        search({ text = '', family = '', status = 'todos' } = {}) {
            const query = String(text).trim().toLowerCase();
            return this.getAll().filter(item => {
                const matchesText = !query || [item.codigo, item.nombre, item.descripcion].join(' ').toLowerCase().includes(query);
                const matchesFamily = !family || item.familia === family;
                const matchesStatus = status === 'todos' || (status === 'activo' ? item.activo : !item.activo);
                return matchesText && matchesFamily && matchesStatus;
            });
        },
        getSummary() {
            const items = this.getAll();
            const active = items.filter(item => item.activo);
            return {
                total: items.length,
                activos: active.length,
                margenMedio: active.length ? active.reduce((sum, item) => sum + Number(item.margenPorcentaje || 0), 0) / active.length : 0,
                foodCostMedio: active.length ? active.reduce((sum, item) => sum + Number(item.foodCostPorcentaje || 0), 0) / active.length : 0,
                margenBajo: active.filter(item => Number(item.margenPorcentaje || 0) < 60).length
            };
        }
    };
})(window);
