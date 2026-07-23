(function (global) {
    const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
    function ensure() {
        if (document.getElementById('automationCenter')) return;
        const overlay = document.createElement('div');
        overlay.id = 'automationCenter'; overlay.className = 'core-overlay';
        overlay.innerHTML = `<section class="core-panel"><header><div><h2><i class="fas fa-bolt"></i> Automatizaciones</h2><p>Reglas activas, comprobaciones y últimas ejecuciones</p></div><button class="core-close" data-auto-close><i class="fas fa-times"></i></button></header><div class="core-toolbar"><button class="btn btn-primary btn-sm" data-auto-scan><i class="fas fa-play"></i> Ejecutar comprobación</button><span id="automationScanTime"></span></div><div class="automation-layout"><div><h3>Reglas</h3><div id="automationRules"></div></div><div><h3>Actividad reciente</h3><div id="automationRuns"></div></div></div></section>`;
        document.body.appendChild(overlay);
    }
    function render() {
        ensure();
        const rules = global.CRMAutomations?.listRules?.() || [];
        const runs = global.CRMAutomations?.listRuns?.(25) || [];
        document.getElementById('automationRules').innerHTML = rules.map(rule => `<label class="automation-rule"><span><strong>${esc(rule.name)}</strong><small>${esc(rule.event)} · ${esc(rule.action)}</small></span><input type="checkbox" data-auto-rule="${esc(rule.id)}" ${rule.enabled?'checked':''}></label>`).join('');
        document.getElementById('automationRuns').innerHTML = runs.length ? runs.map(run => `<div class="automation-run"><span class="run-${esc(run.status)}"></span><div><strong>${esc(run.ruleName)}</strong><small>${new Date(run.createdAt).toLocaleString('es-MX')} · ${esc(run.status)}</small></div></div>`).join('') : '<div class="core-empty">Todavía no hay ejecuciones.</div>';
        document.getElementById('automationScanTime').textContent = global.CRMAutomations?.lastScan ? `Última comprobación: ${new Date(global.CRMAutomations.lastScan).toLocaleString('es-MX')}` : 'Sin comprobaciones';
    }
    function toggle(open) { ensure(); render(); document.getElementById('automationCenter').classList.toggle('is-open', open ?? !document.getElementById('automationCenter').classList.contains('is-open')); }
    document.addEventListener('click', e => {
        if (e.target.closest('[data-auto-close]') || (e.target.id === 'automationCenter')) toggle(false);
        if (e.target.closest('[data-auto-scan]')) { global.CRMAutomations?.scan?.(); render(); global.CRMUI?.toast('Comprobación completada', 'success'); }
    });
    document.addEventListener('change', e => { const id = e.target?.dataset?.autoRule; if (id) { global.CRMAutomations?.toggle?.(id, e.target.checked); render(); } });
    document.addEventListener('keydown', e => { if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'm') { e.preventDefault(); toggle(); } });
    global.CRMEventBus?.on?.('automation:run', () => { if (document.getElementById('automationCenter')?.classList.contains('is-open')) render(); });
    global.CRMAutomationCenter = { open:() => toggle(true), close:() => toggle(false), render };
})(window);
