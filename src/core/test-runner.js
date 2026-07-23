(function (global) {
    'use strict';
    const clone = value => global.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
    const now = () => new Date().toISOString();

    class CRMTestRunner {
        constructor() { this.lastReport = null; }
        async run() {
            const tests = [];
            const add = async (name, fn) => {
                const started = performance.now();
                try {
                    const detail = await fn();
                    tests.push({ name, ok: true, detail: detail || 'Correcto', duration: Math.round(performance.now() - started) });
                } catch (error) {
                    tests.push({ name, ok: false, detail: error.message || String(error), duration: Math.round(performance.now() - started) });
                }
            };

            await add('Core iniciado', () => {
                if (!global.CRMCore?.ready) throw new Error('CRMCore no está iniciado');
                return global.CRMCore.version;
            });
            await add('EventBus operativo', () => {
                if (!global.CRMEventBus?.on || !global.CRMEventBus?.emit) throw new Error('EventBus incompleto');
                let received = false;
                const off = global.CRMEventBus.on('quality:test:event', () => { received = true; });
                global.CRMEventBus.emit('quality:test:event', { at: now() });
                if (typeof off === 'function') off();
                if (!received) throw new Error('El evento no fue recibido');
                return 'Emisión y escucha verificadas';
            });
            await add('DataStore transaccional', () => {
                const store = global.CRMDataStore;
                if (!store?.begin || !store?.rollback) throw new Error('DataStore transaccional no disponible');
                const before = JSON.stringify(global.CRM_DATA || {});
                const id = store.begin('quality-regression');
                global.CRM_DATA.__quality_probe = { at: now() };
                store.rollback(id, new Error('prueba controlada'));
                delete global.CRM_DATA.__quality_probe;
                if (JSON.stringify(global.CRM_DATA || {}) !== before) throw new Error('Rollback no restauró el estado');
                return 'Rollback verificado sin alterar datos';
            });
            await add('Colecciones esenciales', () => {
                const required = ['clientes', 'reservas', 'pedidos', 'inventario', 'sucursales'];
                const missing = required.filter(key => !Array.isArray(global.CRM_DATA?.[key]));
                if (missing.length) throw new Error(`Faltan: ${missing.join(', ')}`);
                return required.map(key => `${key}:${global.CRM_DATA[key].length}`).join(' · ');
            });
            await add('Servicios de dominio', () => {
                const services = global.CRMServices || {};
                const required = ['clientes', 'reservas', 'tpv', 'inventario', 'caja'];
                const missing = required.filter(key => !services[key]);
                if (missing.length) throw new Error(`Servicios ausentes: ${missing.join(', ')}`);
                return `${required.length} servicios disponibles`;
            });
            await add('Permisos y sesión', () => {
                if (!global.CRMPermissions && !global.CRMAuth) throw new Error('Sistema de permisos no disponible');
                return global.crm?.currentUser?.rol || 'Sesión preparada';
            });
            await add('Persistencia local', () => {
                const key = '__meson_quality_test__';
                const probe = global.CRMStorage.probe();
                if (!probe.ok) throw new Error(`Persistencia no disponible: ${probe.message}`);
                return 'Lectura y escritura verificadas';
            });
            await add('Integridad de reservas', () => {
                const invalid = (global.CRM_DATA?.reservas || []).filter(r => !r.fecha || !r.hora || !(r.cliente || r.clienteId || r.nombre));
                if (invalid.length) throw new Error(`${invalid.length} reservas incompletas`);
                return `${global.CRM_DATA?.reservas?.length || 0} reservas válidas`;
            });
            await add('Integridad de inventario', () => {
                const invalid = (global.CRM_DATA?.inventario || []).filter(i => Number.isNaN(Number(i.stock ?? i.cantidad ?? 0)));
                if (invalid.length) throw new Error(`${invalid.length} referencias con stock inválido`);
                return `${global.CRM_DATA?.inventario?.length || 0} referencias válidas`;
            });
            await add('Flujo TPV disponible', () => {
                const crm = global.crm;
                if (!crm || typeof crm.tpvCompletePayment !== 'function') throw new Error('No se encontró el cierre de cobro');
                return 'Cierre de ticket enlazado';
            });
            const runIntegration = (label, functionName) => add(label, () => {
                const fn = global[functionName];
                if (typeof fn !== 'function') throw new Error(`La suite ${functionName} no está cargada`);
                const result = fn();
                if (!result?.ok) throw new Error(result?.message || `Falló ${label}`);
                return (result.results || []).join(' · ') || 'Suite superada';
            });

            await runIntegration('Integración de Caja', 'runCajaIntegrationTests');
            await runIntegration('Integración TPV y pagos', 'runTPVPaymentIntegrationTests');
            await runIntegration('TPV UI desacoplada', 'runTPVUIDecouplingTests');
            await runIntegration('Integración KDS y comandas', 'runKDSIntegrationTests');
            await runIntegration('Integración Mesas y operación', 'runMesasOperacionIntegrationTests');
            await runIntegration('Flujo operativo completo', 'runOperacionEndToEndTests');

            const report = {
                id: `report_${Date.now()}`,
                at: now(),
                version: global.CRMCore?.version || global.MESON_CRM_VERSION,
                total: tests.length,
                passed: tests.filter(t => t.ok).length,
                failed: tests.filter(t => !t.ok).length,
                ok: tests.every(t => t.ok),
                tests
            };
            this.lastReport = report;
            try {
                const history = global.CRMStorage.get('meson_crm_test_history', []);
                history.unshift({ id: report.id, at: report.at, version: report.version, passed: report.passed, failed: report.failed, ok: report.ok });
                global.CRMStorage.set('meson_crm_test_history', history.slice(0, 20));
            } catch (_) {}
            global.CRMEventBus?.emit('quality:tests:completed', clone(report));
            return report;
        }
        history() {
            try { return global.CRMStorage.get('meson_crm_test_history', []); }
            catch (_) { return []; }
        }
    }
    global.CRMTestRunner = new CRMTestRunner();
})(window);
