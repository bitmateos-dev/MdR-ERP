(function (global) {
    global.CRMModules.register('reservas', {
        title: 'Reservas',
        render({ app }) { return app.renderReservasLegacy(); },
        afterRender({ app }) { app.bindReservasModule?.(); }
    });
})(window);
