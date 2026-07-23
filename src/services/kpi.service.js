(function (global) {
    'use strict';

    const todayISO = () => new Date().toISOString().slice(0, 10);
    const array = (value) => Array.isArray(value) ? value : [];
    const number = (value) => Number(value || 0);
    const normalize = (value) => String(value || '').trim().toLowerCase();

    function paidSales() {
        return array(global.CRM_DATA?.pedidos).filter((sale) => normalize(sale.estado) === 'pagado');
    }

    function salesToday() {
        const today = todayISO();
        return paidSales().filter((sale) => String(sale.fecha || '').slice(0, 10) === today);
    }

    function reservationsToday() {
        const today = todayISO();
        return array(global.CRM_DATA?.reservas).filter((reservation) => String(reservation.fecha || '').slice(0, 10) === today);
    }

    function products() {
        return global.ProductoService?.getAll?.() || [];
    }

    function purchaseOrders() {
        return global.PedidoService?.getAll?.() || [];
    }

    function inventoryValue() {
        return products().reduce((sum, product) => {
            const cost = number(product.precioCompra ?? product.ultimoPrecio ?? product.costeMedio);
            return sum + number(product.stockActual) * cost;
        }, 0);
    }

    function stockCritical() {
        return products().filter((product) => number(product.stockActual) <= number(product.stockMinimo));
    }

    function outOfStock() {
        return products().filter((product) => number(product.stockActual) <= 0);
    }

    function pendingOrders() {
        return purchaseOrders().filter((order) => !['recibido', 'cerrado', 'cancelado'].includes(normalize(order.estado)));
    }

    function snapshot() {
        const sales = salesToday();
        const reservations = reservationsToday();
        const revenue = sales.reduce((sum, sale) => sum + number(sale.total), 0);
        const tips = sales.reduce((sum, sale) => sum + number(sale.propina), 0);
        const guests = reservations.reduce((sum, reservation) => sum + number(reservation.personas || reservation.comensales), 0);
        const avgTicket = sales.length ? revenue / sales.length : 0;
        const critical = stockCritical();
        const exhausted = outOfStock();
        const orders = pendingOrders();
        const profitability = global.MdRRentabilidadService?.snapshot?.() || { theoretical:{active:0,avgMargin:0,avgFoodCost:0,lowMargin:[],stars:[]}, historical:{revenue:0,cost:0,grossProfit:0,margin:0,units:0,dishes:[]} };

        let health = 100;
        health -= Math.min(critical.length * 6, 30);
        health -= Math.min(orders.length * 3, 18);
        if (!sales.length) health -= 4;
        health -= Math.min((profitability.theoretical.lowMargin?.length || 0) * 4, 16);
        health = Math.max(0, Math.round(health));

        return {
            generatedAt: new Date().toISOString(),
            revenue,
            salesTodayCount: sales.length,
            tips,
            tickets: sales.length,
            avgTicket,
            reservations: reservations.length,
            expectedGuests: guests,
            inventoryValue: inventoryValue(),
            criticalStock: critical,
            outOfStock: exhausted,
            pendingOrders: orders,
            profitability,
            grossProfit: profitability.historical.grossProfit,
            foodCost: profitability.theoretical.avgFoodCost,
            avgMargin: profitability.theoretical.avgMargin,
            lowMarginDishes: profitability.theoretical.lowMargin || [],
            starDishes: profitability.theoretical.stars || [],
            health
        };
    }

    global.MdRKPIService = Object.freeze({
        snapshot,
        salesToday,
        reservationsToday,
        stockCritical,
        outOfStock,
        pendingOrders,
        inventoryValue
    });
})(window);
