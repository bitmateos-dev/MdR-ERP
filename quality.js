// Sprint 8.1 — Centro de estabilidad, diagnóstico y recuperación
(function (global) {
    'use strict';
    const P = global.MesonCRM && global.MesonCRM.prototype;
    if (!P) return;

    const state = global.CRM_DATA || (global.CRM_DATA = {});
    state.systemErrors = Array.isArray(state.systemErrors) ? state.systemErrors : [];
    const clean = value => String(value ?? '').replace(/[&<>"']/g, '');
    const save = () => global.StorageManager?.save?.();

    function recordError(source, message, detail = '') {
        const signature = `${source}:${message}`;
        const previous = state.systemErrors[0];
        if (previous?.signature === signature && Date.now() - new Date(previous.at).getTime() < 3000) return;
        state.systemErrors.unshift({
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            signature,
            source,
            message: String(message || 'Error desconocido'),
            detail: String(detail || '').slice(0, 1200),
            route: global.crm?.currentView || 'inicio',
            at: new Date().toISOString()
        });
        state.systemErrors = state.systemErrors.slice(0, 50);
        save();
    }

    global.addEventListener('error', event => {
        recordError('JavaScript', event.message, `${event.filename || ''}:${event.lineno || ''}:${event.colno || ''}`);
    });
    global.addEventListener('unhandledrejection', event => {
        recordError('Promesa', event.reason?.message || event.reason, event.reason?.stack || '');
    });

    P.runQualityDiagnostics = function () {
        const core = global.CRMDiagnostics?.run?.() || { ok: false, issues: ['Diagnóstico central no disponible'], data: {} };
        const checks = [
            { label: 'Núcleo y módulos', ok: core.ok, detail: core.ok ? 'Todos los componentes esenciales están cargados.' : core.issues.join(' · ') },
            { label: 'Persistencia local', ok: !!global.StorageManager, detail: global.StorageManager ? 'Gestor de almacenamiento disponible.' : 'StorageManager no está cargado.' },
            { label: 'Datos principales', ok: !!global.CRM_DATA && Array.isArray(global.CRM_DATA.clientes), detail: `${core.data?.clientes || 0} clientes, ${core.data?.reservas || 0} reservas, ${core.data?.pedidos || 0} tickets.` },
            { label: 'Motor de eventos', ok: !!global.CRMEventBus?.emit, detail: global.CRMEventBus?.emit ? 'Comunicación entre módulos operativa.' : 'No se encontró CRMEventBus.' },
            { label: 'Integración TPV', ok: typeof this.tpvCompletePayment === 'function', detail: typeof this.tpvCompletePayment === 'function' ? 'Flujo de cobro disponible.' : 'No se encontró el cierre de cobro.' }
        ];
        return { core, checks, ok: checks.every(x => x.ok), checkedAt: new Date().toISOString() };
    };

    P.downloadQualityBackup = function () {
        try {
            const payload = {
                format: 'meson-crm-backup',
                version: global.MESON_CRM_VERSION || '3.0',
                exportedAt: new Date().toISOString(),
                data: global.CRM_DATA
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = `meson-crm-backup-${new Date().toLocaleDateString('en-CA')}.json`;
            anchor.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            this.showToast('Copia de seguridad descargada', 'success');
        } catch (error) {
            recordError('Backup', error.message, error.stack);
            this.showToast('No se pudo crear la copia de seguridad', 'error');
        }
    };

    P.clearSystemErrors = function () {
        state.systemErrors = [];
        save();
        this.openQualityCenter();
        this.showToast('Registro de errores limpiado', 'success');
    };

    P.openQualityCenter = function () {
        const report = this.runQualityDiagnostics();
        const errors = state.systemErrors || [];
        const checksHtml = report.checks.map(item => `
            <article class="quality-check ${item.ok ? 'ok' : 'fail'}">
                <i class="fas ${item.ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i>
                <div><strong>${clean(item.label)}</strong><small>${clean(item.detail)}</small></div>
            </article>`).join('');
        const errorsHtml = errors.slice(0, 12).map(item => `
            <article class="quality-error">
                <div><strong>${clean(item.source)} · ${clean(item.message)}</strong><small>${new Date(item.at).toLocaleString('es-MX')} · ${clean(item.route)}</small></div>
            </article>`).join('') || '<div class="empty-state"><i class="fas fa-shield-heart"></i><p>No hay errores registrados.</p></div>';
        this.openModal('Centro de estabilidad', `
            <div class="quality-center">
                <header class="quality-summary ${report.ok ? 'ok' : 'fail'}">
                    <i class="fas ${report.ok ? 'fa-shield-check' : 'fa-shield-exclamation'}"></i>
                    <div><h3>${report.ok ? 'Sistema operativo' : 'Revisión necesaria'}</h3><p>Comprobado ${new Date(report.checkedAt).toLocaleString('es-MX')}</p></div>
                </header>
                <div class="quality-grid">${checksHtml}</div>
                <div class="quality-actions">
                    <button class="btn btn-primary" onclick="crm.openQualityCenter()"><i class="fas fa-rotate"></i> Repetir diagnóstico</button>
                    <button class="btn btn-secondary" onclick="crm.runRegressionSuite()"><i class="fas fa-vials"></i> Pruebas de regresión</button>
                    <button class="btn btn-secondary" onclick="crm.openRecoveryCenter()"><i class="fas fa-clock-rotate-left"></i> Recuperación</button>
                    <button class="btn btn-secondary" onclick="crm.downloadQualityBackup()"><i class="fas fa-download"></i> Copia de seguridad</button>
                    <button class="btn btn-secondary" onclick="crm.openAutomationLog()"><i class="fas fa-bolt"></i> Automatizaciones</button>
                </div>
                <section class="quality-errors">
                    <div class="section-heading"><h4>Errores recientes (${errors.length})</h4>${errors.length ? '<button class="btn btn-sm btn-secondary" onclick="crm.clearSystemErrors()">Limpiar</button>' : ''}</div>
                    ${errorsHtml}
                </section>
                <p class="quality-shortcut"><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>Q</kbd> abre este centro.</p>
            </div>`);
    };

    document.addEventListener('keydown', event => {
        if (event.ctrlKey && event.altKey && event.key.toLowerCase() === 'q' && global.crm) {
            event.preventDefault();
            global.crm.openQualityCenter();
        }
    });
})(window);
