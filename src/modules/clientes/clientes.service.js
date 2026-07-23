(function (global) {
    'use strict';

    function text(value) {
        return String(value ?? '').trim();
    }

    function normalize(input, current = {}) {
        return {
            nombre: text(input.nombre),
            telefono: text(input.telefono),
            email: text(input.email),
            tipo: ['Nuevo', 'Regular', 'VIP'].includes(input.tipo) ? input.tipo : 'Nuevo',
            cumpleanos: text(input.cumpleanos),
            preferencias: text(input.preferencias),
            alergias: text(input.alergias),
            notas: text(input.notas),
            visitas: Number.isFinite(Number(input.visitas)) ? Number(input.visitas) : Number(current.visitas || 0),
            gastoTotal: Number.isFinite(Number(input.gastoTotal)) ? Number(input.gastoTotal) : Number(current.gastoTotal || 0),
            ultimaVisita: text(input.ultimaVisita || current.ultimaVisita),
            sucursalFavorita: text(input.sucursalFavorita || current.sucursalFavorita || 'plazaviva'),
            rating: Number.isFinite(Number(input.rating)) ? Number(input.rating) : Number(current.rating || 5),
            historialNotas: Array.isArray(current.historialNotas) ? current.historialNotas : []
        };
    }

    function validate(data, id = null) {
        if (!data.nombre) return { ok: false, message: 'El nombre es obligatorio.' };
        if (!data.telefono) return { ok: false, message: 'El teléfono es obligatorio.' };
        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            return { ok: false, message: 'El correo electrónico no es válido.' };
        }
        const duplicate = global.ClientesRepository.getAll().some((item) =>
            Number(item.id) !== Number(id)
            && data.email
            && item.email
            && String(item.email).toLowerCase() === data.email.toLowerCase()
        );
        if (duplicate) return { ok: false, message: 'Ya existe un cliente con ese correo.' };
        return { ok: true };
    }

    global.ClientesService = {
        getAll() {
            return global.ClientesRepository.getAll();
        },
        getById(id) {
            return global.ClientesRepository.getById(id);
        },
        create(input) {
            const data = normalize(input);
            const check = validate(data);
            if (!check.ok) return check;
            const ids = this.getAll().map((item) => Number(item.id)).filter(Number.isFinite);
            const item = {
                id: (ids.length ? Math.max(...ids) : 0) + 1,
                ...data,
                creadoEn: new Date().toISOString()
            };
            global.ClientesRepository.create(item);
            return { ok: true, cliente: item };
        },
        update(id, input) {
            const current = this.getById(id);
            if (!current) return { ok: false, message: 'Cliente no encontrado.' };
            const data = normalize(input, current);
            const check = validate(data, id);
            if (!check.ok) return check;
            const cliente = global.ClientesRepository.update(id, {
                ...data,
                modificadoEn: new Date().toISOString()
            });
            return { ok: true, cliente };
        },
        remove(id) {
            return global.ClientesRepository.remove(id)
                ? { ok: true }
                : { ok: false, message: 'Cliente no encontrado.' };
        }
    };
})(window);
