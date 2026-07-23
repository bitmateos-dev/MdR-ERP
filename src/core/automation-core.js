(function (global) {
    const bus = global.CRMEventBus;
    if (!bus) return;
    const onceKey = '__CRM_CORE_AUTOMATIONS_BOUND__';
    if (global[onceKey]) return; global[onceKey] = true;

    bus.on('inventory:adjusted', ({ item }) => {
        const stock = Number(item?.stock || 0), minimum = Number(item?.stockMinimo || item?.minimo || 0);
        if (stock <= 0) global.CRMNotifications?.push(`${item?.producto || item?.nombre || 'Producto'} está agotado`, 'critical', { entity: 'inventario', id: item?.id });
        else if (stock <= minimum) global.CRMNotifications?.push(`Stock bajo: ${item?.producto || item?.nombre || 'Producto'} (${stock})`, 'warning', { entity: 'inventario', id: item?.id });
    });
    bus.on('sale:closed', ticket => global.CRMNotifications?.push(`Ticket cobrado: ${Number(ticket?.total || 0).toLocaleString('es-MX', { style:'currency', currency:'MXN' })}`, 'success', { ticketId: ticket?.id }));
    bus.on('permission:denied', ({ action }) => global.CRMNotifications?.push(`Acción no permitida: ${action}`, 'warning'));
    bus.on('module:error', ({ name }) => global.CRMNotifications?.push(`Error al cargar el módulo ${name}`, 'critical'));
})(window);
