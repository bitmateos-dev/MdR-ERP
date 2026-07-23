(function (global) {
    'use strict';

    function productosService() {
        if (!global.ProductosService) throw new Error('ProductosService no está disponible.');
        return global.ProductosService;
    }

    function movimientosService() {
        if (!global.MovimientoInventarioService) throw new Error('MovimientoInventarioService no está disponible.');
        return global.MovimientoInventarioService;
    }

    function roundQuantity(value) {
        return Number(Number(value || 0).toFixed(3));
    }

    function stockStatus(product) {
        const stock = Number(product?.stockActual || 0);
        const minimum = Number(product?.stockMinimo || 0);
        if (stock <= 0) return 'critico';
        if (minimum > 0 && stock <= minimum) return 'bajo';
        return 'correcto';
    }

    function normalizeType(type) {
        const allowed = ['entrada', 'salida', 'ajuste', 'merma', 'traspaso', 'reserva', 'liberacion'];
        return allowed.includes(type) ? type : 'ajuste';
    }

    function signedQuantity(type, quantity) {
        const absolute = Math.abs(Number(quantity || 0));
        return ['salida', 'merma', 'reserva'].includes(type) ? -absolute : absolute;
    }

    function productUnit(product) {
        return product?.unidadConsumo || product?.unidad || 'unidad';
    }

    function snapshot() {
        return {
            products: productosService().getAll().map(item => ({ ...item })),
            movements: movimientosService().getAll().map(item => ({ ...item }))
        };
    }

    function restore(data) {
        global.ProductosRepository?.replaceAll?.(data.products || []);
        global.MovimientoInventarioRepository?.replaceAll?.(data.movements || []);
    }

    function registerMovement(input = {}) {
        const product = productosService().getById(input.productoId);
        const type = normalizeType(input.tipo);
        const quantity = Math.abs(Number(input.cantidad || 0));
        const notes = String(input.observaciones || input.motivo || '').trim();

        if (!product) return { ok: false, message: 'Selecciona un producto válido.' };
        if (!Number.isFinite(quantity) || quantity <= 0) return { ok: false, message: 'La cantidad debe ser mayor que cero.' };
        if (!notes) return { ok: false, message: 'Indica el motivo del movimiento.' };

        const previous = roundQuantity(product.stockActual);
        const signed = type === 'ajuste' && Number.isFinite(Number(input.stockObjetivo))
            ? roundQuantity(Number(input.stockObjetivo) - previous)
            : signedQuantity(type, quantity);
        const next = roundQuantity(previous + signed);
        if (next < 0) return { ok: false, message: `Stock insuficiente para ${product.nombre}. Disponible: ${previous} ${productUnit(product)}.` };

        const patch = { stockActual: next };
        if (Number.isFinite(Number(input.precioCompra)) && Number(input.precioCompra) >= 0) {
            patch.precioCompra = Number(input.precioCompra);
        }
        const update = productosService().update(product.id, patch);
        if (!update.ok) return update;

        try {
            const movement = movimientosService().register({
                tipo: type,
                productoId: product.id,
                productoNombre: product.nombre,
                cantidad: signed,
                unidad: productUnit(product),
                stockAnterior: previous,
                stockPosterior: next,
                documento: String(input.documento || (type === 'merma' ? 'MERMA MANUAL' : 'MOVIMIENTO INVENTARIO')),
                documentoId: String(input.documentoId || ''),
                proveedorId: String(input.proveedorId || ''),
                proveedorNombre: String(input.proveedorNombre || ''),
                usuario: String(input.usuario || 'Sistema'),
                sucursal: String(input.sucursal || 'todas'),
                observaciones: notes,
                fecha: input.fecha || new Date().toISOString()
            });

            if (!movement.ok) throw new Error(movement.message || 'No se pudo registrar el movimiento.');
            global.CRMEventBus?.emit?.('inventory:stock-updated', {
                productoId: product.id,
                stockAnterior: previous,
                stockPosterior: next,
                cantidad: signed,
                tipo: type,
                documentoId: String(input.documentoId || '')
            });
            return { ok: true, product: update.producto, movement: movement.movement };
        } catch (error) {
            productosService().update(product.id, { stockActual: previous });
            return { ok: false, message: error.message || 'No se pudo completar el movimiento.' };
        }
    }

    function normalizeText(value) {
        return String(value || '').trim().toLocaleLowerCase('es-MX');
    }

    function findDish(line) {
        const dishes = global.PlatosService?.getAll?.() || [];
        const id = line.platoId || line.menuId || line.idPlato;
        if (id) {
            const byId = dishes.find(dish => String(dish.id) === String(id));
            if (byId) return byId;
        }
        const name = normalizeText(line.plato || line.nombre || line.productoNombre);
        return dishes.find(dish => normalizeText(dish.nombre) === name) || null;
    }

    function buildConsumptionPlan(order) {
        const aggregated = new Map();
        const warnings = [];
        const items = Array.isArray(order?.items) ? order.items : [];

        items.forEach(line => {
            const units = Math.max(0, Number(line.cantidad || 0));
            if (!units) return;
            const dish = findDish(line);
            if (!dish) {
                const saleName = normalizeText(line.plato || line.nombre || line.productoNombre);
                const directProduct = productosService().getAll().find(product =>
                    product.activo !== false &&
                    normalizeText(product.nombre) === saleName &&
                    product.tipoUso === 'venta_directa'
                );
                if (directProduct) {
                    aggregated.set(String(directProduct.id), {
                        productoId: String(directProduct.id),
                        productoNombre: directProduct.nombre,
                        cantidad: roundQuantity(units),
                        platos: [directProduct.nombre]
                    });
                    return;
                }
                warnings.push(`Sin escandallo: ${line.plato || line.nombre || 'línea de venta'}.`);
                return;
            }
            const portions = Math.max(1, Number(dish.raciones || 1));
            (dish.ingredientes || []).forEach(ingredient => {
                const quantity = roundQuantity((Number(ingredient.cantidad || 0) / portions) * units);
                if (quantity <= 0) return;
                const current = aggregated.get(String(ingredient.productoId)) || {
                    productoId: String(ingredient.productoId),
                    productoNombre: ingredient.productoNombre,
                    cantidad: 0,
                    platos: []
                };
                current.cantidad = roundQuantity(current.cantidad + quantity);
                current.platos.push(dish.nombre);
                aggregated.set(current.productoId, current);
            });
        });
        return { lines: [...aggregated.values()], warnings };
    }

    function consumeOrder(order, options = {}) {
        if (!order) return { ok: false, message: 'La venta no es válida.' };
        if (order.inventarioAplicado === true) {
            return { ok: true, alreadyApplied: true, warnings: order.inventarioAdvertencias || [] };
        }

        const plan = buildConsumptionPlan(order);
        const backup = snapshot();
        const movements = [];
        try {
            for (const line of plan.lines) {
                const result = registerMovement({
                    tipo: 'salida',
                    productoId: line.productoId,
                    cantidad: line.cantidad,
                    documento: `VENTA ${order.id || ''}`.trim(),
                    documentoId: String(order.id || ''),
                    usuario: options.usuario || order.usuario || 'TPV',
                    sucursal: order.sucursal || 'todas',
                    observaciones: `Consumo por venta: ${[...new Set(line.platos)].join(', ')}`
                });
                if (!result.ok) throw new Error(result.message);
                movements.push(result.movement);
            }
            order.inventarioAplicado = true;
            order.inventarioAplicadoEn = new Date().toISOString();
            order.inventarioAdvertencias = plan.warnings;
            global.CRMEventBus?.emit?.('inventory:sale-consumed', {
                pedidoId: order.id,
                movimientos: movements.length,
                advertencias: plan.warnings
            });
            return { ok: true, movements, warnings: plan.warnings };
        } catch (error) {
            restore(backup);
            return { ok: false, message: error.message || 'No se pudo descontar el inventario de la venta.', warnings: plan.warnings };
        }
    }

    global.InventarioService = {
        getProducts() { return productosService().getAll(); },
        getProduct(id) { return productosService().getById(id); },
        getFamilies() { return productosService().getFamilies(); },
        getMovements() { return movimientosService().getAll(); },
        getMovementsByProduct(id) { return movimientosService().getByProduct(id); },
        stockStatus,
        getSummary() {
            const active = productosService().getAll().filter(product => product.activo !== false);
            return {
                references: active.length,
                low: active.filter(product => stockStatus(product) === 'bajo').length,
                critical: active.filter(product => stockStatus(product) === 'critico').length,
                value: active.reduce((sum, product) => sum + Number(product.stockActual || 0) * Number(product.precioCompra || 0), 0),
                movements: movimientosService().getAll().length
            };
        },
        registerMovement,
        addStock(productoId, cantidad, options = {}) {
            return registerMovement({ ...options, tipo: 'entrada', productoId, cantidad });
        },
        removeStock(productoId, cantidad, options = {}) {
            return registerMovement({ ...options, tipo: 'salida', productoId, cantidad });
        },
        adjustStock(productoId, stockObjetivo, options = {}) {
            return registerMovement({ ...options, tipo: 'ajuste', productoId, cantidad: Math.abs(Number(stockObjetivo || 0)), stockObjetivo });
        },
        registerWaste(productoId, cantidad, options = {}) {
            return registerMovement({ ...options, tipo: 'merma', productoId, cantidad });
        },
        buildConsumptionPlan,
        consumeOrder
    };

})(window);
