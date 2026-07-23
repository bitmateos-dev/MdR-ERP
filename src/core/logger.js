(function (global) {
    class Logger {
        constructor() {
            this.key = 'meson_crm_core_logs';
            this.maxEntries = global.CRMConfig?.logging?.maxEntries || 500;
        }
        read() {
            try { return global.CRMStorage.get(this.key, []); }
            catch (_) { return []; }
        }
        write(level, message, context = {}) {
            const entry = {
                id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                at: new Date().toISOString(), level, message,
                userId: global.app?.currentUser?.id || null,
                sucursalId: global.app?.currentSucursal || null,
                context
            };
            const logs = this.read();
            logs.unshift(entry);
            global.CRMStorage.set(this.key, logs.slice(0, this.maxEntries));
            if (global.CRMConfig?.logging?.console && console[level]) console[level](`[CRM] ${message}`, context);
            global.CRMEventBus?.emit('log:created', entry);
            return entry;
        }
        debug(message, context) { return this.write('debug', message, context); }
        info(message, context) { return this.write('info', message, context); }
        warn(message, context) { return this.write('warn', message, context); }
        error(message, context) { return this.write('error', message, context); }
        clear() { return global.CRMStorage.remove(this.key); }
    }
    global.CRMLogger = new Logger();
})(window);
