(function (global) {
    global.CRMDataGrid = {
        render({ columns = [], rows = [], emptyText = 'Sin registros' }) {
            const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
            const head = columns.map(c => `<th>${esc(c.label || c.key)}</th>`).join('');
            const body = rows.length ? rows.map(row => `<tr>${columns.map(c => `<td>${c.render ? c.render(row[c.key], row) : esc(row[c.key])}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${columns.length}">${esc(emptyText)}</td></tr>`;
            return `<div class="crm-data-grid"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
        }
    };
})(window);
