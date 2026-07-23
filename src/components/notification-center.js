(function (global) {
    const KEY = 'meson_crm_notifications_v3';
    const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));

    class NotificationCenter {
        constructor() { this.items = this.load(); this.bound = false; }
        load() { try { return global.CRMStorage.get(KEY, []); } catch (_) { return []; } }
        save() { global.CRMStorage.set(KEY, this.items.slice(0, 150)); this.refreshBadge(); }
        push(message, type = 'info', meta = {}) {
            const item = { id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, message, type, meta, read: false, createdAt: new Date().toISOString() };
            this.items.unshift(item); this.save();
            global.CRMEventBus?.emit('notification:created', item);
            global.CRMUI?.toast(message, type === 'critical' ? 'error' : type);
            return item;
        }
        unread() { return this.items.filter(item => !item.read).length; }
        list() { return [...this.items]; }
        markRead(id) { const item = this.items.find(entry => entry.id === id); if (item) item.read = true; this.save(); this.render(); }
        markAllRead() { this.items.forEach(item => { item.read = true; }); this.save(); this.render(); global.CRMEventBus?.emit('notification:updated'); }
        clear() { this.items = []; this.save(); this.render(); global.CRMEventBus?.emit('notification:updated'); }
        refreshBadge() {
            const badge = document.getElementById('notificationCount');
            const count = this.unread();
            if (badge) { badge.textContent = count > 99 ? '99+' : String(count); badge.hidden = count === 0; }
        }
        ensureDrawer() {
            if (document.getElementById('crmNotificationDrawer')) return;
            const drawer = document.createElement('aside');
            drawer.id = 'crmNotificationDrawer';
            drawer.className = 'notification-drawer';
            drawer.innerHTML = `<div class="notification-drawer__header"><div><strong>Notificaciones</strong><small id="notificationSummary"></small></div><button type="button" class="notification-close" data-notification-close aria-label="Cerrar"><i class="fas fa-times"></i></button></div><div class="notification-drawer__actions"><button type="button" class="btn btn-secondary btn-sm" data-notification-read-all>Marcar leídas</button><button type="button" class="btn btn-secondary btn-sm" data-notification-clear>Limpiar</button></div><div class="notification-list" id="notificationList"></div>`;
            document.body.appendChild(drawer);
        }
        render() {
            this.ensureDrawer();
            const list = document.getElementById('notificationList');
            const summary = document.getElementById('notificationSummary');
            if (!list || !summary) return;
            summary.textContent = `${this.unread()} sin leer · ${this.items.length} total`;
            list.innerHTML = this.items.length ? this.items.map(item => `
                <button type="button" class="notification-item ${item.read ? 'is-read' : ''}" data-notification-id="${escapeHtml(item.id)}">
                    <span class="notification-item__icon notification-${escapeHtml(item.type)}"><i class="fas fa-${item.type === 'success' ? 'check' : item.type === 'warning' || item.type === 'critical' ? 'exclamation' : 'info'}"></i></span>
                    <span class="notification-item__body"><strong>${escapeHtml(item.message)}</strong><small>${new Date(item.createdAt).toLocaleString('es-MX')}</small></span>
                </button>`).join('') : '<div class="notification-empty"><i class="far fa-bell-slash"></i><p>No hay notificaciones</p></div>';
            this.refreshBadge();
        }
        toggle(force) {
            this.ensureDrawer(); this.render();
            const drawer = document.getElementById('crmNotificationDrawer');
            const open = typeof force === 'boolean' ? force : !drawer.classList.contains('is-open');
            drawer.classList.toggle('is-open', open);
        }
        bind() {
            if (this.bound) return; this.bound = true;
            document.addEventListener('click', event => {
                if (event.target.closest('#notificationButton')) return this.toggle();
                if (event.target.closest('[data-notification-close]')) return this.toggle(false);
                if (event.target.closest('[data-notification-read-all]')) return this.markAllRead();
                if (event.target.closest('[data-notification-clear]')) return this.clear();
                const item = event.target.closest('[data-notification-id]');
                if (item) return this.markRead(item.dataset.notificationId);
            });
            global.CRMEventBus?.on?.('app:ready', () => { this.ensureDrawer(); this.render(); });
            global.CRMEventBus?.on?.('notification:created', () => this.render());
        }
    }
    global.CRMNotifications = new NotificationCenter();
    global.CRMNotifications.bind();
})(window);
