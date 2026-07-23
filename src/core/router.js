(function (global) {
    class Router {
        constructor() { this.routes = new Map(); this.current = null; }
        register(name, config) { this.routes.set(name, { name, ...config }); return this; }
        registerMany(routes) { Object.entries(routes).forEach(([name, config]) => this.register(name, config)); return this; }
        get(name) { return this.routes.get(name); }
        has(name) { return this.routes.has(name); }
        navigate(name, context = {}) {
            const route = this.get(name);
            if (!route) {
                const error = new Error(`Ruta no registrada: ${name}`);
                global.CRMEventBus?.emit('router:error', { name, reason: 'not-found', error });
                return { ok: false, reason: 'not-found', error };
            }
            if (route.canAccess && !route.canAccess(context)) {
                global.CRMEventBus?.emit('router:forbidden', { name, route, context });
                return { ok: false, reason: 'forbidden', route };
            }
            try {
                const html = typeof route.render === 'function' ? route.render(context) : '';
                this.current = name;
                global.CRMEventBus?.emit('router:navigated', { name, route, context });
                return { ok: true, route, html };
            } catch (error) {
                console.error(`[CRMRouter:${name}]`, error);
                global.CRMEventBus?.emit('router:error', { name, reason: 'render-error', route, error });
                return { ok: false, reason: 'render-error', route, error };
            }
        }
    }
    global.CRMRouter = new Router();
})(window);
