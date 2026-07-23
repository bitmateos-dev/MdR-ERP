(function (global) {
    'use strict';

    function readAll() {
        return global.ProveedorRepository?.getAll?.() || [];
    }

    function saveAll(items) {
        global.ProveedorRepository?.replaceAll?.(items);
    }

    function generateCode(items) {
        const maximum = items.reduce((max, item) => {
            const value = Number(String(item.codigo || '').replace(/\D/g, ''));
            return Number.isFinite(value) ? Math.max(max, value) : max;
        }, 0);
        return `PR-${String(maximum + 1).padStart(4, '0')}`;
    }

    function normalize(input) {
        const rfc = String(input.rfc || input.cif || '').trim().toUpperCase();
        return {
            nombreComercial: String(input.nombreComercial || '').trim(),
            razonSocial: String(input.razonSocial || '').trim(),
            rfc,
            cif: rfc,
            contacto: String(input.contacto || '').trim(),
            telefono: String(input.telefono || '').trim(),
            email: String(input.email || '').trim().toLowerCase(),
            direccion: String(input.direccion || '').trim(),
            codigoPostal: String(input.codigoPostal || '').trim(),
            poblacion: String(input.poblacion || '').trim(),
            provincia: String(input.provincia || '').trim(),
            formaPago: String(input.formaPago || 'Contado'),
            diasSuministro: Math.max(0, Number(input.diasSuministro || 0)),
            estado: input.estado === 'inactivo' ? 'inactivo' : 'activo',
            observaciones: String(input.observaciones || '').trim()
        };
    }

    function validate(data, currentId = null) {
        if (!data.nombreComercial) return { ok: false, message: 'El nombre comercial es obligatorio.' };
        if (!data.rfc) return { ok: false, message: 'El RFC es obligatorio.' };
        const duplicate = readAll().some((item) =>
            String(item.rfc || item.cif || '').toUpperCase() === data.rfc && item.id !== currentId
        );
        if (duplicate) return { ok: false, message: 'Ya existe un proveedor con ese RFC.' };
        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            return { ok: false, message: 'El correo electrónico no es válido.' };
        }
        return { ok: true };
    }

    global.ProveedorService = {
        getAll: readAll,
        getById(id) {
            return readAll().find((item) => String(item.id) === String(id)) || null;
        },
        create(input) {
            const items = readAll();
            const data = normalize(input);
            const validation = validate(data);
            if (!validation.ok) return validation;
            const proveedor = {
                id: global.crypto?.randomUUID?.() || `proveedor-${Date.now()}-${Math.random().toString(16).slice(2)}`,
                codigo: generateCode(items),
                ...data,
                fechaAlta: new Date().toISOString(),
                fechaModificacion: null
            };
            items.push(proveedor);
            saveAll(items);
            return { ok: true, proveedor };
        },
        update(id, input) {
            const items = readAll();
            const index = items.findIndex((item) => String(item.id) === String(id));
            if (index < 0) return { ok: false, message: 'No se ha encontrado el proveedor.' };
            const data = normalize(input);
            const validation = validate(data, items[index].id);
            if (!validation.ok) return validation;
            items[index] = { ...items[index], ...data, fechaModificacion: new Date().toISOString() };
            saveAll(items);
            return { ok: true, proveedor: items[index] };
        },
        remove(id) {
            const items = readAll();
            const filtered = items.filter((item) => String(item.id) !== String(id));
            if (filtered.length === items.length) return { ok: false, message: 'No se ha encontrado el proveedor.' };
            saveAll(filtered);
            return { ok: true };
        },
        toggle(id) {
            const item = this.getById(id);
            if (!item) return { ok: false, message: 'No se ha encontrado el proveedor.' };
            return this.update(item.id, { ...item, estado: item.estado === 'activo' ? 'inactivo' : 'activo' });
        }
    };
})(window);
