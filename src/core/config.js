(function (global) {
    const defaults = {
        appName: 'MdR ERP',
        version: '4.0.1-stable-rc17',
        environment: 'production',
        locale: 'es-MX',
        currency: 'MXN',
        country: 'MX',
        timezone: 'America/Mexico_City',
        businessLocation: { city: 'Cholula', state: 'Puebla', country: 'México' },
        persistenceKey: 'meson_crm_data',
        logging: { maxEntries: 500, console: true },
        features: {
            transactionalStore: true,
            domainServices: true,
            globalNotifications: true,
            diagnostics: true,
            automationEngine: true,
            globalSearch: true,
            regressionTests: true,
            recoveryManager: true
        }
    };

    const stored = (() => {
        try { return global.CRMStorage.get('meson_crm_core_config', {}); }
        catch (_) { return {}; }
    })();

    global.CRMConfig = Object.freeze({
        ...defaults,
        ...stored,
        logging: { ...defaults.logging, ...(stored.logging || {}) },
        features: { ...defaults.features, ...(stored.features || {}) }
    });
})(window);
