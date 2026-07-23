(function (global) {
    const version = global.CRMConfig?.version || '4.0.1-stable-rc16';
    global.MESON_CRM_VERSION = version;
    global.CRMCore = {
        version,
        startedAt: null,
        ready: false,
        start() {
            if (this.ready) return this;
            this.startedAt = new Date().toISOString();
            this.ready = true;
            global.CRMLogger?.info('Core iniciado', { version: this.version });
            global.CRMEventBus?.emit('core:started', { version: this.version, startedAt: this.startedAt });
            return this;
        },
        health() {
            return {
                version: this.version,
                ready: this.ready,
                startedAt: this.startedAt,
                eventBus: Boolean(global.CRMEventBus),
                dataStore: Boolean(global.CRMDataStore),
                services: Object.keys(global.CRMServices || {}),
                modules: global.CRMModules?.list?.().map?.(m => m.id || m) || []
            };
        }
    };
    document.addEventListener('DOMContentLoaded', () => global.CRMCore.start(), { once: true });
})(window);
