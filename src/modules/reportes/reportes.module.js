(function (global) {
    global.CRMModules.register('reportes', {
        title: 'Reportes',
        description: 'Análisis, ventas y exportaciones',
        render({ app }) { return app.renderReportes(); },
        afterRender() { global.CRMEventBus?.emit('reports:ready'); }
    });
})(window);
