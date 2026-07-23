(function (global) {
    const CATALOG = Object.freeze({
        core: [
            'data.js', 'storage.js', 'utils.js', 'app.js',
            'src/core/config.js', 'src/core/event-bus.js', 'src/core/logger.js',
            'src/core/data-store.js', 'src/core/router.js', 'src/core/module-registry.js',
            'src/core/permissions.js', 'src/core/validation.js', 'src/core/auth.js',
            'src/core/models.js', 'src/core/diagnostics.js', 'src/core/test-runner.js',
            'src/core/recovery-manager.js', 'src/core/bootstrap.js',
            'src/core/automation-core.js', 'src/core/automation-engine.js'
        ],
        modular: [
            'src/modules/dashboard/dashboard.module.js',
            'src/modules/direccion/direccion.module.js',
            'src/modules/clientes/clientes.module.js',
            'src/modules/reservas/reservas.module.js',
            'src/modules/mesas/mesas.module.js',
            'src/modules/inventario/inventario.module.js',
            'src/modules/productos/productos.module.js',
            'src/modules/compras/compras.module.js',
            'src/modules/compras/pedidos-compra.module.js',
            'src/modules/compras/recepciones.module.js',
            'src/modules/tpv/tpv.module.js',
            'src/modules/comandero/comandero.module.js',
            'src/modules/cocina/cocina.module.js',
            'src/modules/caja/caja.module.js',
            'src/modules/reportes/reportes.module.js',
            'src/modules/personal/personal.module.js',
            'src/modules/configuracion/configuracion.module.js',
            'src/modules/platos/platos.module.js',
            'src/modules/rentabilidad/rentabilidad.module.js'
        ],
        compatibility: [
            'dashboard.js', 'tablemap.js', 'reservas2.js', 'tpv.js', 'inventario2.js',
            'comandero.js', 'kds.js', 'kds-pro.js', 'caja.js', 'reportes.js',
            'integration.js', 'quality.js'
        ]
    });

    function loadedScripts() {
        return Array.from(document.scripts)
            .map(script => script.getAttribute('src'))
            .filter(Boolean)
            .map(src => src.replace(/^\.\//, ''));
    }

    function analyze() {
        const loaded = loadedScripts();
        const loadedSet = new Set(loaded);
        const compatibilityLoaded = CATALOG.compatibility.filter(src => loadedSet.has(src));
        const duplicateSources = loaded.filter((src, index) => loaded.indexOf(src) !== index);
        const uncatalogued = loaded.filter(src => !Object.values(CATALOG).flat().includes(src));

        return {
            checkedAt: new Date().toISOString(),
            totalLoaded: loaded.length,
            compatibilityLoaded,
            compatibilityCount: compatibilityLoaded.length,
            duplicateSources: [...new Set(duplicateSources)],
            uncatalogued,
            migrationStatus: compatibilityLoaded.length === 0 ? 'modular' : 'hybrid'
        };
    }

    global.CRMScriptGovernance = { catalog: CATALOG, analyze };
})(window);
