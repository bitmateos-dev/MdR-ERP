(function (global) {
    global.CRMModal = {
        open({ title = '', body = '', actions = '' }) {
            this.close();
            const root = document.createElement('div');
            root.id = 'crm-global-modal';
            root.className = 'modal-overlay active';
            root.innerHTML = `<div class="modal"><div class="modal-header"><h3>${title}</h3><button type="button" data-close>&times;</button></div><div class="modal-body">${body}</div><div class="modal-footer">${actions}</div></div>`;
            root.addEventListener('click', e => { if (e.target === root || e.target.closest('[data-close]')) this.close(); });
            document.body.appendChild(root);
            global.CRMEventBus?.emit('ui:modal:opened', { title });
            return root;
        },
        close() { document.getElementById('crm-global-modal')?.remove(); }
    };
})(window);
