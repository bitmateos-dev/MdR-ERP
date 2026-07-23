const CRMUtils = {
    locale() {
        return window.CRMSettings?.get?.('locale', window.CRMConfig?.locale || 'es-MX') || 'es-MX';
    },
    currencyCode() {
        return window.CRMSettings?.get?.('currency', window.CRMConfig?.currency || 'MXN') || 'MXN';
    },
    timeZone() {
        return window.CRMSettings?.get?.('timezone', window.CRMConfig?.timezone || 'America/Mexico_City') || 'America/Mexico_City';
    },
    currency(value, currency = null) {
        return new Intl.NumberFormat(this.locale(), {
            style: 'currency',
            currency: currency || this.currencyCode(),
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(Number(value) || 0);
    },
    number(value, options = {}) {
        return new Intl.NumberFormat(this.locale(), options).format(Number(value) || 0);
    },
    today() {
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: this.timeZone(),
            year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(new Date());
    },
    dateTimeLabel(value) {
        if (!value) return 'Sin guardar';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? 'Sin guardar' : new Intl.DateTimeFormat(this.locale(), {
            dateStyle: 'short', timeStyle: 'short', timeZone: this.timeZone()
        }).format(date);
    },
    uid(prefix = 'id') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    },
    escapeHTML(value = '') {
        return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
    },
    percent(part, total) {
        return total ? Math.round((part / total) * 100) : 0;
    }
};
window.CRMUtils = CRMUtils;
