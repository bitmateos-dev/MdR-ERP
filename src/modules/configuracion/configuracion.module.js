(function (global) {
    global.CRMModules.register('config', {
        title: 'Ajustes',
        description: 'Configuración y administración del sistema',
        beforeRender({ app }) {
            if (!global.CRMPermissions?.canManageUsers(app.currentUser)) {
                throw new Error('Acceso denegado a Configuración.');
            }
        },
        render({ app }) { return app.renderConfig(); },
        afterRender() { global.CRMEventBus?.emit('settings:ready'); }
    });
})(window);
