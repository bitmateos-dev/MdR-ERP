(function (global) {
    class Repository {
        constructor(collection) {
            this.collection = collection;
        }

        get items() {
            const value = global.CRM_DATA?.[this.collection];
            return Array.isArray(value) ? value : [];
        }

        all() { return this.items; }
        snapshot() { return global.CRMModels?.clone(this.items) || JSON.parse(JSON.stringify(this.items)); }
        find(id) { return this.items.find(item => String(item.id) === String(id)) || null; }
        filter(predicate) { return this.items.filter(predicate); }

        create(input) {
            const entity = global.CRMModels.create(this.collection, input);
            this.items.push(entity);
            this.commit('created', entity);
            return entity;
        }

        update(id, patch) {
            const index = this.items.findIndex(item => String(item.id) === String(id));
            if (index < 0) throw new Error(`No se encontró ${this.collection} con id ${id}.`);
            const entity = global.CRMModels.update(this.collection, this.items[index], patch);
            this.items.splice(index, 1, entity);
            this.commit('updated', entity);
            return entity;
        }

        remove(id) {
            const index = this.items.findIndex(item => String(item.id) === String(id));
            if (index < 0) return false;
            const [entity] = this.items.splice(index, 1);
            this.commit('removed', entity);
            return true;
        }

        commit(action, entity) {
            global.StorageManager?.save(undefined, global.CRM_DATA);
            global.CRMEventBus?.emit(`data:${this.collection}:${action}`, { entity });
            global.CRMEventBus?.emit('data:changed', { collection: this.collection, action, entity });
            global.CRMAuditService?.record?.('data.change', {
                collection: this.collection,
                action,
                entityId: entity?.id ?? null
            });
        }
    }

    const cache = new Map();
    global.CRMRepositories = {
        for(collection) {
            if (!cache.has(collection)) cache.set(collection, new Repository(collection));
            return cache.get(collection);
        },
        clear() { cache.clear(); }
    };
})(window);
