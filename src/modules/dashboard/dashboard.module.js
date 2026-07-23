(function (global) {
    global.CRMModules.register('dashboard', {
        title: 'Dashboard',
        render({ app }) {
            return global.dashboardModule.render({ sucursal: app.currentSucursal });
        }
    });
})(window);
