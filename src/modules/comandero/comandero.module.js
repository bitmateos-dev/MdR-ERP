(function (global) {
  global.CRMModules.register('comandero', {
    title: 'Comandero',
    description: 'Toma de comandas para móvil y tablet',
    beforeRender({ app }) { app.ensureComandero?.(); },
    render({ app }) { return app.renderComandero(); },
    afterLeave({ app }) { app.comanderoPersist?.(); }
  });
})(window);
