(function (global) {
    const clone = value => global.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));

    class DataStore {
        constructor() {
            this.transactions = [];
        }
        get state() { return global.CRM_DATA || {}; }
        collection(name) {
            if (!Array.isArray(this.state[name])) this.state[name] = [];
            return this.state[name];
        }
        select(name, predicate = () => true) { return this.collection(name).filter(predicate); }
        find(name, id) { return this.collection(name).find(item => String(item.id) === String(id)) || null; }
        begin(label = 'transaction') {
            const tx = { id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, label, snapshot: clone(this.state) };
            this.transactions.push(tx);
            global.CRMEventBus?.emit('store:transaction:begin', { id: tx.id, label });
            return tx.id;
        }
        commit(id) {
            const index = this.transactions.findIndex(tx => tx.id === id);
            if (index < 0) return false;
            const [tx] = this.transactions.splice(index, 1);
            this.persist();
            global.CRMEventBus?.emit('store:transaction:commit', { id, label: tx.label });
            return true;
        }
        rollback(id, error) {
            const index = this.transactions.findIndex(tx => tx.id === id);
            if (index < 0) return false;
            const [tx] = this.transactions.splice(index, 1);
            global.CRM_DATA = clone(tx.snapshot);
            global.CRMEventBus?.emit('store:transaction:rollback', { id, label: tx.label, error: error?.message || String(error || '') });
            global.CRMLogger?.warn('Transacción revertida', { id, label: tx.label, error: error?.message });
            return true;
        }
        transaction(label, operation) {
            const id = this.begin(label);
            try {
                const result = operation(this);
                this.commit(id);
                return result;
            } catch (error) {
                this.rollback(id, error);
                throw error;
            }
        }
        create(name, payload) {
            const entity = { id: payload.id || `${name}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...clone(payload) };
            this.collection(name).push(entity);
            this.persist();
            global.CRMEventBus?.emit(`${name}:created`, clone(entity));
            return entity;
        }
        update(name, id, patch) {
            const entity = this.find(name, id);
            if (!entity) throw new Error(`No existe ${name}:${id}`);
            Object.assign(entity, clone(patch), { updatedAt: new Date().toISOString() });
            this.persist();
            global.CRMEventBus?.emit(`${name}:updated`, clone(entity));
            return entity;
        }
        remove(name, id) {
            const collection = this.collection(name);
            const index = collection.findIndex(item => String(item.id) === String(id));
            if (index < 0) return false;
            const [removed] = collection.splice(index, 1);
            this.persist();
            global.CRMEventBus?.emit(`${name}:removed`, clone(removed));
            return true;
        }
        persist() {
            const ok = global.StorageManager?.save(undefined, this.state) ?? false;
            global.CRMEventBus?.emit('store:persisted', { ok, at: new Date().toISOString() });
            return ok;
        }
        snapshot() { return clone(this.state); }
    }
    global.CRMDataStore = new DataStore();
})(window);
