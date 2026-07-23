(function (global) {
    const KEY = 'meson_crm_settings_v2';
    const defaults = {
        restaurante: 'Mesón de los Reyes', locale: 'es-MX', currency: 'MXN', country: 'MX', iva: 16,
        timezone: 'America/Mexico_City', ciudad: 'Cholula', estado: 'Puebla', theme: 'dark', sucursalDefault: 'todas',
        horarios: { apertura: '09:00', cierre: '00:00' }
    };
    class SettingsService {
        constructor() { this.state = this.load(); }
        load() {
            try { return { ...defaults, ...global.CRMStorage.get(KEY, {}) }; }
            catch (_) { return { ...defaults }; }
        }
        get(path, fallback = null) {
            const value = String(path).split('.').reduce((acc, key) => acc?.[key], this.state);
            return value ?? fallback;
        }
        all() { return structuredClone ? structuredClone(this.state) : JSON.parse(JSON.stringify(this.state)); }
        set(path, value) {
            const keys = String(path).split('.'); let node = this.state;
            keys.slice(0, -1).forEach(key => { node[key] = node[key] || {}; node = node[key]; });
            node[keys.at(-1)] = value; this.save();
            global.CRMEventBus?.emit('settings:changed', { path, value, settings: this.all() });
            return value;
        }
        patch(values = {}) { this.state = { ...this.state, ...values }; this.save(); return this.all(); }
        reset() { this.state = { ...defaults }; this.save(); return this.all(); }
        save() { return global.CRMStorage.set(KEY, this.state); }
    }
    global.CRMSettings = new SettingsService();
})(window);
