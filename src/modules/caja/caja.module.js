(function (global) {
    global.CRMModules.register('caja', {
        title: 'Caja',
        description: 'Aperturas, movimientos, arqueos y cierres',
        beforeRender({ app }) { app.ensureCaja?.(); },
        render({ app }) { return app.renderCaja(); },
        afterRender({ app }) { app.bindCajaModule?.(); }
    });
})(window);
