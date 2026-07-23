(function (global) {
    const modules = new Map();
    let active = null;

    function validate(name, module) {
        if (!name || !module || typeof module.render !== 'function') {
            throw new Error('Módulo CRM inválido: se requiere nombre y método render().');
        }
    }

    function invokeLifecycle(module, hook, context) {
        if (typeof module?.[hook] !== 'function') return;
        try {
            module[hook](context);
        } catch (error) {
            console.error(`[CRMModules:${module.name}:${hook}]`, error);
            global.CRMEventBus?.emit('module:error', { name: module.name, hook, error });
        }
    }

    global.CRMModules = {
        register(name, module) {
            validate(name, module);
            if (modules.has(name)) {
                console.warn(`[CRMModules] Se reemplaza el módulo registrado: ${name}`);
            }
            modules.set(name, Object.freeze({ name, ...module }));
            global.CRMEventBus?.emit('module:registered', { name });
            return this;
        },
        has(name) { return modules.has(name); },
        get(name) { return modules.get(name) || null; },
        getActive() { return active; },
        render(name, context = {}) {
            const module = modules.get(name);
            if (!module) throw new Error(`Módulo no registrado: ${name}`);

            if (active && active.name !== name) {
                const previous = modules.get(active.name);
                invokeLifecycle(previous, 'beforeLeave', active.context);
                invokeLifecycle(previous, 'afterLeave', active.context);
                global.CRMEventBus?.emit('module:left', { name: active.name });
            }

            invokeLifecycle(module, 'beforeRender', context);
            let html;
            try {
                html = module.render(context);
            } catch (error) {
                console.error(`[CRMModules:${name}:render]`, error);
                global.CRMEventBus?.emit('module:error', { name, hook: 'render', error });
                throw error;
            }

            active = { name, context };
            queueMicrotask(() => {
                if (active?.name !== name) return;
                invokeLifecycle(module, 'afterRender', context);
                global.CRMEventBus?.emit('module:rendered', { name });
            });
            return html;
        },
        list() { return Array.from(modules.keys()); }
    };
})(window);
