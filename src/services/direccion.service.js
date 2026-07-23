(function (global) {
    'use strict';

    const STORAGE_KEY = 'mdr_direccion_tasks_v1';
    const array = (value) => Array.isArray(value) ? value : [];
    const number = (value) => Number(value || 0);
    const normalize = (value) => String(value || '').trim().toLowerCase();

    function loadTasks() {
        try {
            const stored = global.CRMStorage.get(STORAGE_KEY, []);
            return array(stored);
        } catch (error) {
            console.warn('[MdR Dirección] No se pudieron leer las tareas.', error);
            return [];
        }
    }

    function saveTasks(tasks) {
        global.CRMStorage.set(STORAGE_KEY, array(tasks));
        global.CRMEventBus?.emit('direccion:tasks-updated', { tasks: array(tasks) });
    }

    function createTask(input = {}) {
        const title = String(input.title || '').trim();
        if (!title) throw new Error('La tarea necesita un título.');
        const tasks = loadTasks();
        const task = {
            id: `DIR-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title,
            priority: ['alta', 'media', 'baja'].includes(normalize(input.priority)) ? normalize(input.priority) : 'media',
            module: String(input.module || 'direccion'),
            done: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };
        tasks.unshift(task);
        saveTasks(tasks);
        return task;
    }

    function toggleTask(id) {
        const tasks = loadTasks();
        const task = tasks.find((item) => item.id === id);
        if (!task) return null;
        task.done = !task.done;
        task.completedAt = task.done ? new Date().toISOString() : null;
        saveTasks(tasks);
        return task;
    }

    function removeTask(id) {
        const tasks = loadTasks().filter((item) => item.id !== id);
        saveTasks(tasks);
        return tasks;
    }

    function getOperationalAlerts(kpi) {
        const alerts = [];
        if (kpi.criticalStock.length) {
            alerts.push({
                id: 'stock-critical', severity: 'critical', icon: 'fa-box-open', module: 'inventario',
                title: `${kpi.criticalStock.length} producto(s) en stock crítico`,
                detail: kpi.criticalStock.slice(0, 3).map((item) => item.nombre).filter(Boolean).join(', ') || 'Revisar inventario.'
            });
        }
        if (kpi.outOfStock?.length) {
            alerts.push({
                id: 'stock-zero', severity: 'critical', icon: 'fa-ban', module: 'inventario',
                title: `${kpi.outOfStock.length} producto(s) agotado(s)`,
                detail: 'Puede afectar al servicio y a la disponibilidad de platos.'
            });
        }
        if (kpi.pendingOrders.length) {
            alerts.push({
                id: 'pending-orders', severity: 'warning', icon: 'fa-truck-fast', module: 'pedidos-compra',
                title: `${kpi.pendingOrders.length} pedido(s) de compra pendiente(s)`,
                detail: 'Comprobar fechas de entrega y recepciones parciales.'
            });
        }
        if (kpi.lowMarginDishes?.length) {
            alerts.push({
                id: 'low-margin', severity: 'warning', icon: 'fa-percent', module: 'rentabilidad',
                title: `${kpi.lowMarginDishes.length} plato(s) por debajo del margen objetivo`,
                detail: 'Revisar precio, receta o coste de ingredientes.'
            });
        }
        if (!kpi.salesTodayCount) {
            alerts.push({
                id: 'no-sales', severity: 'info', icon: 'fa-receipt', module: 'tpv',
                title: 'Todavía no hay ventas cobradas hoy',
                detail: 'El indicador se actualizará al cerrar los primeros tickets.'
            });
        }
        return alerts;
    }

    function getOpportunities(kpi) {
        const opportunities = [];
        const star = kpi.starDishes?.[0];
        if (star) {
            opportunities.push({
                icon: 'fa-star', module: 'rentabilidad',
                title: `Destacar ${star.nombre}`,
                detail: `Margen teórico ${number(star.margenPorcentaje).toFixed(1)} %. Puede reforzarse su visibilidad en la carta.`
            });
        }
        if (kpi.avgTicket > 0) {
            opportunities.push({
                icon: 'fa-arrow-trend-up', module: 'reportes',
                title: 'Impulsar el ticket promedio',
                detail: `Ticket actual: ${global.CRMSettings?.formatCurrency?.(kpi.avgTicket) || kpi.avgTicket}. Revisar venta sugerida de bebidas y postres.`
            });
        }
        if (kpi.inventoryValue > 0 && kpi.criticalStock.length === 0) {
            opportunities.push({
                icon: 'fa-warehouse', module: 'inventario',
                title: 'Inventario bajo control',
                detail: 'No hay productos por debajo del mínimo. Mantener seguimiento de rotación y mermas.'
            });
        }
        if (!opportunities.length) {
            opportunities.push({
                icon: 'fa-lightbulb', module: 'direccion',
                title: 'Generar más datos operativos',
                detail: 'Registra ventas, reservas, compras y escandallos para obtener recomendaciones más precisas.'
            });
        }
        return opportunities;
    }

    function summary() {
        const kpi = global.MdRKPIService?.snapshot?.() || {};
        return {
            kpi,
            alerts: getOperationalAlerts(kpi),
            opportunities: getOpportunities(kpi),
            tasks: loadTasks()
        };
    }

    global.MdRDireccionService = Object.freeze({
        summary,
        loadTasks,
        createTask,
        toggleTask,
        removeTask
    });
})(window);
