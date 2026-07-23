(function (global) {
    global.CRMModules.register('mesas', {
        title: 'Mesas & Salones',
        render({ app }) {
            if (typeof global.renderTableMap === 'function') return global.renderTableMap(app);
            if (typeof app?.renderMesasLegacy === 'function') return app.renderMesasLegacy();
            return '<div class="card"><div class="card-body"><h3>Mesas no disponibles</h3><p>No se pudo cargar el plano de mesas.</p></div></div>';
        },
        afterRender({ app }) {
            if (typeof global.bindTableMap === 'function') global.bindTableMap(app);
        },
        beforeLeave() { clearInterval(global.__tableMapRefreshTimer); }
    });
})(window);
