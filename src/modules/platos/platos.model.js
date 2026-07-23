(function (global) {
    'use strict';

    const FAMILIAS = ['Entrantes', 'Ensaladas', 'Carnes', 'Pescados', 'Arroces', 'Pastas', 'Postres', 'Bebidas', 'Menús', 'Otros'];
    const IVAS_MEXICO = [0, 8, 16];

    function number(value, fallback = 0) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    }

    global.PlatosModel = {
        familias: FAMILIAS,
        ivas: IVAS_MEXICO,
        normalize(input = {}) {
            const iva = number(input.ivaVenta, 16);
            return {
                nombre: String(input.nombre || '').trim(),
                familia: String(input.familia || 'Otros').trim(),
                descripcion: String(input.descripcion || '').trim(),
                precioVenta: Math.max(0, number(input.precioVenta)),
                ivaVenta: IVAS_MEXICO.includes(iva) ? iva : 16,
                consumibles: Math.max(0, number(input.consumibles)),
                mermaPorcentaje: Math.max(0, Math.min(100, number(input.mermaPorcentaje))),
                otrosCostes: Math.max(0, number(input.otrosCostes)),
                raciones: Math.max(1, Math.floor(number(input.raciones, 1))),
                activo: input.activo !== false,
                ingredientes: (Array.isArray(input.ingredientes) ? input.ingredientes : []).map(item => ({
                    id: String(item.id || global.crypto?.randomUUID?.() || `ing-${Date.now()}-${Math.random()}`),
                    productoId: String(item.productoId || ''),
                    productoCodigo: String(item.productoCodigo || ''),
                    productoNombre: String(item.productoNombre || '').trim(),
                    cantidad: Math.max(0, number(item.cantidad)),
                    unidad: String(item.unidad || 'unidad'),
                    costeUnitario: Math.max(0, number(item.costeUnitario))
                })).filter(item => item.productoId && item.cantidad > 0)
            };
        }
    };
})(window);
