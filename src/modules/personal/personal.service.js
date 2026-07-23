(function (global) {
    'use strict';
    const puestos = ['Gerente','Encargado de Sala','Hostess','Mesero','Jefe de Cocina','Cocinero','Compras','Almacén','Contabilidad','Marketing','Administración'];
    function normalize(input) {
        return {
            nombre: String(input.nombre || '').trim(),
            apellidos: String(input.apellidos || '').trim(),
            puesto: String(input.puesto || 'Mesero'),
            telefono: String(input.telefono || '').trim(),
            email: String(input.email || '').trim(),
            sucursal: String(input.sucursal || 'plazaviva'),
            fechaIngreso: String(input.fechaIngreso || new Date().toISOString().slice(0,10)),
            activo: input.activo !== false,
            notas: String(input.notas || '').trim()
        };
    }
    function validate(data, id) {
        if (!data.nombre || !data.apellidos) return { ok:false, message:'Nombre y apellidos son obligatorios.' };
        const duplicate = global.PersonalRepository.getAll().some(item => item.id !== id && item.email && data.email && item.email.toLowerCase() === data.email.toLowerCase());
        if (duplicate) return { ok:false, message:'Ya existe un empleado con ese correo.' };
        return { ok:true };
    }
    global.PersonalService = {
        getAll() { return global.PersonalRepository.getAll(); },
        getById(id) { return global.PersonalRepository.getById(id); },
        getPuestos() { return [...puestos]; },
        create(input) {
            const data = normalize(input); const check = validate(data); if (!check.ok) return check;
            const item = { id: global.crypto?.randomUUID?.() || `emp-${Date.now()}-${Math.random().toString(36).slice(2,8)}`, codigo:`EMP-${String(global.PersonalRepository.getAll().length + 1).padStart(5,'0')}`, ...data, creadoEn:new Date().toISOString() };
            global.PersonalRepository.create(item); return { ok:true, empleado:item };
        },
        update(id,input) { const current=this.getById(id); if(!current) return {ok:false,message:'Empleado no encontrado.'}; const data=normalize({...current,...input}); const check=validate(data,id); if(!check.ok)return check; return {ok:true,empleado:global.PersonalRepository.update(id,{...data,modificadoEn:new Date().toISOString()})}; },
        toggle(id) { const current=this.getById(id); if(!current)return {ok:false,message:'Empleado no encontrado.'}; return {ok:true,empleado:global.PersonalRepository.update(id,{activo:!current.activo,modificadoEn:new Date().toISOString()})}; }
    };
})(window);
