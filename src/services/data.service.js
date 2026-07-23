(function (global) {
    class DataService {
        get data() { return global.CRM_DATA || {}; }
        collection(name) { return global.CRMRepositories?.for(name).all() || []; }
        repository(name) { return global.CRMRepositories.for(name); }
        find(name, id) { return this.repository(name).find(id); }
        create(name, payload) { return this.repository(name).create(payload); }
        update(name, id, patch) { return this.repository(name).update(id, patch); }
        remove(name, id) { return this.repository(name).remove(id); }
        validate(name, payload) { return global.CRMValidation.validate(name, payload); }
        save() { return global.StorageManager?.save(undefined, this.data) ?? false; }
        snapshot() { return global.CRMModels?.clone(this.data) || JSON.parse(JSON.stringify(this.data)); }
    }
    global.CRMDataService = new DataService();
})(window);
