(function (global) {
    class LocalAdapter {
        async list(resource) { return global.CRMRepositories.for(resource).snapshot(); }
        async get(resource, id) { return global.CRMModels.clone(global.CRMRepositories.for(resource).find(id)); }
        async create(resource, payload) { return global.CRMModels.clone(global.CRMRepositories.for(resource).create(payload)); }
        async update(resource, id, payload) { return global.CRMModels.clone(global.CRMRepositories.for(resource).update(id, payload)); }
        async remove(resource, id) { return global.CRMRepositories.for(resource).remove(id); }
        async health() { return { ok: true, adapter: 'CRMStorage/localStorage', version: global.MESON_CRM_VERSION }; }
    }

    class ApiService {
        constructor(adapter = new LocalAdapter()) { this.adapter = adapter; }
        use(adapter) {
            if (!adapter) throw new Error('Adaptador API inválido.');
            this.adapter = adapter;
            global.CRMEventBus?.emit('api:adapter-changed', { adapter: adapter.constructor?.name || 'custom' });
        }
        list(resource) { return this.adapter.list(resource); }
        get(resource, id) { return this.adapter.get(resource, id); }
        create(resource, payload) { return this.adapter.create(resource, payload); }
        update(resource, id, payload) { return this.adapter.update(resource, id, payload); }
        remove(resource, id) { return this.adapter.remove(resource, id); }
        health() { return this.adapter.health(); }
    }

    global.CRMLocalAdapter = LocalAdapter;
    global.CRMApi = new ApiService();
})(window);
