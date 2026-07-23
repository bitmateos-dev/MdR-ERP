(function (global) {
    'use strict';
    const P = global.MesonCRM && global.MesonCRM.prototype;
    if (!P) return;
    const clean = value => String(value ?? '').replace(/[&<>"']/g, '');

    P.runRegressionSuite = async function () {
        this.showToast?.('Ejecutando pruebas de regresión…', 'info');
        const report = await global.CRMTestRunner.run();
        const rows = report.tests.map(test => `
            <article class="regression-row ${test.ok ? 'ok' : 'fail'}">
                <i class="fas ${test.ok ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
                <div><strong>${clean(test.name)}</strong><small>${clean(test.detail)} · ${test.duration} ms</small></div>
            </article>`).join('');
        this.openModal('Pruebas de regresión', `
            <div class="regression-center">
                <header class="quality-summary ${report.ok ? 'ok' : 'fail'}">
                    <i class="fas ${report.ok ? 'fa-vial-circle-check' : 'fa-flask-vial'}"></i>
                    <div><h3>${report.passed}/${report.total} pruebas superadas</h3><p>Versión ${clean(report.version)} · ${new Date(report.at).toLocaleString('es-MX')}</p></div>
                </header>
                <div class="regression-list">${rows}</div>
                <div class="quality-actions">
                    <button class="btn btn-primary" onclick="crm.runRegressionSuite()"><i class="fas fa-rotate"></i> Repetir pruebas</button>
                    <button class="btn btn-secondary" onclick="crm.downloadRegressionReport()"><i class="fas fa-file-arrow-down"></i> Exportar informe</button>
                    <button class="btn btn-secondary" onclick="crm.openQualityCenter()"><i class="fas fa-shield-heart"></i> Volver a estabilidad</button>
                </div>
            </div>`);
        this.showToast?.(report.ok ? 'Todas las pruebas han sido superadas' : `${report.failed} pruebas requieren revisión`, report.ok ? 'success' : 'warning');
    };

    P.createRecoveryPoint = function () {
        const point = global.CRMRecovery.createPoint('Punto manual');
        this.showToast?.(`Punto de recuperación creado: ${new Date(point.at).toLocaleTimeString('es-MX')}`, 'success');
        this.openRecoveryCenter();
    };

    P.restoreRecoveryPoint = function (id) {
        if (!confirm('Se sustituirán los datos actuales por este punto de recuperación. ¿Continuar?')) return;
        try {
            global.CRMRecovery.restorePoint(id);
            this.showToast?.('Datos restaurados correctamente. Recargando…', 'success');
            setTimeout(() => location.reload(), 700);
        } catch (error) { this.showToast?.(error.message, 'error'); }
    };

    P.openRecoveryCenter = function () {
        const points = global.CRMRecovery.list();
        const html = points.map(point => `
            <article class="recovery-point">
                <div><strong>${clean(point.label)}</strong><small>${new Date(point.at).toLocaleString('es-MX')} · ${clean(point.version || '')}</small></div>
                <button class="btn btn-sm btn-secondary" onclick="crm.restoreRecoveryPoint('${clean(point.id)}')"><i class="fas fa-clock-rotate-left"></i> Restaurar</button>
            </article>`).join('') || '<div class="empty-state"><i class="fas fa-clock-rotate-left"></i><p>Aún no hay puntos de recuperación.</p></div>';
        this.openModal('Recuperación de datos', `
            <div class="recovery-center">
                <div class="quality-actions">
                    <button class="btn btn-primary" onclick="crm.createRecoveryPoint()"><i class="fas fa-camera"></i> Crear punto</button>
                    <button class="btn btn-secondary" onclick="document.getElementById('quality-backup-input').click()"><i class="fas fa-file-import"></i> Importar copia</button>
                    <input id="quality-backup-input" type="file" accept="application/json,.json" hidden onchange="crm.importQualityBackup(this.files[0])">
                </div>
                <section class="recovery-list">${html}</section>
                <p class="quality-shortcut">Se conservan los 5 puntos más recientes.</p>
            </div>`);
    };

    P.importQualityBackup = async function (file) {
        if (!file) return;
        try {
            const payload = JSON.parse(await file.text());
            const validation = global.CRMRecovery.validate(payload);
            if (!validation.ok) throw new Error(validation.errors.join(' '));
            if (!confirm(`Copia válida (${payload.version || 'sin versión'}). Se creará un punto de recuperación antes de importarla. ¿Continuar?`)) return;
            global.CRMRecovery.importPayload(payload);
            this.showToast?.('Copia restaurada correctamente. Recargando…', 'success');
            setTimeout(() => location.reload(), 700);
        } catch (error) { this.showToast?.(`No se pudo importar: ${error.message}`, 'error'); }
    };

    P.downloadRegressionReport = function () {
        const report = global.CRMTestRunner?.lastReport;
        if (!report) { this.showToast?.('Ejecuta primero las pruebas de regresión', 'warning'); return; }
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `mdr-regresion-${new Date().toLocaleDateString('en-CA')}.json`;
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    document.addEventListener('keydown', event => {
        if (event.ctrlKey && event.altKey && event.key.toLowerCase() === 't' && global.crm) {
            event.preventDefault();
            global.crm.runRegressionSuite();
        }
    });

})(window);
