(function (global) {
    const STORAGE_KEY = 'meson_crm_automation_rules_v1';
    const RUNS_KEY = 'meson_crm_automation_runs_v1';
    const clone = value => global.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));

    const defaultRules = [
        { id:'stock-low', name:'Avisar por stock bajo', enabled:true, event:'inventory:adjusted', condition:'stockLow', action:'notifyStock' },
        { id:'sale-closed', name:'Registrar venta cobrada', enabled:true, event:'sale:closed', condition:'always', action:'recordSale' },
        { id:'reservation-soon', name:'Avisar de reservas próximas', enabled:true, event:'automation:scan', condition:'reservationSoon', action:'notifyReservation' },
        { id:'open-table-long', name:'Avisar de mesas abiertas demasiado tiempo', enabled:true, event:'automation:scan', condition:'openTableLong', action:'notifyOpenTable' },
        { id:'cash-difference', name:'Avisar de descuadres de caja', enabled:true, event:'cash:closed', condition:'cashDifference', action:'notifyCashDifference' }
    ];

    class AutomationEngine {
        constructor() {
            this.rules = this.loadRules();
            this.runs = this.loadRuns();
            this.bound = false;
            this.lastScan = null;
        }
        loadRules() {
            try {
                const saved = global.CRMStorage.get(STORAGE_KEY, null);
                if (!Array.isArray(saved)) return clone(defaultRules);
                return defaultRules.map(rule => ({ ...rule, ...(saved.find(item => item.id === rule.id) || {}) }));
            } catch (_) { return clone(defaultRules); }
        }
        loadRuns() { try { return global.CRMStorage.get(RUNS_KEY, []); } catch (_) { return []; } }
        save() {
            global.CRMStorage.set(STORAGE_KEY, this.rules);
            global.CRMStorage.set(RUNS_KEY, this.runs.slice(0, 300));
        }
        listRules() { return clone(this.rules); }
        listRuns(limit = 50) { return clone(this.runs.slice(0, limit)); }
        toggle(id, enabled) {
            const rule = this.rules.find(item => item.id === id);
            if (!rule) return false;
            rule.enabled = typeof enabled === 'boolean' ? enabled : !rule.enabled;
            this.save();
            global.CRMEventBus?.emit('automation:rule-updated', clone(rule));
            return true;
        }
        record(rule, status, detail = {}) {
            const run = { id:`run_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, ruleId:rule.id, ruleName:rule.name, status, detail, createdAt:new Date().toISOString() };
            this.runs.unshift(run); this.save();
            global.CRMEventBus?.emit('automation:run', clone(run));
            return run;
        }
        evaluate(rule, payload) {
            const conditions = {
                always: () => true,
                stockLow: data => {
                    const item = data?.item || data;
                    const stock = Number(item?.stock || 0), min = Number(item?.stockMinimo || item?.minimo || 0);
                    return stock <= min;
                },
                reservationSoon: data => Boolean(data?.reservation),
                openTableLong: data => Boolean(data?.account),
                cashDifference: data => Math.abs(Number(data?.difference ?? data?.diferencia ?? 0)) >= 0.01
            };
            return Boolean((conditions[rule.condition] || conditions.always)(payload));
        }
        act(rule, payload) {
            const actions = {
                notifyStock: data => {
                    const item = data?.item || data;
                    const stock = Number(item?.stock || 0);
                    const name = item?.producto || item?.nombre || 'Producto';
                    global.CRMNotifications?.push(stock <= 0 ? `${name} está agotado` : `Stock bajo: ${name} (${stock})`, stock <= 0 ? 'critical' : 'warning', { source:'automation', ruleId:rule.id });
                },
                recordSale: data => global.CRMLogger?.info('Automatización: venta registrada', { ticketId:data?.id, total:data?.total }),
                notifyReservation: data => global.CRMNotifications?.push(`Reserva próxima: ${data.reservation.nombre || data.reservation.cliente || 'Cliente'} a las ${data.reservation.hora}`, 'info', { source:'automation', ruleId:rule.id, reservationId:data.reservation.id }),
                notifyOpenTable: data => global.CRMNotifications?.push(`Mesa abierta hace más de ${data.minutes} min: ${data.account.mesa || data.account.mesaId || 'sin identificar'}`, 'warning', { source:'automation', ruleId:rule.id }),
                notifyCashDifference: data => global.CRMNotifications?.push(`Descuadre de caja: ${Number(data.difference ?? data.diferencia).toLocaleString('es-MX',{style:'currency',currency:'MXN'})}`, 'critical', { source:'automation', ruleId:rule.id })
            };
            return (actions[rule.action] || (() => null))(payload);
        }
        handle(event, payload) {
            this.rules.filter(rule => rule.enabled && rule.event === event).forEach(rule => {
                try {
                    if (!this.evaluate(rule, payload)) return this.record(rule, 'skipped');
                    this.act(rule, payload); this.record(rule, 'success');
                } catch (error) {
                    this.record(rule, 'error', { message:error.message });
                    global.CRMLogger?.error('Error en automatización', { ruleId:rule.id, error:error.message });
                }
            });
        }
        scan() {
            const now = new Date();
            this.lastScan = now.toISOString();
            const today = now.toISOString().slice(0,10);
            const currentMinutes = now.getHours() * 60 + now.getMinutes();
            (global.CRM_DATA?.reservas || []).forEach(reservation => {
                if (reservation.fecha !== today || ['cancelada','finalizada','no_presentado'].includes(String(reservation.estado || '').toLowerCase())) return;
                const [h,m] = String(reservation.hora || '00:00').split(':').map(Number);
                const diff = h * 60 + m - currentMinutes;
                if (diff >= 0 && diff <= 30) this.handle('automation:scan', { reservation, diff });
            });
            const accounts = global.CRM_DATA?.cuentasAbiertas || global.CRM_DATA?.openTabs || [];
            accounts.forEach(account => {
                const opened = new Date(account.createdAt || account.fechaApertura || account.fecha || 0);
                const minutes = Math.floor((now - opened) / 60000);
                if (Number.isFinite(minutes) && minutes >= 120) this.handle('automation:scan', { account, minutes });
            });
            global.CRMEventBus?.emit('automation:scan-complete', { at:this.lastScan });
        }
        bind() {
            if (this.bound) return; this.bound = true;
            ['inventory:adjusted','sale:closed','cash:closed'].forEach(event => global.CRMEventBus?.on?.(event, payload => this.handle(event, payload)));
            global.CRMEventBus?.on?.('app:ready', () => this.scan());
            document.addEventListener('visibilitychange', () => { if (!document.hidden) this.scan(); });
        }
    }
    global.CRMAutomations = new AutomationEngine();
    global.CRMAutomations.bind();
})(window);
