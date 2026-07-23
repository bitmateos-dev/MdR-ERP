(function (global) {
    const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
    const moduleNames = {dashboard:'Dashboard',clientes:'Clientes',reservas:'Reservas',mesas:'Mesas y salones',inventario:'Inventario',tpv:'TPV',cocina:'Cocina',caja:'Caja',reportes:'Informes',configuracion:'Configuración'};
    function ensure(){
        if(document.getElementById('globalSearch')) return;
        const node=document.createElement('div'); node.id='globalSearch'; node.className='search-overlay';
        node.innerHTML=`<div class="search-command"><div class="search-input-wrap"><i class="fas fa-search"></i><input id="globalSearchInput" autocomplete="off" placeholder="Buscar módulos, clientes, reservas, mesas o productos…"><kbd>Esc</kbd></div><div id="globalSearchResults" class="search-results"></div><footer>Ctrl+K para abrir · Enter para seleccionar</footer></div>`;
        document.body.appendChild(node);
    }
    function modules(){ return Object.entries(moduleNames).map(([id,label])=>({type:'Módulo',title:label,subtitle:'Abrir pantalla',route:id,icon:'layer-group'})); }
    function entities(){
        const d=global.CRM_DATA||{}; const out=[];
        (d.clientes||[]).forEach(x=>out.push({type:'Cliente',title:x.nombre||x.name,subtitle:x.telefono||x.email||'',route:'clientes',icon:'user'}));
        (d.reservas||[]).forEach(x=>out.push({type:'Reserva',title:x.nombre||x.cliente||'Reserva',subtitle:`${x.fecha||''} ${x.hora||''}`,route:'reservas',icon:'calendar'}));
        (d.mesas||[]).forEach(x=>out.push({type:'Mesa',title:`Mesa ${x.numero||x.nombre||x.id}`,subtitle:x.zona||x.salon||'',route:'mesas',icon:'chair'}));
        (d.menu||d.platos||[]).forEach(x=>out.push({type:'Producto',title:x.nombre||x.producto,subtitle:x.categoria||'',route:'tpv',icon:'utensils'}));
        return out;
    }
    function navigate(route){
        close();
        const menu=document.querySelector(`[data-section="${route}"], [data-view="${route}"], [href="#${route}"]`);
        if(menu){ menu.click(); return; }
        if(typeof global.showSection==='function') global.showSection(route);
        else global.CRMRouter?.navigate?.(route);
    }
    function render(query=''){
        const q=query.trim().toLowerCase(); const all=[...modules(),...entities()];
        const results=(q?all.filter(x=>`${x.type} ${x.title} ${x.subtitle}`.toLowerCase().includes(q)):modules()).slice(0,18);
        document.getElementById('globalSearchResults').innerHTML=results.length?results.map((x,i)=>`<button class="search-result ${i===0?'is-active':''}" data-search-route="${esc(x.route)}"><i class="fas fa-${esc(x.icon)}"></i><span><strong>${esc(x.title)}</strong><small>${esc(x.type)}${x.subtitle?' · '+esc(x.subtitle):''}</small></span></button>`).join(''):'<div class="core-empty">No hay resultados.</div>';
    }
    function open(){ensure(); document.getElementById('globalSearch').classList.add('is-open'); render(''); const i=document.getElementById('globalSearchInput'); i.value=''; setTimeout(()=>i.focus(),0);}
    function close(){document.getElementById('globalSearch')?.classList.remove('is-open');}
    document.addEventListener('input',e=>{if(e.target.id==='globalSearchInput')render(e.target.value);});
    document.addEventListener('click',e=>{const r=e.target.closest('[data-search-route]'); if(r)navigate(r.dataset.searchRoute); if(e.target.id==='globalSearch')close();});
    document.addEventListener('keydown',e=>{
        if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();return;}
        if(e.key==='Escape')close();
        if(e.key==='Enter'&&document.getElementById('globalSearch')?.classList.contains('is-open')){const a=document.querySelector('.search-result.is-active')||document.querySelector('.search-result'); if(a)navigate(a.dataset.searchRoute);}
    });
    global.CRMGlobalSearch={open,close};
})(window);
