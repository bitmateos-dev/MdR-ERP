(function (global) {
    'use strict';

    const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char]));
    const money = value => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(value || 0));

    function validate(order) {
        if (!order?.id) return { ok: false, message: 'El ticket no tiene identificador.' };
        if (!Array.isArray(order.items) || !order.items.length) return { ok: false, message: 'El ticket no contiene productos.' };
        return { ok: true };
    }

    function render(order) {
        const validation = validate(order);
        if (!validation.ok) throw new Error(validation.message);
        const totalCollected = Number(order.totalCobrado ?? (Number(order.total || 0) + Number(order.propina || 0)));
        return `<div class="ticket"><h2>Mesón de los Reyes</h2><p>Ticket #${esc(order.id)} · ${esc(order.fecha)} ${esc(order.hora)}</p><p>${esc(order.mesa)} · ${esc(order.sucursal)}</p><hr>${order.items.map(item => `<div><span>${Number(item.cantidad || 0)} × ${esc(item.nombre || item.plato)}</span><strong>${money(Number(item.cantidad || 0) * Number(item.precio || 0))}</strong></div>`).join('')}<hr><div><span>Subtotal</span><strong>${money(order.subtotal)}</strong></div><div><span>IVA</span><strong>${money(order.impuestos)}</strong></div>${order.descuento ? `<div><span>Descuentos e invitaciones</span><strong>−${money(order.descuento)}</strong></div>` : ''}<div><span>Total consumición</span><strong>${money(order.total)}</strong></div><div class="ticket-tip"><span>Propina</span><strong>${money(order.propina)}</strong></div><div class="ticket-total"><span>TOTAL COBRADO</span><strong>${money(totalCollected)}</strong></div>${Number(order.divididoEntre || 1) > 1 ? `<p>Dividido entre ${order.divididoEntre}: ${money(totalCollected / order.divididoEntre)} por persona</p>` : ''}<p>Pago: ${esc(order.metodoPago || 'Sin especificar')}</p>${order.metodoPago === 'mixto' ? `<p>Efectivo ${money(order.pagos?.efectivo)} · Tarjeta ${money(order.pagos?.tarjeta)}</p>` : ''}</div>`;
    }

    function print(order) {
        const html = render(order);
        const popup = global.open('', '_blank', 'width=420,height=700');
        if (!popup) return { ok: false, message: 'El navegador bloqueó la ventana de impresión.' };
        popup.document.write(`<html><head><title>Ticket #${esc(order.id)}</title><style>body{font-family:monospace;padding:24px}.ticket div{display:flex;justify-content:space-between;margin:8px 0}hr{border:0;border-top:1px dashed #000}</style></head><body>${html}</body></html>`);
        popup.document.close();
        popup.print();
        return { ok: true };
    }

    global.TicketService = { validate, render, print };
})(window);
