(function (global) {
    class BaseDomainService {
        constructor(collection) { this.collection = collection; }
        all(predicate) { return global.CRMDataStore.select(this.collection, predicate); }
        find(id) { return global.CRMDataStore.find(this.collection, id); }
        create(payload) { return global.CRMDataStore.create(this.collection, payload); }
        update(id, patch) { return global.CRMDataStore.update(this.collection, id, patch); }
        remove(id) { return global.CRMDataStore.remove(this.collection, id); }
        transaction(label, fn) { return global.CRMDataStore.transaction(`${this.collection}:${label}`, fn); }
    }
    global.BaseDomainService = BaseDomainService;
})(window);
