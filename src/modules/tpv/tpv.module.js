(function (global) {
    global.CRMModules.register('tpv', {
        title: 'TPV',
        description: 'Venta, cobro y emisión de tickets',
        beforeRender({ app }) { app.ensureTPV?.(); },
        render({ app }) { return app.renderTPV(); },
        afterRender({ app }) { app.bindTPVModule?.(); },
        afterLeave({ app }) { app.persistTPVDraft?.(); }
    });
})(window);
