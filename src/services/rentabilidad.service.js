(function (global) {
    'use strict';

    const array = (value) => Array.isArray(value) ? value : [];
    const number = (value) => Number(value || 0);
    const normalize = (value) => String(value || '').trim().toLowerCase();
    const round = (value, decimals = 2) => Number(number(value).toFixed(decimals));

    function dishes() {
        return global.PlatosService?.getAll?.() || [];
    }

    function paidSales() {
        return array(global.CRM_DATA?.pedidos).filter((sale) => normalize(sale.estado) === 'pagado');
    }

    function parseDate(value) {
        const date = value ? new Date(value) : null;
        return date && !Number.isNaN(date.getTime()) ? date : null;
    }

    function withinPeriod(sale, days) {
        if (!days || days === 'all') return true;
        const date = parseDate(sale.fecha || sale.fechaPago || sale.createdAt);
        if (!date) return false;
        const threshold = new Date();
        threshold.setHours(0, 0, 0, 0);
        threshold.setDate(threshold.getDate() - Math.max(0, Number(days) - 1));
        return date >= threshold;
    }

    function saleLines(sale) {
        return array(sale.items || sale.lineas || sale.productos || sale.detalles);
    }

    function findDish(line, catalog) {
        const id = line.platoId || line.productoId || line.menuId || line.idProducto;
        if (id) {
            const byId = catalog.find((item) => item.id === id);
            if (byId) return byId;
        }
        const name = normalize(line.nombre || line.producto || line.descripcion);
        return name ? catalog.find((item) => normalize(item.nombre) === name) : null;
    }

    function theoretical() {
        const catalog = dishes().filter((item) => item.activo !== false);
        const active = catalog.length;
        const avgMargin = active ? catalog.reduce((sum, item) => sum + number(item.margenPorcentaje), 0) / active : 0;
        const avgFoodCost = active ? catalog.reduce((sum, item) => sum + number(item.foodCostPorcentaje), 0) / active : 0;
        const lowMargin = catalog.filter((item) => number(item.margenPorcentaje) < 55);
        const stars = [...catalog].sort((a, b) => number(b.beneficioBruto) - number(a.beneficioBruto)).slice(0, 3);
        const byFamily = new Map();
        catalog.forEach((item) => {
            const family = item.familia || 'Sin familia';
            const current = byFamily.get(family) || { familia: family, platos: 0, margenAcumulado: 0, foodCostAcumulado: 0, beneficioUnitario: 0 };
            current.platos += 1;
            current.margenAcumulado += number(item.margenPorcentaje);
            current.foodCostAcumulado += number(item.foodCostPorcentaje);
            current.beneficioUnitario += number(item.beneficioBruto);
            byFamily.set(family, current);
        });
        return {
            active,
            avgMargin: round(avgMargin),
            avgFoodCost: round(avgFoodCost),
            lowMargin,
            stars,
            families: [...byFamily.values()].map((item) => ({
                familia: item.familia,
                platos: item.platos,
                margenMedio: round(item.margenAcumulado / item.platos),
                foodCostMedio: round(item.foodCostAcumulado / item.platos),
                beneficioUnitario: round(item.beneficioUnitario)
            })).sort((a, b) => b.margenMedio - a.margenMedio)
        };
    }

    function historical(options = {}) {
        const catalog = dishes();
        const byDish = new Map();
        let revenue = 0;
        let cost = 0;
        let units = 0;
        const days = options.days ?? 'all';

        paidSales().filter((sale) => withinPeriod(sale, days)).forEach((sale) => {
            saleLines(sale).forEach((line) => {
                const dish = findDish(line, catalog);
                if (!dish) return;
                const qty = Math.max(0, number(line.cantidad || line.qty || 1));
                const lineRevenue = number(line.total || line.subtotal || (number(line.precio || line.precioUnitario || dish.precioVenta) * qty));
                const lineCost = number(line.costeUnitarioGuardado || line.costeUnitario || dish.costePorRacion) * qty;
                revenue += lineRevenue;
                cost += lineCost;
                units += qty;
                const current = byDish.get(dish.id) || {
                    id: dish.id,
                    codigo: dish.codigo,
                    nombre: dish.nombre,
                    familia: dish.familia || 'Sin familia',
                    precioVenta: number(dish.precioVenta),
                    margenTeorico: number(dish.margenPorcentaje),
                    foodCostTeorico: number(dish.foodCostPorcentaje),
                    unidades: 0,
                    ventas: 0,
                    coste: 0,
                    beneficio: 0,
                    margenReal: 0
                };
                current.unidades += qty;
                current.ventas += lineRevenue;
                current.coste += lineCost;
                current.beneficio = current.ventas - current.coste;
                current.margenReal = current.ventas > 0 ? (current.beneficio / current.ventas) * 100 : 0;
                byDish.set(dish.id, current);
            });
        });

        const margin = revenue > 0 ? ((revenue - cost) / revenue) * 100 : 0;
        return {
            days,
            revenue: round(revenue),
            cost: round(cost),
            grossProfit: round(revenue - cost),
            margin: round(margin),
            foodCost: round(revenue > 0 ? (cost / revenue) * 100 : 0),
            units: round(units, 3),
            dishes: [...byDish.values()].map((item) => ({
                ...item,
                ventas: round(item.ventas),
                coste: round(item.coste),
                beneficio: round(item.beneficio),
                margenReal: round(item.margenReal),
                unidades: round(item.unidades, 3)
            })).sort((a, b) => b.beneficio - a.beneficio)
        };
    }

    function median(values) {
        const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
        if (!sorted.length) return 0;
        const middle = Math.floor(sorted.length / 2);
        return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
    }

    function menuEngineering(options = {}) {
        const theoreticalData = theoretical();
        const historicalData = historical(options);
        const salesMap = new Map(historicalData.dishes.map((item) => [item.id, item]));
        const catalog = dishes().filter((item) => item.activo !== false);
        const popularityThreshold = median(historicalData.dishes.map((item) => number(item.unidades)));
        const marginThreshold = theoreticalData.avgMargin || 0;

        const items = catalog.map((dish) => {
            const sales = salesMap.get(dish.id) || { unidades: 0, ventas: 0, coste: 0, beneficio: 0, margenReal: 0 };
            const highPopularity = number(sales.unidades) >= popularityThreshold && number(sales.unidades) > 0;
            const highMargin = number(dish.margenPorcentaje) >= marginThreshold;
            let category = 'perro';
            if (highPopularity && highMargin) category = 'estrella';
            else if (highPopularity && !highMargin) category = 'caballo';
            else if (!highPopularity && highMargin) category = 'puzzle';
            return {
                id: dish.id,
                codigo: dish.codigo,
                nombre: dish.nombre,
                familia: dish.familia || 'Sin familia',
                unidades: number(sales.unidades),
                ventas: number(sales.ventas),
                beneficio: number(sales.beneficio),
                margen: number(dish.margenPorcentaje),
                foodCost: number(dish.foodCostPorcentaje),
                category
            };
        });

        const groups = { estrella: [], caballo: [], puzzle: [], perro: [] };
        items.forEach((item) => groups[item.category].push(item));
        Object.values(groups).forEach((list) => list.sort((a, b) => b.beneficio - a.beneficio));

        return {
            days: options.days ?? 'all',
            popularityThreshold: round(popularityThreshold, 3),
            marginThreshold: round(marginThreshold),
            items,
            groups,
            counts: Object.fromEntries(Object.entries(groups).map(([key, list]) => [key, list.length]))
        };
    }

    function recommendations(options = {}) {
        const engineering = menuEngineering(options);
        const result = [];
        engineering.groups.estrella.slice(0, 2).forEach((item) => result.push({
            level: 'success',
            title: `Potenciar ${item.nombre}`,
            detail: `Es una Estrella: combina alta popularidad y margen de ${round(item.margen)}%.`,
            action: 'Mantener calidad, disponibilidad y visibilidad en carta.'
        }));
        engineering.groups.caballo.slice(0, 2).forEach((item) => result.push({
            level: 'warning',
            title: `Revisar margen de ${item.nombre}`,
            detail: `Se vende bien, pero su margen es ${round(item.margen)}%.`,
            action: 'Revisar escandallo, proveedor, porción o precio de venta.'
        }));
        engineering.groups.puzzle.slice(0, 2).forEach((item) => result.push({
            level: 'info',
            title: `Promocionar ${item.nombre}`,
            detail: `Tiene buen margen (${round(item.margen)}%) pero poca rotación.`,
            action: 'Destacarlo en carta o reforzar la venta sugerida.'
        }));
        engineering.groups.perro.slice(0, 2).forEach((item) => result.push({
            level: 'danger',
            title: `Analizar ${item.nombre}`,
            detail: `Combina poca venta con margen de ${round(item.margen)}%.`,
            action: 'Reformular, reposicionar o valorar su retirada.'
        }));
        if (!result.length) result.push({ level: 'info', title: 'Faltan datos de ventas', detail: 'Registra ventas pagadas vinculadas a platos.', action: 'Usa TPV con los platos del Maestro de Platos.' });
        return result;
    }

    function snapshot(options = {}) {
        const theoreticalData = theoretical();
        const historicalData = historical(options);
        const engineering = menuEngineering(options);
        return {
            generatedAt: new Date().toISOString(),
            theoretical: theoreticalData,
            historical: historicalData,
            engineering,
            recommendations: recommendations(options)
        };
    }

    global.MdRRentabilidadService = Object.freeze({ snapshot, theoretical, historical, menuEngineering, recommendations });
})(window);
