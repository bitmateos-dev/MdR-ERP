(function (global) {
    'use strict';

    const FAMILIAS = [
        ['CAR', 'Carnes'], ['PES', 'Pescados'], ['MAR', 'Mariscos'],
        ['VER', 'Verduras'], ['FRU', 'Frutas'], ['LAC', 'Lácteos'],
        ['EMB', 'Embutidos'], ['CON', 'Congelados'], ['BEB', 'Bebidas'],
        ['VIN', 'Vinos'], ['CER', 'Cervezas'], ['REF', 'Refrescos'],
        ['CAF', 'Café e infusiones'], ['PAN', 'Panadería'], ['REP', 'Repostería'],
        ['CNS', 'Conservas'], ['ESP', 'Especias'], ['ACE', 'Aceites y vinagres'],
        ['LIM', 'Limpieza'], ['CSM', 'Consumibles'], ['OFI', 'Material de oficina'],
        ['OTR', 'Otros']
    ].map(([codigo, nombre]) => ({ codigo, nombre }));

    const UNIDADES = ['kg', 'g', 'l', 'ml', 'pieza', 'unidad', 'caja', 'paquete', 'botella', 'costal', 'bulto', 'saco'];
    const TIPOS_USO = ['ingrediente', 'venta_directa', 'consumible', 'servicio'];
    const IVAS_MEXICO = [0, 8, 16];

    function number(value, fallback = 0) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    }

    global.ProductosModel = {
        familias: FAMILIAS,
        unidades: UNIDADES,
        tiposUso: TIPOS_USO,
        ivas: IVAS_MEXICO,
        normalize(input = {}) {
            const unidadCompra = String(input.unidadCompra || input.unidad || 'unidad').trim();
            const unidadConsumo = String(input.unidadConsumo || input.unidad || 'unidad').trim();
            return {
                nombre: String(input.nombre || '').trim(),
                descripcion: String(input.descripcion || '').trim(),
                familiaCodigo: String(input.familiaCodigo || 'OTR').trim(),
                subfamilia: String(input.subfamilia || '').trim(),
                marca: String(input.marca || '').trim(),
                codigoBarras: String(input.codigoBarras || '').trim(),
                unidad: unidadConsumo,
                unidadCompra,
                unidadConsumo,
                factorConversion: Math.max(number(input.factorConversion, 1), 0.000001),
                iva: number(input.iva, 16),
                precioCompra: Math.max(number(input.precioCompra), 0),
                costeMedio: Math.max(number(input.costeMedio ?? input.precioCompra), 0),
                proveedorPrincipalId: String(input.proveedorPrincipalId || '').trim(),
                proveedorPrincipalNombre: String(input.proveedorPrincipalNombre || '').trim(),
                referenciaProveedor: String(input.referenciaProveedor || '').trim(),
                stockActual: Math.max(number(input.stockActual), 0),
                stockMinimo: Math.max(number(input.stockMinimo), 0),
                stockMaximo: Math.max(number(input.stockMaximo), 0),
                puntoReposicion: Math.max(number(input.puntoReposicion ?? input.stockMinimo), 0),
                ubicacion: String(input.ubicacion || '').trim(),
                controlaLotes: Boolean(input.controlaLotes),
                controlaCaducidad: Boolean(input.controlaCaducidad),
                tipoUso: String(input.tipoUso || 'ingrediente').trim(),
                activo: input.activo !== false,
                observaciones: String(input.observaciones || '').trim()
            };
        }
    };
})(window);
