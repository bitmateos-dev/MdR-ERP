(function (global) {
    'use strict';

    function repository() {
        if (!global.ProductosRepository) throw new Error('ProductosRepository no está disponible.');
        return global.ProductosRepository;
    }

    function model() {
        if (!global.ProductosModel) throw new Error('ProductosModel no está disponible.');
        return global.ProductosModel;
    }

    function familiaByCodigo(codigo) {
        return model().familias.find((familia) => familia.codigo === codigo) || { codigo: 'OTR', nombre: 'Otros' };
    }

    function generateCode(productos, familiaCodigo) {
        const prefix = familiaByCodigo(familiaCodigo).codigo;
        const max = productos.reduce((current, producto) => {
            if (!String(producto.codigo || '').startsWith(`${prefix}-`)) return current;
            const numeric = Number(String(producto.codigo).split('-').pop());
            return Number.isFinite(numeric) ? Math.max(current, numeric) : current;
        }, 0);
        return `${prefix}-${String(max + 1).padStart(6, '0')}`;
    }

    function validate(data, currentId = null) {
        if (!data.nombre) return { ok: false, message: 'El nombre del producto es obligatorio.' };
        if (!model().familias.some((family) => family.codigo === data.familiaCodigo)) return { ok: false, message: 'La familia seleccionada no es válida.' };
        if (!model().unidades.includes(data.unidadCompra) || !model().unidades.includes(data.unidadConsumo)) return { ok: false, message: 'La unidad seleccionada no es válida.' };
        if (!model().ivas.includes(Number(data.iva))) return { ok: false, message: 'El IVA debe ser 0 %, 8 % o 16 %.' };
        if (Number(data.factorConversion) <= 0) return { ok: false, message: 'El factor de conversión debe ser mayor que cero.' };
        if (Number(data.stockMaximo) > 0 && Number(data.stockMinimo) > Number(data.stockMaximo)) return { ok: false, message: 'El stock mínimo no puede superar al stock máximo.' };
        if (Number(data.puntoReposicion) > 0 && Number(data.stockMaximo) > 0 && Number(data.puntoReposicion) > Number(data.stockMaximo)) return { ok: false, message: 'El punto de reposición no puede superar al stock máximo.' };

        const duplicate = repository().getAll().some((producto) =>
            producto.id !== currentId &&
            String(producto.nombre || '').trim().toLowerCase() === data.nombre.toLowerCase() &&
            producto.familiaCodigo === data.familiaCodigo
        );
        if (duplicate) return { ok: false, message: 'Ya existe un producto con ese nombre en la misma familia.' };

        if (data.codigoBarras) {
            const duplicateBarcode = repository().getAll().some((producto) =>
                producto.id !== currentId && String(producto.codigoBarras || '').trim() === data.codigoBarras
            );
            if (duplicateBarcode) return { ok: false, message: 'El código de barras ya está asignado a otro producto.' };
        }
        return { ok: true };
    }

    function recordPriceHistory(existing, nextPrice) {
        const history = [...(existing?.historialPrecios || [])];
        const previous = Number(existing?.precioCompra || 0);
        const next = Number(nextPrice || 0);
        if (!existing || previous !== next) history.push({ precio: next, fecha: new Date().toISOString() });
        return history;
    }

    global.ProductosService = {
        getAll() { return repository().getAll(); },
        getById(id) { return repository().getById(id); },
        getFamilies() { return [...model().familias]; },
        getUnits() { return [...model().unidades]; },
        getUsageTypes() { return [...model().tiposUso]; },
        getTaxRates() { return [...model().ivas]; },
        create(input) {
            const data = model().normalize(input);
            const validation = validate(data);
            if (!validation.ok) return validation;
            const products = repository().getAll();
            const now = new Date().toISOString();
            const product = {
                id: global.crypto?.randomUUID?.() || `producto-${Date.now()}-${Math.random().toString(16).slice(2)}`,
                codigo: generateCode(products, data.familiaCodigo),
                ...data,
                fechaAlta: now,
                fechaModificacion: null,
                historialPrecios: data.precioCompra > 0 ? [{ precio: data.precioCompra, fecha: now }] : []
            };
            repository().create(product);
            global.CRMAudit?.log?.('productos.producto_creado', { id: product.id, codigo: product.codigo });
            global.CRMEventBus?.emit?.('products:changed', { type: 'created', product });
            return { ok: true, producto: product };
        },
        update(id, input) {
            const existing = repository().getById(id);
            if (!existing) return { ok: false, message: 'Producto no encontrado.' };
            const data = model().normalize({ ...existing, ...input });
            const validation = validate(data, id);
            if (!validation.ok) return validation;
            const product = repository().update(id, {
                ...data,
                historialPrecios: recordPriceHistory(existing, data.precioCompra),
                fechaModificacion: new Date().toISOString()
            });
            global.CRMAudit?.log?.('productos.producto_actualizado', { id });
            global.CRMEventBus?.emit?.('products:changed', { type: 'updated', product });
            return { ok: true, producto: product };
        },
        toggleActive(id) {
            const existing = repository().getById(id);
            if (!existing) return { ok: false, message: 'Producto no encontrado.' };
            const product = repository().update(id, { activo: !existing.activo, fechaModificacion: new Date().toISOString() });
            global.CRMAudit?.log?.('productos.estado_actualizado', { id, activo: product.activo });
            global.CRMEventBus?.emit?.('products:changed', { type: 'status', product });
            return { ok: true, producto: product };
        },
        search({ text = '', family = '', providerId = '', status = 'todos' } = {}) {
            const query = String(text).trim().toLowerCase();
            return repository().getAll().filter((producto) => {
                const matchesText = !query || [producto.codigo, producto.codigoBarras, producto.nombre, producto.marca, producto.descripcion, producto.subfamilia, producto.ubicacion]
                    .join(' ').toLowerCase().includes(query);
                const matchesFamily = !family || producto.familiaCodigo === family;
                const matchesProvider = !providerId || producto.proveedorPrincipalId === providerId;
                const matchesStatus = status === 'todos' || (status === 'activo' ? producto.activo : !producto.activo);
                return matchesText && matchesFamily && matchesProvider && matchesStatus;
            }).sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es'));
        },
        familyName(code) { return familiaByCodigo(code).nombre; }
    };
})(window);
