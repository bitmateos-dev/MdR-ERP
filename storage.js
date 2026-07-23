// Persistencia local centralizada — MdR ERP
(function (global) {
    const JSON_MARKER = '__mdr_json__';

    class CRMStorageGateway {
        constructor(nativeStorage) {
            this.native = nativeStorage;
            this.stats = { reads: 0, writes: 0, removes: 0, errors: 0 };
        }

        clone(value) {
            if (value === undefined) return undefined;
            return global.structuredClone ? global.structuredClone(value) : JSON.parse(JSON.stringify(value));
        }

        get(key, fallback = null) {
            this.stats.reads += 1;
            try {
                const raw = this.native.getItem(String(key));
                if (raw === null) return this.clone(fallback);
                try { return JSON.parse(raw); }
                catch (_) { return raw; }
            } catch (error) {
                this.stats.errors += 1;
                global.console?.warn?.('[CRMStorage] Error de lectura', { key, error });
                return this.clone(fallback);
            }
        }

        set(key, value) {
            this.stats.writes += 1;
            try {
                const payload = typeof value === 'string' ? value : JSON.stringify(value);
                this.native.setItem(String(key), payload);
                global.CRMEventBus?.emit?.('storage:changed', { key: String(key), operation: 'set' });
                return true;
            } catch (error) {
                this.stats.errors += 1;
                global.console?.error?.('[CRMStorage] Error de escritura', { key, error });
                global.CRMEventBus?.emit?.('storage:error', { key: String(key), operation: 'set', message: error?.message || String(error) });
                return false;
            }
        }

        remove(key) {
            this.stats.removes += 1;
            try {
                this.native.removeItem(String(key));
                global.CRMEventBus?.emit?.('storage:changed', { key: String(key), operation: 'remove' });
                return true;
            } catch (error) {
                this.stats.errors += 1;
                global.console?.error?.('[CRMStorage] Error al eliminar', { key, error });
                return false;
            }
        }

        update(key, fallback, updater) {
            const current = this.get(key, fallback);
            const next = updater(this.clone(current));
            if (!this.set(key, next)) throw new Error(`No se pudo guardar ${key}`);
            return next;
        }

        has(key) {
            try { return this.native.getItem(String(key)) !== null; }
            catch (_) { return false; }
        }

        keys(prefix = '') {
            const result = [];
            try {
                for (let index = 0; index < this.native.length; index += 1) {
                    const key = this.native.key(index);
                    if (key && (!prefix || key.startsWith(prefix))) result.push(key);
                }
            } catch (error) {
                this.stats.errors += 1;
            }
            return result.sort();
        }

        probe() {
            const key = `__mdr_storage_probe_${Date.now()}`;
            try {
                this.native.setItem(key, JSON_MARKER);
                const ok = this.native.getItem(key) === JSON_MARKER;
                this.native.removeItem(key);
                return { ok, adapter: 'localStorage', message: ok ? 'Disponible' : 'Lectura inconsistente' };
            } catch (error) {
                try { this.native.removeItem(key); } catch (_) {}
                return { ok: false, adapter: 'localStorage', message: error?.message || String(error) };
            }
        }

        diagnostics() {
            return { ...this.probe(), keys: this.keys('meson_').length, stats: { ...this.stats } };
        }
    }

    global.CRMStorage = global.CRMStorage || new CRMStorageGateway(global.localStorage);
})(window);

class StorageManager {
    static key = 'meson_crm_data_v1_2';
    static metaKey = 'meson_crm_meta_v1_2';
    static intervalId = null;
    static seed = null;

    static clone(value) {
        return window.CRMStorage.clone(value);
    }

    static load(key = this.key, fallback = null) {
        return window.CRMStorage.get(key, fallback);
    }

    static getMeta() {
        return this.load(this.metaKey, { updatedAt: null, version: window.CRMConfig?.version || '4.0.1-stable-rc14' });
    }

    static save(key = this.key, value = (typeof CRM_DATA !== 'undefined' ? CRM_DATA : {})) {
        const ok = window.CRMStorage.set(key, value);
        if (ok) {
            window.CRMStorage.set(this.metaKey, {
                updatedAt: new Date().toISOString(),
                version: window.CRMConfig?.version || window.MESON_CRM_VERSION || '4.0.1-stable-rc14'
            });
        }
        return ok;
    }

    static isValidDataset(value) {
        const required = ['clientes', 'reservas', 'pedidos', 'inventario', 'menu', 'mesas', 'sucursales'];
        return value && typeof value === 'object' && required.every(key => key in value);
    }

    static hydrate(target = (typeof CRM_DATA !== 'undefined' ? CRM_DATA : null)) {
        const stored = this.load(this.key, null);
        if (!this.isValidDataset(stored) || !target) return false;
        Object.keys(target).forEach(key => delete target[key]);
        Object.assign(target, this.clone(stored));
        return true;
    }

    static replace(data, target = (typeof CRM_DATA !== 'undefined' ? CRM_DATA : null)) {
        if (!this.isValidDataset(data) || !target) throw new Error('El archivo no contiene una copia válida del ERP.');
        Object.keys(target).forEach(key => delete target[key]);
        Object.assign(target, this.clone(data));
        this.save(this.key, target);
        window.dispatchEvent(new CustomEvent('crm:data-restored'));
        return true;
    }

    static reset(target = (typeof CRM_DATA !== 'undefined' ? CRM_DATA : null)) {
        if (!this.seed || !target) return false;
        window.CRMStorage.remove(this.key);
        window.CRMStorage.remove(this.metaKey);
        Object.keys(target).forEach(key => delete target[key]);
        Object.assign(target, this.clone(this.seed));
        this.save(this.key, target);
        window.dispatchEvent(new CustomEvent('crm:data-restored'));
        return true;
    }

    static export() {
        return this.clone((typeof CRM_DATA !== 'undefined' ? CRM_DATA : {}));
    }

    static startAutoSave(delay = 800) {
        if (this.intervalId) clearInterval(this.intervalId);
        let snapshot = JSON.stringify((typeof CRM_DATA !== 'undefined' ? CRM_DATA : {}));
        this.intervalId = setInterval(() => {
            const next = JSON.stringify((typeof CRM_DATA !== 'undefined' ? CRM_DATA : {}));
            if (next !== snapshot) {
                this.save(this.key, (typeof CRM_DATA !== 'undefined' ? CRM_DATA : {}));
                snapshot = next;
                window.dispatchEvent(new CustomEvent('crm:data-saved'));
            }
        }, delay);
        window.addEventListener('beforeunload', () => this.save(this.key, (typeof CRM_DATA !== 'undefined' ? CRM_DATA : {})), { once: true });
    }

    static init() {
        if (typeof CRM_DATA === 'undefined') return false;
        this.seed = this.clone(CRM_DATA);
        this.hydrate(CRM_DATA);
        this.startAutoSave();
        return true;
    }
}

window.StorageManager = StorageManager;
