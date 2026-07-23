(function (global) {
    const REQUIRED_GLOBALS = [
        'CRMEventBus', 'CRMRouter', 'CRMModules', 'CRMPermissions', 'CRMAuth',
        'CRMModels', 'CRMValidation', 'CRMRepository', 'CRMApi', 'CRMDataService',
        'CRMSettings', 'CRMNotifications', 'CRMUI', 'StorageManager', 'DataStore', 'CRMUtils'
    ];
    const REQUIRED_MODULES = ['dashboard', 'clientes', 'reservas', 'mesas', 'inventario', 'tpv', 'cocina', 'caja', 'reportes', 'config'];

    function run() {
        const missingGlobals = REQUIRED_GLOBALS.filter(name => !global[name]);
        const missingModules = REQUIRED_MODULES.filter(name => !global.CRMModules?.has(name));
        const storage = (() => {
            try {
                const key = '__meson_crm_healthcheck__';
                const probe = global.CRMStorage.probe();
                if (!probe.ok) throw new Error(probe.message);
                return { ok: true };
            } catch (error) {
                return { ok: false, message: error.message };
            }
        })();
        const data = {
            clientes: Number(global.DataStore?.getClientes?.().length || 0),
            reservas: Number(global.DataStore?.getReservas?.().length || 0),
            pedidos: Number(global.DataStore?.getPedidos?.().length || 0),
            inventario: Number(global.DataStore?.getInventario?.().length || 0)
        };
        const scriptGovernance = global.CRMScriptGovernance?.analyze?.() || null;
        const issues = [
            ...missingGlobals.map(name => `Global ausente: ${name}`),
            ...missingModules.map(name => `Módulo ausente: ${name}`),
            ...(!storage.ok ? [`localStorage no disponible: ${storage.message}`] : []),
            ...(scriptGovernance?.duplicateSources?.length ? [`Scripts duplicados: ${scriptGovernance.duplicateSources.join(', ')}`] : [])
        ];
        const result = {
            ok: issues.length === 0,
            checkedAt: new Date().toISOString(),
            version: global.MESON_CRM_VERSION || 'desconocida',
            issues,
            data,
            scriptGovernance
        };
        global.CRMEventBus?.emit('diagnostics:completed', result);
        return result;
    }

    global.CRMDiagnostics = { run };
})(window);
