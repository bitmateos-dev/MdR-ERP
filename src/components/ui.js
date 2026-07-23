(function (global) {
    const ALLOWED_TOAST_TYPES = new Set(['success', 'error', 'warning', 'info']);

    function normalizeToastType(type) {
        return ALLOWED_TOAST_TYPES.has(type) ? type : 'info';
    }

    const UI = {
        modal: {
            open(title, content) {
                const overlay = document.getElementById('modalOverlay');
                const titleNode = document.getElementById('modalTitle');
                const body = document.getElementById('modalBody');
                if (!overlay || !titleNode || !body) return false;
                titleNode.textContent = String(title ?? '');
                // El contenido de modal sigue aceptando HTML interno de confianza.
                body.innerHTML = String(content ?? '');
                overlay.classList.add('active');
                global.CRMEventBus?.emit('ui:modal-opened', { title: String(title ?? '') });
                return true;
            },
            close() {
                document.getElementById('modalOverlay')?.classList.remove('active');
                global.CRMEventBus?.emit('ui:modal-closed');
            }
        },
        toast(message, type = 'success', duration = 3200) {
            let container = document.getElementById('toastContainer');
            if (!container) {
                container = document.createElement('div');
                container.id = 'toastContainer';
                container.className = 'toast-container';
                container.setAttribute('aria-live', 'polite');
                document.body.appendChild(container);
            }

            const safeType = normalizeToastType(type);
            const toast = document.createElement('div');
            toast.className = `toast toast-${safeType}`;
            toast.setAttribute('role', safeType === 'error' ? 'alert' : 'status');

            const icons = { success: 'check-circle', error: 'exclamation-circle', warning: 'exclamation-triangle', info: 'info-circle' };
            const icon = document.createElement('i');
            icon.className = `fas fa-${icons[safeType]}`;
            icon.setAttribute('aria-hidden', 'true');

            const text = document.createElement('span');
            text.textContent = String(message ?? '');

            toast.append(icon, text);
            container.appendChild(toast);
            requestAnimationFrame(() => toast.classList.add('show'));
            const visibleFor = Number.isFinite(Number(duration)) ? Math.max(500, Number(duration)) : 3200;
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 250);
            }, visibleFor);
            global.CRMEventBus?.emit('ui:toast', { message: String(message ?? ''), type: safeType });
        }
    };
    global.CRMUI = UI;
})(window);
