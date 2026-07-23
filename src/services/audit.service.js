(function (global) {
    const KEY = 'meson_crm_audit_v2';
    const MAX = 250;

    class AuditService {
        read() {
            try { return global.CRMStorage.get(KEY, []); }
            catch (_) { return []; }
        }
        record(action, detail = {}) {
            const entries = this.read();
            entries.unshift({
                id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                action,
                detail,
                user: global.crm?.currentUser?.username || null,
                at: new Date().toISOString()
            });
            global.CRMStorage.set(KEY, entries.slice(0, MAX));
        }
        list(limit = 50) { return this.read().slice(0, limit); }
        clear() { return global.CRMStorage.remove(KEY); }
    }

    global.CRMAudit = new AuditService();
    global.CRMEventBus?.on('router:navigated', ({ name }) => global.CRMAudit.record('navigation', { view: name }));
    global.CRMEventBus?.on('module:rendered', ({ name }) => global.CRMAudit.record('module-rendered', { module: name }));
})(window);
