(function (global) {
    global.CRMModules.register('cocina', {
        title: 'Cocina KDS',
        description: 'Comandas, tiempos y estados',
        beforeRender({ app }) { app.ensureKDS?.(); },
        render({ app }) { return app.renderCocina(); },
        afterRender({ app }) { app.bindCocinaModule?.(); }
    });
})(window);
