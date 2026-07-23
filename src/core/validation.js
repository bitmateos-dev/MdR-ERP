(function (global) {
    const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

    const rules = {
        required(value) {
            return value !== undefined && value !== null && String(value).trim() !== '';
        },
        email(value) {
            return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value));
        },
        number(value) {
            return value === '' || value === null || value === undefined || Number.isFinite(Number(value));
        },
        nonNegative(value) {
            return rules.number(value) && (value === '' || value === null || value === undefined || Number(value) >= 0);
        },
        date(value) {
            return !value || !Number.isNaN(Date.parse(value));
        }
    };

    const schemas = {
        clientes: {
            nombre: [['required', 'El nombre es obligatorio.']],
            email: [['email', 'El correo electrónico no es válido.']],
            gastoTotal: [['nonNegative', 'El gasto total no puede ser negativo.']]
        },
        reservas: {
            fecha: [['required', 'La fecha es obligatoria.'], ['date', 'La fecha no es válida.']],
            hora: [['required', 'La hora es obligatoria.']],
            personas: [['nonNegative', 'El número de personas no es válido.']]
        },
        pedidos: {
            total: [['nonNegative', 'El total no puede ser negativo.']]
        },
        inventario: {
            nombre: [['required', 'El nombre del producto es obligatorio.']],
            stock: [['nonNegative', 'El stock no puede ser negativo.']],
            stockMinimo: [['nonNegative', 'El stock mínimo no puede ser negativo.']]
        },
        mesas: {
            numero: [['required', 'El número de mesa es obligatorio.']],
            capacidad: [['nonNegative', 'La capacidad no es válida.']]
        }
    };

    global.CRMValidation = {
        rules,
        schemas,
        validate(collection, entity, customSchema = null) {
            if (!isObject(entity)) return { valid: false, errors: { _entity: 'La entidad debe ser un objeto.' } };
            const schema = customSchema || schemas[collection] || {};
            const errors = {};
            Object.entries(schema).forEach(([field, checks]) => {
                for (const [ruleName, message] of checks) {
                    const rule = rules[ruleName];
                    if (rule && !rule(entity[field])) {
                        errors[field] = message;
                        break;
                    }
                }
            });
            return { valid: Object.keys(errors).length === 0, errors };
        },
        assert(collection, entity, customSchema = null) {
            const result = this.validate(collection, entity, customSchema);
            if (!result.valid) {
                const error = new Error(Object.values(result.errors)[0] || 'Datos no válidos.');
                error.name = 'ValidationError';
                error.details = result.errors;
                throw error;
            }
            return entity;
        }
    };
})(window);
