// ========================================
// MESÓN DE LOS REYES — Aplicación CRM
// ========================================

window.MesonCRM = class MesonCRM {
    constructor() {
        this.currentView = 'login';
        this.currentSucursal = 'todas';
        this.sidebarCollapsed = false;
        this.currentUser = null;

        this.roles = {
            admin: {
                name: 'Administrador',
                views: ['direccion', 'dashboard', 'reservas', 'clientes', 'mesas', 'menu', 'inventario', 'productos', 'platos', 'rentabilidad', 'compras', 'pedidos-compra', 'recepciones', 
                        'tpv', 'comandero', 'cocina', 'pedidos', 'caja', 'sucursales', 'sucursal-plazaviva', 'sucursal-puebla', 'reportes', 
                        'finanzas', 'personal', 'config'],
                canEdit: true,
                canDelete: true,
                canManageUsers: true
            },
            gerente: {
                name: 'Gerente',
                views: ['direccion', 'dashboard', 'reservas', 'clientes', 'mesas', 'menu', 'inventario', 'productos', 'platos', 'rentabilidad', 'compras', 'pedidos-compra', 'recepciones', 
                        'tpv', 'comandero', 'cocina', 'pedidos', 'caja', 'sucursal-plazaviva', 'sucursal-puebla', 'reportes', 
                        'finanzas', 'personal'],
                canEdit: true,
                canDelete: false,
                canManageUsers: false
            },
            camarero: {
                name: 'Camarero',
                views: ['reservas', 'clientes', 'mesas', 'tpv', 'comandero', 'cocina', 'pedidos'],
                canEdit: false,
                canDelete: false,
                canManageUsers: false
            },
            hostess: {
                name: 'Hostess', views: ['reservas','clientes','mesas'], canEdit: true, canDelete: false, canManageUsers: false
            },
            mesero: {
                name: 'Mesero', views: ['mesas','tpv','comandero','pedidos'], canEdit: true, canDelete: false, canManageUsers: false
            },
            jefe_cocina: {
                name: 'Jefe de Cocina', views: ['cocina','inventario','productos','platos','rentabilidad','pedidos'], canEdit: true, canDelete: false, canManageUsers: false
            },
            cocinero: {
                name: 'Cocinero', views: ['cocina','pedidos'], canEdit: true, canDelete: false, canManageUsers: false
            },
            compras: {
                name: 'Compras', views: ['productos', 'platos','rentabilidad','compras','pedidos-compra','recepciones','inventario'], canEdit: true, canDelete: false, canManageUsers: false
            },
            almacen: {
                name: 'Almacén', views: ['inventario','productos','recepciones'], canEdit: true, canDelete: false, canManageUsers: false
            },
            contabilidad: {
                name: 'Contabilidad', views: ['caja','reportes','finanzas'], canEdit: true, canDelete: false, canManageUsers: false
            },
            consulta: {
                name: 'Consulta', views: ['dashboard','reportes'], canEdit: false, canDelete: false, canManageUsers: false
            }
        };

        this.users = [
            { id: 1, username: 'admin', passwordSalt: '2971adcd92c03bdecd87eb87ac67993a', passwordHash: '62f32feab6c7756f4af6e20afda5ef11f74aa27786e999d75e3ef4bafdce7b30', nombre: 'Administrador', rol: 'admin', sucursal: 'todas', avatar: 'AD' },
            { id: 2, username: 'gerente.centro', passwordSalt: 'eac0e3e0239d9f43016b12ad545dbf0d', passwordHash: 'aef9cc5c6d256bf37573c8590250b3003599efbf995115c53ac868a8ae19233f', nombre: 'Carlos Martínez', rol: 'gerente', sucursal: 'plazaviva', avatar: 'CM' },
            { id: 3, username: 'gerente.norte', passwordSalt: '55314917b6fc588ea1d5f62ea2cd40b3', passwordHash: '45ef73cca93909532e531ea01d2a1a1b6d0a0e74aac6cf037b8ff283651ae74f', nombre: 'Laura Gómez', rol: 'gerente', sucursal: 'puebla', avatar: 'LG' },
            { id: 4, username: 'camarero.centro', passwordSalt: '03b832a9d327e256acdc22b4d4bd7f62', passwordHash: 'f32bb2a9fce314c03ada44b7ab98a7e2ead168177e1db8a8e4ee6527fe3b102d', nombre: 'Juan López', rol: 'camarero', sucursal: 'plazaviva', avatar: 'JL' },
            { id: 5, username: 'camarero.norte', passwordSalt: '76d4d1be11b05d5599d24449604613e3', passwordHash: '94e83f1ee714ed75b863e9e9cc5fe4e552c2556b313c6ffc806a2a9da8dc359f', nombre: 'Luis Torres', rol: 'camarero', sucursal: 'puebla', avatar: 'LT' },
            { id: 6, username: 'hostess', passwordSalt: '753ff1e510a30bbed5f5749ac1e84196', passwordHash: '586a1839fc79dc2eac2bda25f4392a3f0cb0a1d9e98b9f88c7090b817570dd4d', nombre: 'Recepción', rol: 'hostess', sucursal: 'plazaviva', avatar: 'HO' },
            { id: 7, username: 'mesero', passwordSalt: 'a73f4f6b0711985653fac42dd5ded81d', passwordHash: '634394e34e20e8f5252fa600d14693f068df2c7f70d714331a697b2a12e8fb33', nombre: 'Mesero Demo', rol: 'mesero', sucursal: 'plazaviva', avatar: 'ME' },
            { id: 8, username: 'cocina', passwordSalt: '86c7806f71a122b1a0cc701dfffa6d49', passwordHash: 'a19a21d438d117b2e085a97244e8eaa110b67ab0e5ab6a5ee2d4600999a81fad', nombre: 'Cocina Demo', rol: 'cocinero', sucursal: 'plazaviva', avatar: 'CO' },
            { id: 9, username: 'almacen', passwordSalt: '7b12ea3faf7177c1322f193dcab229b5', passwordHash: '9321c7f8f5b268dc841eda5ae29b7aa36e56522155c1de637f34e14396de31b6', nombre: 'Almacén Demo', rol: 'almacen', sucursal: 'plazaviva', avatar: 'AL' }
        ];

        window.CRMPermissions?.configure(this.roles);
        window.CRMAuth?.configure(this.users);
        this.configureRouter();

        // init() called after DOM ready
    }

    init() {
        window.CRMCore?.start();
        this.bindEvents();
        const restoredUser = window.CRMAuth?.restore();
        if (restoredUser) {
            this.currentUser = restoredUser;
            this.currentSucursal = restoredUser.sucursal;
            const allowedViews = this.roles[restoredUser.rol].views;
            this.currentView = allowedViews.includes('direccion') ? 'direccion' : (allowedViews.includes('dashboard') ? 'dashboard' : allowedViews[0]);
            document.body.classList.remove('login-page');
            this.renderApp();
        } else {
            this.renderLogin();
        }
        window.CRMEventBus?.emit('app:ready', { app: this });
    }

    configureRouter() {
        if (!window.CRMRouter) return;
        const titles = {
            direccion: ['Centro de Dirección', 'Decisiones, riesgos y estado del negocio'],
            dashboard: ['Dashboard', 'Resumen general'], reservas: ['Reservas', 'Gestión de reservas'],
            clientes: ['Clientes', 'Base de datos de clientes'], mesas: ['Mesas & Salones', 'Mapa de mesas'],
            menu: ['Menú & Carta', 'Gestión del menú'], inventario: ['Inventario', 'Control de stock'],
            platos: ['Escandallos', 'Coste y receta por plato'],
            rentabilidad: ['Rentabilidad e Ingeniería de Menú', 'Beneficio, food cost y decisiones por plato'],
            productos: ['Maestro de Productos', 'Catálogo central del ERP'],
            compras: ['Compras', 'Proveedores, pedidos y recepciones'],
            'pedidos-compra': ['Pedidos de Compra', 'Pedidos a proveedores y control de recepción'],
            recepciones: ['Recepción de Mercancía', 'Recepciones parciales y actualización de inventario'],
            tpv: ['TPV', 'Venta, cobro y emisión de tickets'], comandero: ['Comandero', 'Toma de comandas para móvil y tablet'], cocina: ['Cocina KDS', 'Comandas, tiempos y estados en tiempo real'],
            caja: ['Caja', 'Aperturas, movimientos, arqueos y cierres'], pedidos: ['Pedidos & Cuentas', 'Seguimiento de pedidos'],
            sucursales: ['Gestionar sucursales', 'Administración de sedes, horarios y responsables'],
            'sucursal-plazaviva': ['Sucursal PLAZA VIVA', 'Información operativa de la sucursal'],
            'sucursal-puebla': ['Sucursal Puebla', 'Información operativa de la sucursal'],
            reportes: ['Reportes', 'Análisis y estadísticas'], finanzas: ['Finanzas', 'Ingresos, gastos y beneficios'],
            personal: ['Personal', 'Equipo del Mesón'], config: ['Ajustes', 'Configuración del sistema']
        };
        const renderers = {
            direccion: () => window.CRMModules.render('direccion', { app: this }),
            dashboard: () => window.CRMModules.render('dashboard', { app: this }),
            reservas: () => window.CRMModules.render('reservas', { app: this }),
            clientes: () => window.CRMModules.render('clientes', { app: this }),
            mesas: () => {
                if (window.CRMModules?.has('mesas')) return window.CRMModules.render('mesas', { app: this });
                return this.renderMesasLegacy();
            }, menu: () => this.renderMenu(),
            inventario: () => window.CRMModules.render('inventario', { app: this }),
            productos: () => window.CRMModules.render('productos', { app: this }),
            platos: () => window.CRMModules.render('platos', { app: this }),
            rentabilidad: () => window.CRMModules.render('rentabilidad', { app: this }),
           compras: () => window.CRMModules.render('compras', { app: this }),
            'pedidos-compra': () => window.CRMModules.render('pedidos-compra', { app: this }),
            recepciones: () => window.CRMModules.render('recepciones', { app: this }),
            tpv: () => window.CRMModules.render('tpv', { app: this }),
            comandero: () => window.CRMModules.render('comandero', { app: this }),
            cocina: () => window.CRMModules.render('cocina', { app: this }),
            caja: () => window.CRMModules.render('caja', { app: this }), pedidos: () => this.renderPedidos(),
            sucursales: () => this.renderSucursales(),
            'sucursal-plazaviva': () => this.renderSucursal('plazaviva'), 'sucursal-puebla': () => this.renderSucursal('puebla'),
            reportes: () => window.CRMModules.render('reportes', { app: this }), finanzas: () => this.renderFinanzas(), personal: () => window.CRMModules.render('personal', { app: this }), config: () => window.CRMModules.render('config', { app: this })
        };
        Object.entries(renderers).forEach(([name, render]) => window.CRMRouter.register(name, {
            title: titles[name]?.[0] || name, subtitle: titles[name]?.[1] || '', render,
            canAccess: () => this.hasPermission(name)
        }));

        // Registrar también las sucursales creadas dinámicamente.
        this.syncSucursalRoutes();
    }

    renderLogin() {
        const loginHTML = `
        <div class="login-container">
            <div class="login-box">
                <div class="login-logo">
                    <img src="logo.png" alt="Mesón de los Reyes">
                </div>
                <h2>Iniciar Sesión</h2>
                <p class="login-subtitle">MdR ERP · Cholula, Puebla</p>

                <form id="loginForm" onsubmit="crm.handleLogin(event)">
                    <div class="form-group">
                        <label class="form-label">Usuario</label>
                        <div class="login-input-wrapper">
                            <i class="fas fa-user"></i>
                            <input type="text" class="form-input" id="loginUsername" placeholder="usuario" required autocomplete="username">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Contraseña</label>
                        <div class="login-input-wrapper">
                            <i class="fas fa-lock"></i>
                            <input type="password" class="form-input" id="loginPassword" placeholder="••••••" required autocomplete="current-password">
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary login-btn">
                        <i class="fas fa-sign-in-alt"></i> Entrar
                    </button>
                </form>

                <div class="login-hint">
                    <p><strong>Acceso protegido</strong></p>
                    <p style="margin:0;color:var(--text-secondary);font-size:13px">Las contraseñas ya no se muestran en la pantalla ni se almacenan en texto plano. Solicita tus credenciales al administrador del sistema.</p>
                </div>
            </div>
        </div>`;

        document.body.innerHTML = loginHTML;
        document.body.classList.add('login-page');
    }

    fillLogin(username) {
        const usernameInput = document.getElementById('loginUsername');
        const passwordInput = document.getElementById('loginPassword');
        if (usernameInput) usernameInput.value = username || '';
        if (passwordInput) passwordInput.value = '';
        passwordInput?.focus();
    }

    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const submitButton = e.currentTarget?.querySelector('button[type="submit"]');
        if (submitButton) submitButton.disabled = true;

        let authResult = { ok: false };
        try {
            authResult = await (window.CRMAuth?.login(username, password) || Promise.resolve({ ok: false }));
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
        const user = authResult.user;

        if (authResult.ok && user) {
            this.currentUser = user;
            this.currentSucursal = user.sucursal;

            const allowedViews = this.roles[user.rol].views;
            this.currentView = allowedViews.includes('direccion') ? 'direccion' : (allowedViews.includes('dashboard') ? 'dashboard' : allowedViews[0]);

            document.body.classList.remove('login-page');
            this.renderApp();
            this.showToast(`Bienvenido, ${user.nombre} (${this.roles[user.rol].name})`, 'success');
        } else {
            const message = authResult.reason === 'temporarily_locked'
                ? `Demasiados intentos. Espera ${authResult.retryAfter || 30} segundos.`
                : 'Usuario o contraseña incorrectos';
            this.showToast(message, 'error');
        }
    }

    logout() {
        window.CRMAuth?.logout();
        this.currentUser = null;
        this.currentView = 'login';
        this.currentSucursal = 'todas';
        location.reload();
    }

    hasPermission(view) {
        if (!this.currentUser || !view) return false;
        // Las rutas de detalle de sucursal son dinámicas y no deben depender
        // de que su ID exista previamente en la lista estática del rol.
        if (view.startsWith('sucursal-') && view !== 'sucursales') {
            const sucursalId = view.slice('sucursal-'.length);
            return this.currentUser.rol === 'admin' || this.currentUser.sucursal === sucursalId;
        }
        return window.CRMPermissions?.canView(this.currentUser, view) ?? false;
    }

    registerSucursalRoute(sucursal) {
        if (!sucursal?.id || !window.CRMRouter) return;
        const routeName = `sucursal-${sucursal.id}`;
        window.CRMRouter.register(routeName, {
            title: `Sucursal ${sucursal.nombre || sucursal.id}`,
            subtitle: 'Información operativa de la sucursal',
            render: () => this.renderSucursal(sucursal.id),
            canAccess: () => this.hasPermission(routeName)
        });
    }

    syncSucursalRoutes() {
        (window.DataStore?.getSucursales?.() || []).forEach(sucursal => this.registerSucursalRoute(sucursal));
    }

    canEdit() { return window.CRMPermissions?.canEdit(this.currentUser) ?? false; }

    renderApp() {
        document.body.innerHTML = `
    <div class="app-container">
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-header">
                <div class="logo logo-only">
                    <img src="logo.png" alt="Mesón de los Reyes" class="logo-img-full">
                </div>
                <button class="sidebar-toggle" id="sidebarToggle">
                    <i class="fas fa-bars"></i>
                </button>
            </div>
            <nav class="sidebar-nav" id="sidebarNav"></nav>
            <div class="sidebar-footer">
                <div class="user-profile">
                    <div class="user-avatar">${this.currentUser ? this.currentUser.avatar : 'GM'}</div>
                    <div class="user-info">
                        <p class="user-name">${this.currentUser ? this.currentUser.nombre : 'Gerente'}</p>
                        <p class="user-role">${this.currentUser ? this.roles[this.currentUser.rol].name : 'Admin'}</p>
                    </div>
                    <button class="logout-btn" onclick="crm.logout()" title="Cerrar sesión">
                        <i class="fas fa-sign-out-alt"></i>
                    </button>
                </div>
            </div>
        </aside>
        <main class="main-content">
            <header class="top-bar">
                <div class="top-bar-left">
                    <h1 class="page-title" id="pageTitle">Dashboard</h1>
                    <p class="page-subtitle" id="pageSubtitle">Resumen general</p>
                </div>
                <div class="top-bar-right">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" placeholder="Buscar clientes, reservas..." id="globalSearch">
                    </div>
                    <div class="top-actions">
                        <button class="action-btn" id="qualityCenterButton" title="Centro de Calidad" aria-label="Abrir Centro de Calidad" onclick="crm.openQualityCenter()"><i class="fas fa-shield-heart"></i></button>
                        <button class="action-btn notification-button" id="notificationButton" title="Notificaciones" aria-label="Abrir notificaciones"><i class="fas fa-bell"></i><span class="notification-count" id="notificationCount" hidden>0</span></button>
                        <button class="action-btn" title="Mensajes"><i class="fas fa-envelope"></i></button>
                        <div class="sucursal-selector">
                            <select id="sucursalSelect">
                                <option value="todas">Todas las Sucursales</option>
                                <option value="plazaviva">Sucursal PLAZA VIVA</option>
                                <option value="puebla">Sucursal Puebla</option>
                            </select>
                        </div>
                    </div>
                </div>
            </header>
            <div class="content-area" id="contentArea"></div>
        </main>
    </div>
    <div class="modal-overlay" id="modalOverlay">
        <div class="modal" id="modal">
            <div class="modal-header">
                <h3 id="modalTitle">Título</h3>
                <button class="modal-close" id="modalClose"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body" id="modalBody"></div>
        </div>
    </div>
    <div class="toast-container" id="toastContainer"></div>
    <!-- Scripts loaded in <head> -->`;

        this.renderSidebarNav();
        this.bindEvents();
        this.navigateTo(this.currentView);
    }

    renderSidebarNav() {
        const nav = document.getElementById('sidebarNav');
        if (!nav || !this.currentUser) return;

        const role = this.roles[this.currentUser.rol];
        const views = role.views;
        let html = '';

        const principal = [];
        if (views.includes('direccion')) principal.push({view: 'direccion', icon: 'fa-compass', label: 'Centro de Dirección'});
        if (views.includes('dashboard')) principal.push({view: 'dashboard', icon: 'fa-chart-line', label: 'Dashboard'});
        if (views.includes('reservas')) principal.push({view: 'reservas', icon: 'fa-calendar-alt', label: 'Reservas', badge: 'badgeReservas'});
        if (views.includes('clientes')) principal.push({view: 'clientes', icon: 'fa-users', label: 'Clientes', badge: 'badgeClientes'});

        if (principal.length > 0) {
            html += `<div class="nav-section"><span class="nav-label">Principal</span>`;
            principal.forEach(item => {
                html += `<a href="#" class="nav-link" data-view="${item.view}"><i class="fas ${item.icon}"></i><span>${item.label}</span>${item.badge ? `<span class="badge" id="${item.badge}">${item.badge === 'badgeReservas' ? '12' : '156'}</span>` : ''}</a>`;
            });
            html += `</div>`;
        }

        const operaciones = [];
        if (views.includes('mesas')) operaciones.push({view: 'mesas', icon: 'fa-chair', label: 'Mesas & Salones'});
        if (views.includes('menu')) operaciones.push({view: 'menu', icon: 'fa-utensils', label: 'Menú & Carta'});
        if (views.includes('inventario')) operaciones.push({view: 'inventario', icon: 'fa-boxes', label: 'Inventario', badge: 'badgeInventario'});
        if (views.includes('productos')) operaciones.push({view: 'productos', icon: 'fa-boxes-stacked', label: 'Maestro de Productos'});
        if (views.includes('platos')) operaciones.push({view: 'platos', icon: 'fa-utensils', label: 'Escandallos'});
        if (views.includes('rentabilidad')) operaciones.push({view: 'rentabilidad', icon: 'fa-chart-pie', label: 'Rentabilidad'});
        if (views.includes('compras')) operaciones.push({view: 'compras', icon: 'fa-truck-loading', label: 'Compras'});
        if (views.includes('pedidos-compra')) operaciones.push({view: 'pedidos-compra', icon: 'fa-file-invoice-dollar', label: 'Pedidos de Compra'});
        if (views.includes('recepciones')) operaciones.push({view: 'recepciones', icon: 'fa-dolly', label: 'Recepción de Mercancía'});
        if (views.includes('tpv')) operaciones.push({view: 'tpv', icon: 'fa-cash-register', label: 'TPV'});
        if (views.includes('comandero')) operaciones.push({view: 'comandero', icon: 'fa-mobile-screen-button', label: 'Comandero'});
        if (views.includes('cocina')) operaciones.push({view: 'cocina', icon: 'fa-fire-burner', label: 'Cocina KDS', badge: 'badgeCocina'});
        if (views.includes('pedidos')) operaciones.push({view: 'pedidos', icon: 'fa-receipt', label: 'Pedidos & Cuentas'});
        if (views.includes('caja')) operaciones.push({view: 'caja', icon: 'fa-vault', label: 'Caja', badge: 'badgeCaja'});

        if (operaciones.length > 0) {
            html += `<div class="nav-section"><span class="nav-label">Operaciones</span>`;
            operaciones.forEach(item => {
                html += `<a href="#" class="nav-link" data-view="${item.view}"><i class="fas ${item.icon}"></i><span>${item.label}</span>${item.badge ? `<span class="badge badge-alert" id="${item.badge}">3</span>` : ''}</a>`;
            });
            html += `</div>`;
        }

        // Sucursales section - dynamic from data
        const sucursalesData = DataStore.getSucursales();
        const sucursalesNav = [];

        // Admin sees "Gestionar Sucursales" link
        if (views.includes('sucursales')) {
            sucursalesNav.push({view: 'sucursales', icon: 'fa-store-alt', label: 'Gestionar Sucursales'});
        }

        // Individual sucursal links
        sucursalesData.forEach(s => {
            const viewName = 'sucursal-' + s.id;
            if (views.includes(viewName)) {
                sucursalesNav.push({
                    view: viewName,
                    icon: 'fa-store',
                    label: s.nombre,
                    status: s.estado === 'abierto' ? 'online' : 'offline'
                });
            }
        });

        if (sucursalesNav.length > 0) {
            html += `<div class="nav-section"><span class="nav-label">Sucursales</span>`;
            sucursalesNav.forEach(item => {
                html += `<a href="#" class="nav-link ${item.view.startsWith('sucursal-') && item.view !== 'sucursales' ? 'sucursal-link' : ''}" data-view="${item.view}"><i class="fas ${item.icon}"></i><span>${item.label}</span>${item.status ? `<span class="status-dot ${item.status}"></span>` : ''}</a>`;
            });
            html += `</div>`;
        }

        const analisis = [];
        if (views.includes('reportes')) analisis.push({view: 'reportes', icon: 'fa-chart-bar', label: 'Reportes'});
        if (views.includes('finanzas')) analisis.push({view: 'finanzas', icon: 'fa-peso-sign', label: 'Finanzas'});

        if (analisis.length > 0) {
            html += `<div class="nav-section"><span class="nav-label">Análisis</span>`;
            analisis.forEach(item => {
                html += `<a href="#" class="nav-link" data-view="${item.view}"><i class="fas ${item.icon}"></i><span>${item.label}</span></a>`;
            });
            html += `</div>`;
        }

        const config = [];
        if (views.includes('personal')) config.push({view: 'personal', icon: 'fa-user-tie', label: 'Personal'});
        if (views.includes('config')) config.push({view: 'config', icon: 'fa-cog', label: 'Ajustes'});

        if (config.length > 0) {
            html += `<div class="nav-section"><span class="nav-label">Configuración</span>`;
            config.forEach(item => {
                html += `<a href="#" class="nav-link" data-view="${item.view}"><i class="fas ${item.icon}"></i><span>${item.label}</span></a>`;
            });
            html += `</div>`;
        }

        nav.innerHTML = html;
    }

    bindEvents() {
        const toggle = document.getElementById('sidebarToggle');
        if (toggle) {
            toggle.addEventListener('click', () => {
                document.getElementById('sidebar').classList.toggle('collapsed');
            });
        }

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = link.dataset.view;
                if (view && this.hasPermission(view)) {
                    this.navigateTo(view);
                }
            });
        });

        const sucursalSelect = document.getElementById('sucursalSelect');
        if (sucursalSelect) {
            if (this.currentUser && this.currentUser.rol !== 'admin' && this.currentUser.sucursal !== 'todas') {
                sucursalSelect.innerHTML = `<option value="${this.currentUser.sucursal}">Sucursal ${this.currentUser.sucursal === 'plazaviva' ? 'Centro' : 'Norte'}</option>`;
                sucursalSelect.disabled = true;
            }
            sucursalSelect.addEventListener('change', (e) => {
                this.currentSucursal = e.target.value;
                this.navigateTo(this.currentView);
            });
        }

        const modalClose = document.getElementById('modalClose');
        if (modalClose) modalClose.addEventListener('click', () => this.closeModal());

        const modalOverlay = document.getElementById('modalOverlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) this.closeModal();
            });
        }

        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                if (e.target.value.length >= 2) this.handleSearch(e.target.value);
            });
        }
    }

    navigateTo(view) {
        const result = window.CRMRouter?.navigate(view, { app: this, user: this.currentUser, sucursal: this.currentSucursal });
        if (!result?.ok) {
            if (result?.reason === 'forbidden') {
                this.showToast('No tienes permiso para acceder a esta sección', 'error');
                return;
            }
            const contentArea = document.getElementById('contentArea');
            if (contentArea) {
                const message = result?.reason === 'not-found'
                    ? 'La sección solicitada no existe.'
                    : 'No se pudo cargar esta sección. El resto del CRM sigue disponible.';
                contentArea.innerHTML = `<div class="card"><div class="card-body"><h3>Error de navegación</h3><p>${CRMUtils.escapeHTML(message)}</p><button class="btn btn-primary" onclick="crm.navigateTo('dashboard')">Volver al dashboard</button></div></div>`;
            }
            this.showToast('No se pudo abrir la sección', 'error');
            return;
        }
        this.currentView = view;
        document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.view === view));
        const contentArea = document.getElementById('contentArea');
        const pageTitle = document.getElementById('pageTitle');
        const pageSubtitle = document.getElementById('pageSubtitle');
        if (pageTitle) pageTitle.textContent = result.route.title;
        if (pageSubtitle) pageSubtitle.textContent = result.route.subtitle;
        if (contentArea) contentArea.innerHTML = result.html;
    }

    getToday() {
        return CRMUtils.today();
    }

    // ==================== DASHBOARD ====================
    renderDashboard() {
        return window.dashboardModule.render({ sucursal: this.currentSucursal });
    }

    // ==================== RESERVAS ====================
    renderReservasLegacy() {
        const filtro = {};
        if (this.currentSucursal !== 'todas') filtro.sucursal = this.currentSucursal;

        const desde = this.reservaFiltroDesde || this.reservaFiltroFecha || '';
        const hasta = this.reservaFiltroHasta || '';
        const estado = this.reservaFiltroEstado || '';
        const buscar = this.reservaFiltroBuscar || '';
        const vista = this.reservaVista || 'tabla';
        const porPagina = Number(this.reservaPorPagina || 25);
        let pagina = Number(this.reservaPagina || 1);
        const esc = value => CRMUtils.escapeHTML(value ?? '');

        let reservas = DataStore.getReservas(filtro);
        if (desde) reservas = reservas.filter(r => r.fecha >= desde);
        if (hasta) reservas = reservas.filter(r => r.fecha <= hasta);
        if (estado) reservas = reservas.filter(r => r.estado === estado);
        if (buscar) {
            const q = buscar.toLowerCase();
            reservas = reservas.filter(r => [r.clienteNombre, r.telefono, r.mesa, r.notas, r.camarero]
                .some(v => String(v || '').toLowerCase().includes(q)));
        }
        reservas.sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));

        const canEdit = this.canEdit();
        const canDelete = this.currentUser && this.roles[this.currentUser.rol].canDelete;
        const totalPaginas = Math.max(1, Math.ceil(reservas.length / porPagina));
        pagina = Math.min(Math.max(1, pagina), totalPaginas);
        this.reservaPagina = pagina;
        const inicio = (pagina - 1) * porPagina;
        const visibles = reservas.slice(inicio, inicio + porPagina);
        const resumen = {
            total: reservas.length,
            personas: reservas.filter(r => r.estado !== 'cancelada').reduce((sum, r) => sum + Number(r.personas || 0), 0),
            pendientes: reservas.filter(r => r.estado === 'pendiente').length,
            confirmadas: reservas.filter(r => r.estado === 'confirmada').length
        };
        const pages = Array.from({length: totalPaginas}, (_,i)=>i+1).filter(n => n===1 || n===totalPaginas || Math.abs(n-pagina)<=2);
        let last = 0;
        const pagination = pages.map(n => {
            const gap = last && n-last>1 ? '<span class="client-page-gap">…</span>' : '';
            last=n;
            return `${gap}<button class="client-page-btn ${n===pagina?'active':''}" onclick="crm.reservaPagina=${n};crm.navigateTo('reservas')">${n}</button>`;
        }).join('');

        return `
        <div class="view-section reservas-database-view">
            <div class="operational-summary">
                <div><span>Registros</span><strong>${resumen.total}</strong></div>
                <div><span>Comensales</span><strong>${resumen.personas}</strong></div>
                <div><span>Pendientes</span><strong>${resumen.pendientes}</strong></div>
                <div><span>Confirmadas</span><strong>${resumen.confirmadas}</strong></div>
            </div>
            <div class="card reservation-database-card">
                <div class="card-header responsive-card-header">
                    <h3 class="card-title"><i class="fas fa-database"></i> Base de datos de reservas</h3>
                    <div class="header-actions">
                        <button class="btn btn-sm ${vista === 'tabla' ? 'btn-primary' : 'btn-secondary'}" onclick="crm.reservaVista='tabla';crm.navigateTo('reservas')"><i class="fas fa-table"></i> Registros</button>
                        <button class="btn btn-sm ${vista === 'agenda' ? 'btn-primary' : 'btn-secondary'}" onclick="crm.reservaVista='agenda';crm.navigateTo('reservas')"><i class="fas fa-stream"></i> Agenda</button>
                        <button class="btn btn-secondary" onclick="crm.exportarReservasCSV()"><i class="fas fa-file-csv"></i> Exportar</button>
                        ${canEdit ? `<button class="btn btn-primary" onclick="crm.nuevaReserva()"><i class="fas fa-plus"></i> Nueva reserva</button>` : ''}
                    </div>
                </div>
                <div class="card-body filters-row reservation-db-filters">
                    <label class="compact-filter"><span>Desde</span><input type="date" class="form-input" value="${esc(desde)}" onchange="crm.reservaFiltroDesde=this.value;crm.reservaPagina=1;crm.navigateTo('reservas')"></label>
                    <label class="compact-filter"><span>Hasta</span><input type="date" class="form-input" value="${esc(hasta)}" onchange="crm.reservaFiltroHasta=this.value;crm.reservaPagina=1;crm.navigateTo('reservas')"></label>
                    <select class="form-select" onchange="crm.reservaFiltroEstado=this.value;crm.reservaPagina=1;crm.navigateTo('reservas')">
                        <option value="">Todos los estados</option>
                        ${['confirmada','pendiente','sentados','pagada','cancelada'].map(e => `<option value="${e}" ${estado === e ? 'selected' : ''}>${e.charAt(0).toUpperCase()+e.slice(1)}</option>`).join('')}
                    </select>
                    <div class="search-box operational-search"><i class="fas fa-search"></i><input type="text" placeholder="Cliente, teléfono, mesa, notas..." value="${esc(buscar)}" onchange="crm.reservaFiltroBuscar=this.value;crm.reservaPagina=1;crm.navigateTo('reservas')"></div>
                    <select class="form-select reservation-page-size" onchange="crm.reservaPorPagina=Number(this.value);crm.reservaPagina=1;crm.navigateTo('reservas')">
                        ${[10,25,50,100].map(n=>`<option value="${n}" ${porPagina===n?'selected':''}>${n} por página</option>`).join('')}
                    </select>
                    ${(desde || hasta || estado || buscar) ? `<button class="btn btn-secondary" onclick="crm.reservaFiltroDesde='';crm.reservaFiltroHasta='';crm.reservaFiltroFecha='';crm.reservaFiltroEstado='';crm.reservaFiltroBuscar='';crm.reservaPagina=1;crm.navigateTo('reservas')"><i class="fas fa-times"></i> Limpiar</button>` : ''}
                </div>
                ${vista === 'agenda' ? this.renderAgendaReservas(reservas, canEdit) : `
                <div class="reservation-table-shell">
                    <table class="data-table reservation-database-table">
                        <thead><tr><th>ID</th><th>Fecha</th><th>Hora</th><th>Cliente</th><th>Teléfono</th><th>Personas</th><th>Mesa</th><th>Sucursal</th><th>Estado</th><th>Camarero</th><th>Observaciones</th><th>Acciones</th></tr></thead>
                        <tbody>${visibles.length ? visibles.map(r => `<tr>
                            <td class="record-id">#${esc(r.id)}</td><td>${esc(r.fecha)}</td><td><strong>${esc(r.hora)}</strong></td>
                            <td><button class="reservation-record-link" onclick="crm.verReserva(${Number(r.id)})">${esc(r.clienteNombre)}</button></td>
                            <td>${r.telefono ? `<a href="tel:${esc(r.telefono)}">${esc(r.telefono)}</a>` : '—'}</td>
                            <td class="numeric-cell">${Number(r.personas||0)}</td><td>${esc(r.mesa||'Sin asignar')}</td>
                            <td><span class="tag tag-sucursal-${esc(r.sucursal)}">${r.sucursal === 'plazaviva' ? 'PLAZA VIVA' : 'Puebla'}</span></td>
                            <td><span class="tag tag-${r.estado === 'confirmada' ? 'success' : r.estado === 'pendiente' ? 'warning' : r.estado === 'cancelada' ? 'danger' : 'info'}">${esc(r.estado)}</span></td>
                            <td>${esc(r.camarero||'—')}</td><td class="reservation-notes-cell" title="${esc(r.notas||'')}">${esc(r.notas||'—')}</td>
                            <td class="reservation-actions-cell"><button class="btn btn-sm btn-secondary" onclick="crm.verReserva(${Number(r.id)})"><i class="fas fa-eye"></i></button>${canEdit ? `<button class="btn btn-sm btn-secondary" onclick="crm.editarReserva(${Number(r.id)})"><i class="fas fa-edit"></i></button>` : ''}${canDelete ? `<button class="btn btn-sm btn-secondary danger-text" onclick="crm.eliminarReserva(${Number(r.id)})"><i class="fas fa-trash"></i></button>` : ''}</td>
                        </tr>`).join('') : '<tr><td colspan="12" class="empty-table">No hay reservas que coincidan con los filtros</td></tr>'}</tbody>
                    </table>
                </div>
                <div class="client-table-footer client-pagination-footer"><span><i class="fas fa-list"></i> ${reservas.length ? `${inicio+1}-${Math.min(inicio+porPagina,reservas.length)}` : '0'} de ${reservas.length} registros</span><div class="client-pagination"><button class="client-page-btn" ${pagina===1?'disabled':''} onclick="crm.reservaPagina=${pagina-1};crm.navigateTo('reservas')"><i class="fas fa-chevron-left"></i></button>${pagination}<button class="client-page-btn" ${pagina===totalPaginas?'disabled':''} onclick="crm.reservaPagina=${pagina+1};crm.navigateTo('reservas')"><i class="fas fa-chevron-right"></i></button></div></div>`}
            </div>
        </div>`;
    }

    exportarReservasCSV() {
        const filtro = {};
        if (this.currentSucursal !== 'todas') filtro.sucursal = this.currentSucursal;
        let rows = DataStore.getReservas(filtro);
        const desde = this.reservaFiltroDesde || this.reservaFiltroFecha || '';
        const hasta = this.reservaFiltroHasta || '';
        const estado = this.reservaFiltroEstado || '';
        const buscar = (this.reservaFiltroBuscar || '').toLowerCase();
        if (desde) rows = rows.filter(r => r.fecha >= desde);
        if (hasta) rows = rows.filter(r => r.fecha <= hasta);
        if (estado) rows = rows.filter(r => r.estado === estado);
        if (buscar) rows = rows.filter(r => [r.clienteNombre,r.telefono,r.mesa,r.notas,r.camarero].some(v=>String(v||'').toLowerCase().includes(buscar)));
        const quote = v => `"${String(v ?? '').replace(/"/g,'""')}"`;
        const csv = ['ID;Fecha;Hora;Cliente;Telefono;Personas;Mesa;Sucursal;Estado;Camarero;Observaciones', ...rows.map(r => [r.id,r.fecha,r.hora,r.clienteNombre,r.telefono,r.personas,r.mesa,r.sucursal,r.estado,r.camarero,r.notas].map(quote).join(';'))].join('\n');
        const blob = new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8'});
        const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`reservas_${CRMUtils.today()}.csv`; a.click(); URL.revokeObjectURL(a.href);
        this.showToast(`${rows.length} reservas exportadas`, 'success');
    }

    renderAgendaReservas(reservas, canEdit) {
        if (!reservas.length) return '<div class="empty-operational"><i class="fas fa-calendar-times"></i><strong>Sin reservas</strong><span>No hay resultados para los filtros seleccionados.</span></div>';
        const grupos = reservas.reduce((acc, r) => { (acc[r.fecha] ||= []).push(r); return acc; }, {});
        return `<div class="agenda-board">${Object.entries(grupos).map(([fecha, items]) => `
            <section class="agenda-day">
                <div class="agenda-date"><span>${CRMUtils.formatDate ? CRMUtils.formatDate(fecha) : fecha}</span><small>${items.length} reservas · ${items.reduce((s,r)=>s+Number(r.personas||0),0)} personas</small></div>
                <div class="agenda-items">${items.map(r => `
                    <article class="agenda-reservation estado-${r.estado}">
                        <div class="agenda-hour">${r.hora}</div>
                        <div class="agenda-main"><strong>${r.clienteNombre}</strong><span><i class="fas fa-users"></i> ${r.personas} · <i class="fas fa-chair"></i> ${r.mesa}</span>${r.notas ? `<small>${r.notas}</small>` : ''}</div>
                        <span class="tag tag-${r.estado === 'confirmada' ? 'success' : r.estado === 'pendiente' ? 'warning' : r.estado === 'cancelada' ? 'danger' : 'info'}">${r.estado}</span>
                        <div class="agenda-actions"><button class="btn btn-sm btn-secondary" onclick="crm.verReserva(${r.id})"><i class="fas fa-eye"></i></button>${canEdit ? `<button class="btn btn-sm btn-secondary" onclick="crm.editarReserva(${r.id})"><i class="fas fa-edit"></i></button>` : ''}</div>
                    </article>`).join('')}</div>
            </section>`).join('')}</div>`;
    }

    nuevaReserva() {
        if (!this.canEdit()) { this.showToast('No tienes permiso para crear reservas', 'error'); return; }

        const clientes = DataStore.getClientes();
        const hoy = this.getToday();

        this.openModal('Nueva Reserva', `
            <form onsubmit="crm.guardarNuevaReserva(event)">
                <div class="form-group">
                    <label class="form-label">Cliente *</label>
                    <select class="form-select" id="nrCliente" required>
                        <option value="">Seleccionar cliente...</option>
                        ${clientes.map(c => `<option value="${c.id}">${c.nombre} (${c.telefono})</option>`).join('')}
                        <option value="nuevo">+ Nuevo cliente</option>
                    </select>
                </div>
                <div id="nrNuevoCliente" style="display:none;">
                    <div class="form-group"><label class="form-label">Nombre del nuevo cliente *</label><input type="text" class="form-input" id="nrNuevoClienteNombre"></div>
                    <div class="form-group"><label class="form-label">Teléfono *</label><input type="text" class="form-input" id="nrNuevoClienteTel"></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Fecha *</label><input type="date" class="form-input" id="nrFecha" value="${hoy}" required></div>
                    <div class="form-group"><label class="form-label">Hora *</label><input type="time" class="form-input" id="nrHora" value="21:00" required></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Personas *</label><input type="number" class="form-input" id="nrPersonas" min="1" max="20" value="2" required></div>
                    <div class="form-group"><label class="form-label">Mesa *</label><input type="text" class="form-input" id="nrMesa" placeholder="Ej: Mesa 5, Terraza 2" required></div>
                </div>
                <div class="form-group">
                    <label class="form-label">Sucursal *</label>
                    <select class="form-select" id="nrSucursal" required>
                        ${this.currentUser && this.currentUser.rol !== 'admin' && this.currentUser.sucursal !== 'todas' 
                            ? `<option value="${this.currentUser.sucursal}">${this.currentUser.sucursal === 'plazaviva' ? 'Sucursal PLAZA VIVA' : 'Sucursal Puebla'}</option>`
                            : `<option value="plazaviva">Sucursal PLAZA VIVA</option><option value="puebla">Sucursal Puebla</option>`
                        }
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Estado</label>
                    <select class="form-select" id="nrEstado">
                        <option value="confirmada" selected>Confirmada</option>
                        <option value="pendiente">Pendiente</option>
                    </select>
                </div>
                <div class="form-group"><label class="form-label">Notas</label><textarea class="form-textarea" id="nrNotas" placeholder="Alergias, ocasión especial, preferencias..."></textarea></div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Reserva</button>
                </div>
            </form>
            <script>
                document.getElementById('nrCliente').addEventListener('change', function() {
                    document.getElementById('nrNuevoCliente').style.display = this.value === 'nuevo' ? 'block' : 'none';
                });
            </script>
        `);
    }

    guardarNuevaReserva(e) {
        e.preventDefault();
        const clienteId = document.getElementById('nrCliente').value;
        let clienteNombre, clienteIdFinal;

        if (clienteId === 'nuevo') {
            clienteNombre = document.getElementById('nrNuevoClienteNombre').value.trim();
            const telefono = document.getElementById('nrNuevoClienteTel').value.trim();
            if (!clienteNombre || !telefono) {
                this.showToast('Completa los datos del nuevo cliente', 'warning');
                return;
            }
            // Create new client
            const nuevoCliente = {
                nombre: clienteNombre,
                telefono: telefono,
                email: '',
                tipo: 'Nuevo',
                visitas: 1,
                gastoTotal: 0,
                ultimaVisita: this.getToday(),
                preferencias: '',
                alergias: '',
                cumpleanos: '',
                sucursalFavorita: document.getElementById('nrSucursal').value,
                rating: 5.0,
                notas: 'Cliente creado desde reserva'
            };
            const c = DataStore.addCliente(nuevoCliente);
            clienteIdFinal = c.id;
            clienteNombre = c.nombre;
        } else {
            const c = DataStore.getClienteById(parseInt(clienteId));
            clienteIdFinal = c.id;
            clienteNombre = c.nombre;
        }

        const nuevaReserva = {
            clienteId: clienteIdFinal,
            clienteNombre: clienteNombre,
            fecha: document.getElementById('nrFecha').value,
            hora: document.getElementById('nrHora').value,
            personas: parseInt(document.getElementById('nrPersonas').value),
            mesa: document.getElementById('nrMesa').value,
            sucursal: document.getElementById('nrSucursal').value,
            estado: document.getElementById('nrEstado').value,
            notas: document.getElementById('nrNotas').value,
            creada: this.getToday()
        };

        DataStore.addReserva(nuevaReserva);
        this.closeModal();
        this.showToast('Reserva creada correctamente', 'success');
        this.navigateTo('reservas');
    }

    verReserva(id) {
        const r = DataStore.getReservas().find(res => res.id === id);
        if (!r) return;

        const canEdit = this.canEdit();

        this.openModal(`Reserva #${r.id}`, `
            <div class="form-group"><label class="form-label">Cliente</label><input type="text" class="form-input" value="${r.clienteNombre}" readonly></div>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Fecha</label><input type="text" class="form-input" value="${r.fecha}" readonly></div>
                <div class="form-group"><label class="form-label">Hora</label><input type="text" class="form-input" value="${r.hora}" readonly></div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Personas</label><input type="text" class="form-input" value="${r.personas}" readonly></div>
                <div class="form-group"><label class="form-label">Mesa</label><input type="text" class="form-input" value="${r.mesa}" readonly></div>
            </div>
            <div class="form-group"><label class="form-label">Sucursal</label><input type="text" class="form-input" value="${r.sucursal === 'plazaviva' ? 'Sucursal PLAZA VIVA' : 'Sucursal Puebla'}" readonly></div>
            <div class="form-group"><label class="form-label">Estado</label><input type="text" class="form-input" value="${r.estado.toUpperCase()}" readonly></div>
            <div class="form-group"><label class="form-label">Notas</label><textarea class="form-textarea" readonly>${r.notas || 'Sin notas'}</textarea></div>
            <div class="form-group"><label class="form-label">Creada el</label><input type="text" class="form-input" value="${r.creada}" readonly></div>
            ${canEdit ? `<div style="display:flex;gap:12px;justify-content:flex-end;margin-top:16px;"><button class="btn btn-primary" onclick="crm.closeModal();crm.editarReserva(${r.id})"><i class="fas fa-edit"></i> Editar Reserva</button></div>` : ''}
        `);
    }

    editarReserva(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para editar', 'error'); return; }

        const r = DataStore.getReservas().find(res => res.id === id);
        if (!r) return;

        const estados = ['confirmada', 'pendiente', 'sentados', 'pagada', 'cancelada'];

        this.openModal(`Editar Reserva #${r.id}`, `
            <form onsubmit="crm.guardarEditarReserva(event, ${r.id})">
                <div class="form-group"><label class="form-label">Cliente</label><input type="text" class="form-input" value="${r.clienteNombre}" readonly></div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Fecha *</label><input type="date" class="form-input" id="erFecha" value="${r.fecha}" required></div>
                    <div class="form-group"><label class="form-label">Hora *</label><input type="time" class="form-input" id="erHora" value="${r.hora}" required></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Personas *</label><input type="number" class="form-input" id="erPersonas" min="1" max="20" value="${r.personas}" required></div>
                    <div class="form-group"><label class="form-label">Mesa *</label><input type="text" class="form-input" id="erMesa" value="${r.mesa}" required></div>
                </div>
                <div class="form-group">
                    <label class="form-label">Estado</label>
                    <select class="form-select" id="erEstado">
                        ${estados.map(e => `<option value="${e}" ${r.estado === e ? 'selected' : ''}>${e.charAt(0).toUpperCase() + e.slice(1)}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group"><label class="form-label">Notas</label><textarea class="form-textarea" id="erNotas">${r.notas || ''}</textarea></div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Cambios</button>
                </div>
            </form>
        `);
    }

    guardarEditarReserva(e, id) {
        e.preventDefault();
        DataStore.updateReserva(id, {
            fecha: document.getElementById('erFecha').value,
            hora: document.getElementById('erHora').value,
            personas: parseInt(document.getElementById('erPersonas').value),
            mesa: document.getElementById('erMesa').value,
            estado: document.getElementById('erEstado').value,
            notas: document.getElementById('erNotas').value
        });
        this.closeModal();
        this.showToast('Reserva actualizada correctamente', 'success');
        this.navigateTo('reservas');
    }

    eliminarReserva(id) {
        if (!this.currentUser || !this.roles[this.currentUser.rol].canDelete) {
            this.showToast('No tienes permiso para eliminar', 'error');
            return;
        }
        if (!confirm('¿Estás seguro de que quieres eliminar esta reserva? Esta acción no se puede deshacer.')) return;

        if (DataStore.deleteReserva(id)) {
            this.showToast('Reserva eliminada correctamente', 'success');
            this.navigateTo('reservas');
        } else {
            this.showToast('No se pudo eliminar la reserva', 'error');
        }
    }
// ==================== CLIENTES ====================
    getClienteInsights(cliente) {
        const reservas = DataStore.getReservas().filter(r => r.clienteId === cliente.id);
        const completadas = reservas.filter(r => ['sentada','completada','confirmada'].includes(r.estado));
        const canceladas = reservas.filter(r => r.estado === 'cancelada');
        const puntos = Number.isFinite(cliente.puntos) ? cliente.puntos : Math.floor((cliente.gastoTotal || 0) / 10);
        const ticketMedio = cliente.visitas ? (cliente.gastoTotal || 0) / cliente.visitas : 0;
        const proxima = reservas.filter(r => `${r.fecha} ${r.hora}` >= CRMUtils.today()).sort((a,b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))[0];
        const nivel = puntos >= 700 ? 'Oro' : puntos >= 300 ? 'Plata' : 'Bronce';
        return { reservas, completadas, canceladas, puntos, ticketMedio, proxima, nivel };
    }

    renderClientesLegacy() {
        const clientes = DataStore.getClientes();
        const filtroTipo = this.clienteFiltroTipo || '';
        const filtroBuscar = this.clienteFiltroBuscar || '';
        const orden = this.clienteOrden || 'gasto';
        const pageSize = Number(this.clientePageSize || 25);
        let page = Math.max(1, Number(this.clientePage || 1));
        this.clientesSeleccionados = Array.isArray(this.clientesSeleccionados) ? this.clientesSeleccionados : [];
        this.clienteColumnasOcultas = Array.isArray(this.clienteColumnasOcultas) ? this.clienteColumnasOcultas : [];
        const selectedIds = new Set(this.clientesSeleccionados.map(Number));
        const visible = key => !this.clienteColumnasOcultas.includes(key);
        let filtered = [...clientes];

        if (filtroTipo) filtered = filtered.filter(c => c.tipo === filtroTipo);
        if (filtroBuscar) {
            const q = filtroBuscar.toLowerCase();
            filtered = filtered.filter(c => [
                c.id, c.nombre, c.telefono, c.email, c.tipo, c.preferencias,
                c.alergias, c.notas, c.ultimaVisita, c.sucursalFavorita
            ].some(v => String(v || '').toLowerCase().includes(q)));
        }

        filtered.sort((a, b) => {
            if (orden === 'nombre') return String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es');
            if (orden === 'visitas') return (b.visitas || 0) - (a.visitas || 0);
            if (orden === 'ultimaVisita') return String(b.ultimaVisita || '').localeCompare(String(a.ultimaVisita || ''));
            return (b.gastoTotal || 0) - (a.gastoTotal || 0);
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        if (page > totalPages) page = totalPages;
        this.clientePage = page;
        const startIndex = (page - 1) * pageSize;
        const pageRecords = filtered.slice(startIndex, startIndex + pageSize);

        const totalGasto = clientes.reduce((sum, c) => sum + (c.gastoTotal || 0), 0);
        const totalVisitas = clientes.reduce((sum, c) => sum + (c.visitas || 0), 0);
        const vip = clientes.filter(c => c.tipo === 'VIP').length;
        const fechaActiva = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
        const activos = clientes.filter(c => c.ultimaVisita && c.ultimaVisita >= fechaActiva).length;
        const ticket = totalVisitas ? totalGasto / totalVisitas : 0;
        const canEdit = this.canEdit();
        const canDelete = this.currentUser && this.roles[this.currentUser.rol].canDelete;
        const esc = value => CRMUtils.escapeHTML(value ?? '');

        const rows = pageRecords.map(c => {
            const insights = this.getClienteInsights(c);
            const iniciales = String(c.nombre || '?').split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
            const alergias = c.alergias && c.alergias !== 'Ninguna' ? c.alergias : '';
            const tagClass = c.tipo === 'VIP' ? 'danger' : c.tipo === 'Regular' ? 'info' : 'warning';
            const checked = selectedIds.has(Number(c.id)) ? 'checked' : '';
            return `<tr class="${checked ? 'client-row-selected' : ''}">
                <td class="client-select-cell"><input type="checkbox" ${checked} aria-label="Seleccionar ${esc(c.nombre)}" onclick="event.stopPropagation();crm.toggleClienteSeleccion(${Number(c.id)},this.checked)"></td>
                ${visible('id') ? `<td class="client-id-cell">#${esc(c.id)}</td>` : ''}
                <td class="client-name-cell">
                    <button class="client-record-link" onclick="crm.verCliente(${Number(c.id)})" title="Abrir ficha de ${esc(c.nombre)}">
                        <span class="client-table-avatar">${esc(iniciales)}</span>
                        <span><strong>${esc(c.nombre)}</strong><small>${esc(c.email || 'Sin correo')}</small></span>
                    </button>
                </td>
                ${visible('telefono') ? `<td><a class="client-contact-link" href="tel:${esc(c.telefono)}">${esc(c.telefono || '—')}</a></td>` : ''}
                ${visible('tipo') ? `<td><span class="tag tag-${tagClass}">${esc(c.tipo || 'Nuevo')}</span></td>` : ''}
                ${visible('visitas') ? `<td class="numeric-cell">${CRMUtils.number(c.visitas || 0)}</td>` : ''}
                ${visible('gasto') ? `<td class="numeric-cell"><strong>${CRMUtils.currency(c.gastoTotal || 0)}</strong></td>` : ''}
                ${visible('ticket') ? `<td class="numeric-cell">${CRMUtils.currency(insights.ticketMedio)}</td>` : ''}
                ${visible('ultimaVisita') ? `<td>${esc(c.ultimaVisita || 'Sin visitas')}</td>` : ''}
                ${visible('preferencias') ? `<td class="client-text-cell" title="${esc(c.preferencias || '')}">${esc(c.preferencias || 'Sin registrar')}</td>` : ''}
                ${visible('alergias') ? `<td class="client-text-cell ${alergias ? 'allergy-cell' : ''}" title="${esc(alergias)}">${alergias ? `<i class="fas fa-triangle-exclamation"></i> ${esc(alergias)}` : 'Ninguna'}</td>` : ''}
                <td class="client-actions-cell">
                    <button class="btn btn-sm btn-secondary" onclick="crm.verCliente(${Number(c.id)})" title="Ver ficha"><i class="fas fa-eye"></i></button>
                    ${canEdit ? `<button class="btn btn-sm btn-secondary" onclick="crm.editarCliente(${Number(c.id)})" title="Editar"><i class="fas fa-edit"></i></button>` : ''}
                    ${canDelete ? `<button class="btn btn-sm btn-secondary danger-text" onclick="crm.eliminarCliente(${Number(c.id)})" title="Eliminar"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>`;
        }).join('');

        const pageButtons = Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(n => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
            .map((n, i, arr) => {
                const previous = arr[i - 1];
                const gap = previous && n - previous > 1 ? '<span class="client-page-gap">…</span>' : '';
                return `${gap}<button class="client-page-btn ${n === page ? 'active' : ''}" onclick="crm.clientePage=${n};crm.navigateTo('clientes')">${n}</button>`;
            }).join('');

        return `
        <div class="view-section clientes-database-view">
            <div class="operational-summary client-summary">
                <div><span>Registros</span><strong>${clientes.length}</strong></div>
                <div><span>VIP</span><strong>${vip}</strong></div>
                <div><span>Activos 90 días</span><strong>${activos}</strong></div>
                <div><span>Ticket medio</span><strong>${CRMUtils.currency(ticket)}</strong></div>
            </div>
            <div class="card client-database-card">
                <div class="card-header responsive-card-header">
                    <div>
                        <h3 class="card-title"><i class="fas fa-database"></i> Base de datos de clientes</h3>
                        <p class="card-subtitle">${filtered.length} de ${clientes.length} registros. Pulsa un nombre para abrir su ficha completa.</p>
                    </div>
                    <div class="client-db-header-actions">
                        <details class="client-columns-menu"><summary class="btn btn-secondary"><i class="fas fa-table-columns"></i> Columnas</summary><div class="client-columns-popover">
                            ${[['id','ID'],['telefono','Teléfono'],['tipo','Tipo'],['visitas','Visitas'],['gasto','Gasto total'],['ticket','Ticket medio'],['ultimaVisita','Última visita'],['preferencias','Preferencias'],['alergias','Alergias']].map(([key,label]) => `<label><input type="checkbox" ${visible(key)?'checked':''} onchange="crm.toggleClienteColumna('${key}',this.checked)"> ${label}</label>`).join('')}
                        </div></details>
                        <button class="btn btn-secondary" onclick="crm.exportarClientesCSV()"><i class="fas fa-file-csv"></i> Exportar CSV</button>
                        ${canEdit ? `<button class="btn btn-primary" onclick="crm.nuevoCliente()"><i class="fas fa-plus"></i> Nuevo cliente</button>` : ''}
                    </div>
                </div>
                <div class="filters-row client-db-filters">
                    <select class="form-select" aria-label="Filtrar por tipo" onchange="crm.clienteFiltroTipo=this.value;crm.clientePage=1;crm.navigateTo('clientes')">
                        <option value="">Todos los tipos</option>
                        <option value="VIP" ${filtroTipo === 'VIP' ? 'selected' : ''}>VIP</option>
                        <option value="Regular" ${filtroTipo === 'Regular' ? 'selected' : ''}>Regular</option>
                        <option value="Nuevo" ${filtroTipo === 'Nuevo' ? 'selected' : ''}>Nuevo</option>
                    </select>
                    <select class="form-select" aria-label="Ordenar clientes" onchange="crm.clienteOrden=this.value;crm.clientePage=1;crm.navigateTo('clientes')">
                        <option value="gasto" ${orden === 'gasto' ? 'selected' : ''}>Mayor gasto</option>
                        <option value="visitas" ${orden === 'visitas' ? 'selected' : ''}>Más visitas</option>
                        <option value="ultimaVisita" ${orden === 'ultimaVisita' ? 'selected' : ''}>Última visita</option>
                        <option value="nombre" ${orden === 'nombre' ? 'selected' : ''}>Nombre A–Z</option>
                    </select>
                    <select class="form-select client-page-size" aria-label="Registros por página" onchange="crm.clientePageSize=Number(this.value);crm.clientePage=1;crm.navigateTo('clientes')">
                        <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 por página</option>
                        <option value="25" ${pageSize === 25 ? 'selected' : ''}>25 por página</option>
                        <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 por página</option>
                        <option value="100" ${pageSize === 100 ? 'selected' : ''}>100 por página</option>
                    </select>
                    <div class="search-box operational-search client-db-search">
                        <i class="fas fa-search"></i>
                        <input type="search" placeholder="Buscar en todos los campos..." value="${esc(filtroBuscar)}" onsearch="crm.clienteFiltroBuscar=this.value;crm.clientePage=1;crm.navigateTo('clientes')" onchange="crm.clienteFiltroBuscar=this.value;crm.clientePage=1;crm.navigateTo('clientes')">
                    </div>
                    <button class="btn btn-secondary" onclick="crm.clienteFiltroBuscar=document.querySelector('.client-db-search input')?.value||'';crm.clientePage=1;crm.navigateTo('clientes')"><i class="fas fa-search"></i> Buscar</button>
                    ${(filtroTipo || filtroBuscar) ? `<button class="btn btn-secondary" onclick="crm.clienteFiltroTipo='';crm.clienteFiltroBuscar='';crm.clientePage=1;crm.navigateTo('clientes')"><i class="fas fa-times"></i> Limpiar</button>` : ''}
                </div>
                ${this.clientesSeleccionados.length ? `<div class="client-bulk-toolbar">
                    <strong>${this.clientesSeleccionados.length} seleccionados</strong>
                    <select class="form-select" id="clienteBulkTipo"><option value="">Cambiar tipo…</option><option value="VIP">VIP</option><option value="Regular">Regular</option><option value="Nuevo">Nuevo</option></select>
                    ${canEdit ? `<button class="btn btn-secondary" onclick="crm.cambiarTipoClientesSeleccionados()"><i class="fas fa-tags"></i> Aplicar</button>` : ''}
                    <button class="btn btn-secondary" onclick="crm.exportarClientesSeleccionadosCSV()"><i class="fas fa-file-export"></i> Exportar selección</button>
                    ${canDelete ? `<button class="btn btn-secondary danger-text" onclick="crm.eliminarClientesSeleccionados()"><i class="fas fa-trash"></i> Eliminar</button>` : ''}
                    <button class="btn btn-secondary" onclick="crm.limpiarSeleccionClientes()"><i class="fas fa-xmark"></i> Limpiar</button>
                </div>` : ''}
                <div class="client-table-shell">
                    <table class="data-table client-database-table">
                        <thead>
                            <tr>
                                <th class="client-select-cell"><input type="checkbox" aria-label="Seleccionar página" ${pageRecords.length && pageRecords.every(c=>selectedIds.has(Number(c.id)))?'checked':''} onchange="crm.toggleTodosClientes(this.checked,[${pageRecords.map(c=>Number(c.id)).join(',')}])"></th>
                                ${visible('id') ? '<th>ID</th>' : ''}<th>Cliente</th>${visible('telefono') ? '<th>Teléfono</th>' : ''}${visible('tipo') ? '<th>Tipo</th>' : ''}
                                ${visible('visitas') ? '<th class="numeric-cell">Visitas</th>' : ''}${visible('gasto') ? '<th class="numeric-cell">Gasto total</th>' : ''}
                                ${visible('ticket') ? '<th class="numeric-cell">Ticket medio</th>' : ''}${visible('ultimaVisita') ? '<th>Última visita</th>' : ''}
                                ${visible('preferencias') ? '<th>Preferencias</th>' : ''}${visible('alergias') ? '<th>Alergias</th>' : ''}<th class="client-actions-cell">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>${rows || `<tr><td colspan="12"><div class="empty-operational"><i class="fas fa-users-slash"></i><strong>Sin registros</strong><span>No hay clientes que coincidan con los filtros.</span></div></td></tr>`}</tbody>
                    </table>
                </div>
                <div class="client-table-footer client-pagination-footer">
                    <span><i class="fas fa-table-list"></i> ${filtered.length ? startIndex + 1 : 0}-${Math.min(startIndex + pageSize, filtered.length)} de ${filtered.length} registros</span>
                    <div class="client-pagination">
                        <button class="client-page-btn" ${page <= 1 ? 'disabled' : ''} onclick="crm.clientePage=${Math.max(1, page - 1)};crm.navigateTo('clientes')"><i class="fas fa-chevron-left"></i></button>
                        ${pageButtons}
                        <button class="client-page-btn" ${page >= totalPages ? 'disabled' : ''} onclick="crm.clientePage=${Math.min(totalPages, page + 1)};crm.navigateTo('clientes')"><i class="fas fa-chevron-right"></i></button>
                    </div>
                </div>
            </div>
        </div>`;
    }

    toggleClienteSeleccion(id, checked) {
        const ids = new Set((this.clientesSeleccionados || []).map(Number));
        checked ? ids.add(Number(id)) : ids.delete(Number(id));
        this.clientesSeleccionados = [...ids];
        this.navigateTo('clientes');
    }

    toggleTodosClientes(checked, ids) {
        const selected = new Set((this.clientesSeleccionados || []).map(Number));
        (ids || []).forEach(id => checked ? selected.add(Number(id)) : selected.delete(Number(id)));
        this.clientesSeleccionados = [...selected];
        this.navigateTo('clientes');
    }

    limpiarSeleccionClientes() {
        this.clientesSeleccionados = [];
        this.navigateTo('clientes');
    }

    toggleClienteColumna(key, visible) {
        const hidden = new Set(this.clienteColumnasOcultas || []);
        visible ? hidden.delete(key) : hidden.add(key);
        this.clienteColumnasOcultas = [...hidden];
        this.navigateTo('clientes');
    }

    cambiarTipoClientesSeleccionados() {
        if (!this.canEdit()) return this.showToast('No tienes permiso para editar clientes', 'error');
        const tipo = document.getElementById('clienteBulkTipo')?.value;
        if (!tipo) return this.showToast('Selecciona un tipo de cliente', 'warning');
        let updated = 0;
        (this.clientesSeleccionados || []).forEach(id => { if (DataStore.updateCliente(Number(id), { tipo })) updated++; });
        if (window.StorageManager) StorageManager.save();
        this.showToast(`${updated} clientes actualizados`, 'success');
        this.clientesSeleccionados = [];
        this.navigateTo('clientes');
    }

    eliminarClientesSeleccionados() {
        if (!this.currentUser || !this.roles[this.currentUser.rol].canDelete) return this.showToast('No tienes permiso para eliminar', 'error');
        const ids = (this.clientesSeleccionados || []).map(Number);
        if (!ids.length || !confirm(`¿Eliminar ${ids.length} clientes seleccionados? Esta acción no se puede deshacer.`)) return;
        let deleted = 0;
        ids.forEach(id => { if (DataStore.deleteCliente(id)) deleted++; });
        if (window.StorageManager) StorageManager.save();
        this.clientesSeleccionados = [];
        this.showToast(`${deleted} clientes eliminados`, 'success');
        this.navigateTo('clientes');
    }

    exportarClientesSeleccionadosCSV() {
        const ids = new Set((this.clientesSeleccionados || []).map(Number));
        const rows = DataStore.getClientes().filter(c => ids.has(Number(c.id)));
        if (!rows.length) return this.showToast('No hay clientes seleccionados', 'warning');
        this.descargarClientesCSV(rows, 'clientes_seleccionados');
    }

    descargarClientesCSV(rows, prefix = 'clientes') {
        const headers = ['ID','Nombre','Teléfono','Email','Tipo','Visitas','Gasto total','Ticket medio','Última visita','Preferencias','Alergias','Notas'];
        const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.map(quote).join(';'), ...rows.map(c => {
            const ticket = c.visitas ? (c.gastoTotal || 0) / c.visitas : 0;
            return [c.id,c.nombre,c.telefono,c.email,c.tipo,c.visitas || 0,c.gastoTotal || 0,ticket,c.ultimaVisita,c.preferencias,c.alergias,c.notas].map(quote).join(';');
        })];
        const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${prefix}_${CRMUtils.today()}.csv`;
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
        this.showToast(`${rows.length} clientes exportados`, 'success');
    }

    exportarClientesCSV() {
        const clientes = DataStore.getClientes();
        const tipo = this.clienteFiltroTipo || '';
        const q = String(this.clienteFiltroBuscar || '').toLowerCase();
        const rows = clientes.filter(c => (!tipo || c.tipo === tipo) && (!q || [
            c.id, c.nombre, c.telefono, c.email, c.tipo, c.preferencias, c.alergias,
            c.notas, c.ultimaVisita, c.sucursalFavorita
        ].some(v => String(v || '').toLowerCase().includes(q))));
        this.descargarClientesCSV(rows, 'clientes');
    }

    nuevoCliente() {
        if (!this.canEdit()) { this.showToast('No tienes permiso para crear clientes', 'error'); return; }

        this.openModal('Nuevo Cliente', `
            <form onsubmit="crm.guardarNuevoCliente(event)">
                <div class="form-group"><label class="form-label">Nombre completo *</label><input type="text" class="form-input" id="ncNombre" required placeholder="Ej: María García López"></div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Teléfono *</label><input type="tel" class="form-input" id="ncTelefono" required placeholder="+34 612 345 678"></div>
                    <div class="form-group"><label class="form-label">Email</label><input type="email" class="form-input" id="ncEmail" placeholder="maria@email.com"></div>
                </div>
                <div class="grid-2">
                    <div class="form-group">
                        <label class="form-label">Tipo de cliente</label>
                        <select class="form-select" id="ncTipo">
                            <option value="Nuevo" selected>Nuevo</option>
                            <option value="Regular">Regular</option>
                            <option value="VIP">VIP</option>
                        </select>
                    </div>
                    <div class="form-group"><label class="form-label">Cumpleaños</label><input type="date" class="form-input" id="ncCumpleanos"></div>
                </div>
                <div class="form-group"><label class="form-label">Preferencias</label><textarea class="form-textarea" id="ncPreferencias" placeholder="Mesa favorita, bebidas, platos preferidos..."></textarea></div>
                <div class="form-group"><label class="form-label">Alergias</label><input type="text" class="form-input" id="ncAlergias" placeholder="Ej: Gluten, mariscos, lactosa..."></div>
                <div class="form-group"><label class="form-label">Notas</label><textarea class="form-textarea" id="ncNotas" placeholder="Información adicional sobre el cliente..."></textarea></div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Cliente</button>
                </div>
            </form>
        `);
    }

    guardarNuevoCliente(e) {
        e.preventDefault();
        const nuevoCliente = {
            nombre: document.getElementById('ncNombre').value.trim(),
            telefono: document.getElementById('ncTelefono').value.trim(),
            email: document.getElementById('ncEmail').value.trim(),
            tipo: document.getElementById('ncTipo').value,
            visitas: 0,
            gastoTotal: 0,
            ultimaVisita: '',
            preferencias: document.getElementById('ncPreferencias').value.trim(),
            alergias: document.getElementById('ncAlergias').value.trim(),
            cumpleanos: document.getElementById('ncCumpleanos').value,
            sucursalFavorita: this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva',
            rating: 5.0,
            notas: document.getElementById('ncNotas').value.trim()
        };

        DataStore.addCliente(nuevoCliente);
        this.closeModal();
        this.showToast('Cliente creado correctamente', 'success');
        this.navigateTo('clientes');
    }

    verCliente(id) {
        const c = DataStore.getClienteById(id);
        if (!c) return;
        const i = this.getClienteInsights(c);
        const esc = value => CRMUtils.escapeHTML(value ?? '');
        const reservas = i.reservas.slice().sort((a,b)=>`${b.fecha}${b.hora}`.localeCompare(`${a.fecha}${a.hora}`));
        const reservaIds = new Set(reservas.map(r => Number(r.id)));
        const pedidos = DataStore.getPedidos().filter(p => p.reservaId && reservaIds.has(Number(p.reservaId)));
        const notas = Array.isArray(c.historialNotas) ? c.historialNotas.slice().sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))) : [];
        const actividad = [
            ...reservas.map(r => ({ tipo:'reserva', fecha:r.fecha, hora:r.hora || '', titulo:`Reserva · ${r.personas || 0} personas`, detalle:`${r.mesa || 'Sin mesa'} · ${r.estado || 'sin estado'}`, estado:r.estado })),
            ...pedidos.map(p => ({ tipo:'pedido', fecha:p.fecha, hora:p.hora || '', titulo:`Ticket #${p.id}`, detalle:`${CRMUtils.currency(p.total || 0)} · ${p.estado || 'sin estado'}`, estado:p.estado })),
            ...notas.map(n => ({ tipo:'nota', fecha:String(n.fecha || '').slice(0,10), hora:String(n.fecha || '').slice(11,16), titulo:'Nota interna', detalle:n.texto || '', autor:n.autor || '' }))
        ].sort((a,b)=>`${b.fecha||''}${b.hora||''}`.localeCompare(`${a.fecha||''}${a.hora||''}`));
        const initials = String(c.nombre || '?').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
        const activityHtml = actividad.length ? actividad.map(a => {
            const icon = a.tipo === 'reserva' ? 'fa-calendar-check' : a.tipo === 'pedido' ? 'fa-receipt' : 'fa-note-sticky';
            return `<div class="client-timeline-item client-timeline-${a.tipo}">
                <div class="client-timeline-icon"><i class="fas ${icon}"></i></div>
                <div class="client-timeline-content"><div><strong>${esc(a.titulo)}</strong><time>${esc(a.fecha)} ${esc(a.hora)}</time></div><p>${esc(a.detalle)}</p>${a.autor ? `<small>Por ${esc(a.autor)}</small>` : ''}</div>
            </div>`;
        }).join('') : '<div class="empty-operational"><i class="fas fa-clock-rotate-left"></i><strong>Sin actividad</strong><span>Todavía no hay movimientos asociados a este cliente.</span></div>';

        this.openModal(c.nombre, `
            <div class="client-profile-hero"><div class="client-avatar large">${esc(initials)}</div><div><span class="tag tag-${c.tipo==='VIP'?'danger':c.tipo==='Regular'?'info':'warning'}">${esc(c.tipo)}</span><h3>${esc(i.nivel)} · ${CRMUtils.number(i.puntos)} puntos</h3><p>${esc(c.telefono)} · ${esc(c.email||'Sin email')}</p></div></div>
            <div class="client-profile-kpis"><div><span>Visitas</span><strong>${CRMUtils.number(c.visitas || 0)}</strong></div><div><span>Gasto total</span><strong>${CRMUtils.currency(c.gastoTotal || 0)}</strong></div><div><span>Ticket medio</span><strong>${CRMUtils.currency(i.ticketMedio)}</strong></div><div><span>Cancelaciones</span><strong>${CRMUtils.number(i.canceladas.length)}</strong></div></div>
            <div class="grid-2"><div class="profile-panel"><h4>Preferencias</h4><p>${esc(c.preferencias||'Sin registrar')}</p><h4>Alergias</h4><p class="${c.alergias&&c.alergias!=='Ninguna'?'danger-text':''}">${esc(c.alergias||'Ninguna')}</p></div><div class="profile-panel"><h4>Información</h4><p>Cumpleaños: ${esc(c.cumpleanos||'No registrado')}</p><p>Última visita: ${esc(c.ultimaVisita||'Nunca')}</p><p>Sucursal favorita: ${esc(c.sucursalFavorita||'Sin definir')}</p><p>Valoración: ⭐ ${esc(c.rating||'-')}</p></div></div>
            <div class="profile-panel client-activity-panel"><div class="client-panel-title"><h4>Actividad del cliente</h4><span>${actividad.length} movimientos</span></div><div class="client-timeline">${activityHtml}</div></div>
            <div class="profile-panel"><div class="client-panel-title"><h4>Notas internas</h4><span>${notas.length} notas fechadas</span></div><p>${esc(c.notas||'Sin nota general')}</p>
                ${this.canEdit()?`<form class="client-quick-note" onsubmit="crm.guardarNotaCliente(event,${Number(c.id)})"><textarea class="form-textarea" id="clienteNotaRapida" required placeholder="Añadir una nota fechada al expediente..."></textarea><button class="btn btn-primary" type="submit"><i class="fas fa-plus"></i> Añadir nota</button></form>`:''}
            </div>
            ${this.canEdit()?`<div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" onclick="crm.closeModal();crm.editarCliente(${Number(c.id)})"><i class="fas fa-edit"></i> Editar cliente</button></div>`:''}
        `);
    }

    guardarNotaCliente(event, id) {
        event.preventDefault();
        if (!this.canEdit()) return this.showToast('No tienes permiso para añadir notas', 'error');
        const cliente = DataStore.getClienteById(Number(id));
        const input = document.getElementById('clienteNotaRapida');
        const texto = String(input?.value || '').trim();
        if (!cliente || !texto) return this.showToast('Escribe una nota', 'warning');
        const historialNotas = Array.isArray(cliente.historialNotas) ? [...cliente.historialNotas] : [];
        historialNotas.push({
            id: Date.now(),
            fecha: new Date().toISOString(),
            texto,
            autor: this.currentUser?.nombre || this.currentUser?.usuario || 'Usuario'
        });
        DataStore.updateCliente(Number(id), { historialNotas });
        if (window.StorageManager) StorageManager.save();
        window.CRMAudit?.record?.('cliente:nota', { clienteId: Number(id), usuario: this.currentUser?.usuario || null });
        this.showToast('Nota añadida al expediente', 'success');
        this.closeModal();
        this.verCliente(Number(id));
    }

    editarCliente(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para editar', 'error'); return; }

        const c = DataStore.getClienteById(id);
        if (!c) return;

        this.openModal(`Editar Cliente: ${c.nombre}`, `
            <form onsubmit="crm.guardarEditarCliente(event, ${c.id})">
                <div class="form-group"><label class="form-label">Nombre completo *</label><input type="text" class="form-input" id="ecNombre" value="${c.nombre}" required></div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Teléfono *</label><input type="tel" class="form-input" id="ecTelefono" value="${c.telefono}" required></div>
                    <div class="form-group"><label class="form-label">Email</label><input type="email" class="form-input" id="ecEmail" value="${c.email}"></div>
                </div>
                <div class="grid-2">
                    <div class="form-group">
                        <label class="form-label">Tipo de cliente</label>
                        <select class="form-select" id="ecTipo">
                            <option value="Nuevo" ${c.tipo === 'Nuevo' ? 'selected' : ''}>Nuevo</option>
                            <option value="Regular" ${c.tipo === 'Regular' ? 'selected' : ''}>Regular</option>
                            <option value="VIP" ${c.tipo === 'VIP' ? 'selected' : ''}>VIP</option>
                        </select>
                    </div>
                    <div class="form-group"><label class="form-label">Cumpleaños</label><input type="date" class="form-input" id="ecCumpleanos" value="${c.cumpleanos}"></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Visitas</label><input type="number" class="form-input" id="ecVisitas" min="0" value="${c.visitas}"></div>
                    <div class="form-group"><label class="form-label">Gasto Total ($)</label><input type="number" class="form-input" id="ecGastoTotal" min="0" value="${c.gastoTotal}"></div>
                </div>
                <div class="form-group"><label class="form-label">Preferencias</label><textarea class="form-textarea" id="ecPreferencias">${c.preferencias || ''}</textarea></div>
                <div class="form-group"><label class="form-label">Alergias</label><input type="text" class="form-input" id="ecAlergias" value="${c.alergias || ''}"></div>
                <div class="form-group"><label class="form-label">Notas</label><textarea class="form-textarea" id="ecNotas">${c.notas || ''}</textarea></div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Cambios</button>
                </div>
            </form>
        `);
    }

    guardarEditarCliente(e, id) {
        e.preventDefault();
        DataStore.updateCliente(id, {
            nombre: document.getElementById('ecNombre').value.trim(),
            telefono: document.getElementById('ecTelefono').value.trim(),
            email: document.getElementById('ecEmail').value.trim(),
            tipo: document.getElementById('ecTipo').value,
            visitas: parseInt(document.getElementById('ecVisitas').value) || 0,
            gastoTotal: parseFloat(document.getElementById('ecGastoTotal').value) || 0,
            cumpleanos: document.getElementById('ecCumpleanos').value,
            preferencias: document.getElementById('ecPreferencias').value.trim(),
            alergias: document.getElementById('ecAlergias').value.trim(),
            notas: document.getElementById('ecNotas').value.trim()
        });
        this.closeModal();
        this.showToast('Cliente actualizado correctamente', 'success');
        this.navigateTo('clientes');
    }

    eliminarCliente(id) {
        if (!this.currentUser || !this.roles[this.currentUser.rol].canDelete) {
            this.showToast('No tienes permiso para eliminar', 'error');
            return;
        }
        if (!confirm('¿Estás seguro de que quieres eliminar este cliente? Esta acción no se puede deshacer.')) return;

        if (DataStore.deleteCliente(id)) {
            this.showToast('Cliente eliminado correctamente', 'success');
            this.navigateTo('clientes');
        } else {
            this.showToast('No se pudo eliminar el cliente', 'error');
        }
    }
// ==================== MESAS ====================
    renderMesasLegacy() {
        const sucursal = this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva');
        const estado = this.mesaFiltroEstado || '';
        const todas = DataStore.getMesas(sucursal);
        const mesas = estado ? todas.filter(m => m.estado === estado) : todas;
        const counts = ['libre','reservada','ocupada','limpieza'].reduce((acc, e) => ({...acc, [e]: todas.filter(m => m.estado === e).length}), {});

        return `
        <div class="view-section mesas-v13">
            <div class="operational-summary mesa-summary">
                <button onclick="crm.mesaFiltroEstado='';crm.navigateTo('mesas')"><span>Total</span><strong>${todas.length}</strong></button>
                <button onclick="crm.mesaFiltroEstado='libre';crm.navigateTo('mesas')"><span>Libres</span><strong>${counts.libre}</strong></button>
                <button onclick="crm.mesaFiltroEstado='reservada';crm.navigateTo('mesas')"><span>Reservadas</span><strong>${counts.reservada}</strong></button>
                <button onclick="crm.mesaFiltroEstado='ocupada';crm.navigateTo('mesas')"><span>Ocupadas</span><strong>${counts.ocupada}</strong></button>
            </div>
            <div class="card">
                <div class="card-header responsive-card-header">
                    <div><h3 class="card-title">🪑 Plano operativo — ${sucursal === 'plazaviva' ? 'PLAZA VIVA' : 'Puebla'}</h3><p class="card-subtitle">Pulsa una mesa para consultar la reserva o cambiar su estado.</p></div>
                    <div class="header-actions">
                        ${this.currentSucursal === 'todas' ? `<div class="view-toggle"><button class="btn btn-sm ${sucursal === 'plazaviva' ? 'btn-primary' : 'btn-secondary'}" onclick="crm.mesasSucursal='plazaviva';crm.navigateTo('mesas')">PLAZA VIVA</button><button class="btn btn-sm ${sucursal === 'puebla' ? 'btn-primary' : 'btn-secondary'}" onclick="crm.mesasSucursal='puebla';crm.navigateTo('mesas')">Puebla</button></div>` : ''}
                        ${estado ? `<button class="btn btn-secondary" onclick="crm.mesaFiltroEstado='';crm.navigateTo('mesas')"><i class="fas fa-times"></i> ${estado}</button>` : ''}
                    </div>
                </div>
                <div class="card-body">
                    <div class="mesa-legend"><span><i class="dot libre"></i>Libre</span><span><i class="dot reservada"></i>Reservada</span><span><i class="dot ocupada"></i>Ocupada</span><span><i class="dot limpieza"></i>Limpieza</span></div>
                    <div class="mesas-grid">
                        ${mesas.length ? mesas.map(m => `<button class="mesa-card ${m.estado} ${m.unidaA ? 'mesa-secundaria' : (m.unidas?.length ? 'mesa-principal' : '')}" onclick="crm.verMesa('${m.id}', '${sucursal}')"><div class="mesa-numero">${m.numero}</div><div class="mesa-capacidad"><i class="fas fa-user-friends"></i> ${m.capacidad}</div><div class="mesa-zona">${m.zona || 'Salón'}</div><div class="mesa-estado tag tag-${m.estado === 'libre' ? 'success' : m.estado === 'ocupada' ? 'danger' : m.estado === 'limpieza' ? 'info' : 'warning'}">${m.estado.toUpperCase()}</div></button>`).join('') : '<div class="empty-operational"><i class="fas fa-chair"></i><strong>Sin mesas</strong><span>No hay mesas con este estado.</span></div>'}
                    </div>
                </div>
            </div>
        </div>`;
    }

    verMesa(id, sucursal) {
        const mesas = DataStore.getMesas(sucursal);
        const mesa = mesas.find(m => m.id === id);
        if (!mesa) return;

        const reserva = mesa.reservaId ? DataStore.getReservas().find(r => r.id === mesa.reservaId) : null;
        const canEdit = this.canEdit();
        const sucursalData = DataStore.getSucursal(sucursal);

        // Calculate joined tables info
        let mesasUnidas = [];
        let mesaPrincipal = null;
        let esPrincipal = false;
        let esUnida = false;

        if (mesa.unidas && mesa.unidas.length > 0) {
            // This mesa is the principal one with joined mesas
            mesasUnidas = mesa.unidas.map(uid => mesas.find(mm => mm.id === uid)).filter(Boolean);
            mesaPrincipal = mesa;
            esPrincipal = true;
        } else if (mesa.unidaA) {
            // This mesa is joined to another (secondary)
            mesaPrincipal = mesas.find(m => m.id === mesa.unidaA);
            if (mesaPrincipal) {
                // Get all mesas in the group (principal + all joined)
                mesasUnidas = [mesaPrincipal];
                if (mesaPrincipal.unidas) {
                    mesaPrincipal.unidas.forEach(uid => {
                        const joined = mesas.find(mm => mm.id === uid);
                        if (joined) mesasUnidas.push(joined);
                    });
                }
                esUnida = true;
            }
        }

        const capacidadTotal = mesasUnidas.length > 0 ? 
            mesasUnidas.reduce((sum, m) => sum + m.capacidad, 0) : mesa.capacidad;
        const joinedNames = mesasUnidas.length > 0 ? 
            mesasUnidas.map(m => `Mesa ${m.numero}`).join(' + ') : '';

        this.openModal(`Mesa ${mesa.numero}`, `
            <div class="mesa-detail-header">
                <div class="mesa-detail-icon ${mesa.estado}">🪑</div>
                <div class="mesa-detail-info">
                    <h3>Mesa ${mesa.numero}</h3>
                    <p>${mesa.zona} • ${sucursalData ? sucursalData.nombre : ''}</p>
                </div>
            </div>

            <div class="grid-2">
                <div class="form-group"><label class="form-label">Capacidad base</label><input type="text" class="form-input" value="${mesa.capacidad} personas" readonly></div>
                <div class="form-group"><label class="form-label">Estado actual</label><input type="text" class="form-input" value="${mesa.estado.toUpperCase()}" readonly style="color:${mesa.estado === 'libre' ? 'var(--success)' : mesa.estado === 'ocupada' ? 'var(--danger)' : 'var(--warning)'};font-weight:600;"></div>
            </div>

            ${mesasUnidas.length > 1 ? `
                <div class="card" style="margin:16px 0;background:var(--bg-dark);border:1px solid var(--primary);">
                    <div class="card-header"><h3 class="card-title" style="color:var(--primary);"><i class="fas fa-link"></i> Grupo de Mesas Unidas</h3></div>
                    <div class="card-body">
                        <div class="form-group"><label class="form-label">Mesas en el grupo</label><input type="text" class="form-input" value="${joinedNames}" readonly style="color:var(--primary);font-weight:600;"></div>
                        <div class="form-group"><label class="form-label">Capacidad total del grupo</label><input type="text" class="form-input" value="${capacidadTotal} personas" readonly style="color:var(--primary);font-weight:600;"></div>
                        ${esUnida ? `<div class="form-group"><label class="form-label">Mesa principal</label><input type="text" class="form-input" value="Mesa ${mesaPrincipal.numero}" readonly style="color:var(--primary);font-weight:600;"></div>` : ''}
                    </div>
                </div>
            ` : ''}

            ${reserva ? `
                <div class="card" style="margin:16px 0;background:var(--bg-dark);">
                    <div class="card-header"><h3 class="card-title">📅 Reserva Asignada</h3></div>
                    <div class="card-body">
                        <div class="form-group"><label class="form-label">Cliente</label><input type="text" class="form-input" value="${reserva.clienteNombre}" readonly></div>
                        <div class="grid-2">
                            <div class="form-group"><label class="form-label">Fecha</label><input type="text" class="form-input" value="${reserva.fecha}" readonly></div>
                            <div class="form-group"><label class="form-label">Hora</label><input type="text" class="form-input" value="${reserva.hora}" readonly></div>
                        </div>
                        <div class="form-group"><label class="form-label">Personas</label><input type="text" class="form-input" value="${reserva.personas}" readonly></div>
                        <div class="form-group"><label class="form-label">Notas</label><textarea class="form-textarea" readonly>${reserva.notas || 'Sin notas'}</textarea></div>
                    </div>
                </div>
            ` : '<div style="text-align:center;padding:24px;color:var(--text-secondary);"><i class="fas fa-chair" style="font-size:32px;margin-bottom:8px;display:block;"></i>Sin reserva asignada</div>'}

            ${canEdit ? `
                <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-color);">
                    <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">ACCIONES:</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
                        <button class="btn btn-secondary" onclick="crm.cambiarEstadoMesa('${id}', '${sucursal}', 'libre')"><i class="fas fa-check-circle"></i> Libre</button>
                        <button class="btn btn-secondary" onclick="crm.cambiarEstadoMesa('${id}', '${sucursal}', 'ocupada')"><i class="fas fa-user"></i> Ocupada</button>
                        <button class="btn btn-secondary" onclick="crm.cambiarEstadoMesa('${id}', '${sucursal}', 'reservada')"><i class="fas fa-calendar-check"></i> Reservada</button>
                    </div>

                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        ${esPrincipal || esUnida ? `
                            <button class="btn btn-secondary" style="color:var(--warning);border-color:var(--warning);" onclick="crm.separarMesas('${id}', '${sucursal}')"><i class="fas fa-unlink"></i> Separar Mesas</button>
                        ` : `
                            <button class="btn btn-secondary" style="color:var(--primary);border-color:var(--primary);" onclick="crm.unirMesas('${id}', '${sucursal}')"><i class="fas fa-link"></i> Unir con otra mesa</button>
                        `}
                    </div>
                </div>
            ` : ''}
        `);
    }

cambiarEstadoMesa(id, sucursal, nuevoEstado) {
        if (!this.canEdit()) {
            this.showToast('No tienes permiso para cambiar el estado', 'error');
            return;
        }

        const mesas = CRM_DATA.mesas[sucursal];
        const mesa = mesas.find(m => m.id === id);
        if (mesa) {
            mesa.estado = nuevoEstado;
            this.showToast(`Mesa ${mesa.numero} ahora está ${nuevoEstado.toUpperCase()}`, 'success');
            this.closeModal();
            this.navigateTo('mesas');
        }
    }

    unirMesas(id, sucursal) {
        if (!this.canEdit()) {
            this.showToast('No tienes permiso para unir mesas', 'error');
            return;
        }

        const mesas = CRM_DATA.mesas[sucursal];
        const mesaActual = mesas.find(m => m.id === id);

        if (!mesaActual) return;

        // Get available mesas to join (same zona, libre, not already joined)
        const disponibles = mesas.filter(m => 
            m.id !== id && 
            m.zona === mesaActual.zona && 
            m.estado === 'libre' &&
            (!m.unidas || m.unidas.length === 0) &&
            (!mesaActual.unidas || !mesaActual.unidas.includes(m.id))
        );

        if (disponibles.length === 0) {
            this.showToast('No hay mesas disponibles para unir en esta zona', 'warning');
            return;
        }

        this.openModal(`Unir Mesas — Mesa ${mesaActual.numero}`, `
            <p style="color:var(--text-secondary);margin-bottom:16px;">Selecciona las mesas que quieres unir a la Mesa ${mesaActual.numero} (${mesaActual.zona}):</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
                ${disponibles.map(m => `
                    <div class="list-item" style="cursor:pointer;" onclick="crm.confirmarUnirMesas('${id}', '${sucursal}', '${m.id}')">
                        <div class="list-content">
                            <p class="list-title">Mesa ${m.numero}</p>
                            <p class="list-subtitle">${m.zona} • Capacidad: ${m.capacidad} personas</p>
                        </div>
                        <span class="tag tag-success">+ Unir</span>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top:16px;text-align:center;">
                <button class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
            </div>
        `);
    }

    confirmarUnirMesas(idPrincipal, sucursal, idUnir) {
        const mesas = CRM_DATA.mesas[sucursal];
        const mesaPrincipal = mesas.find(m => m.id === idPrincipal);
        const mesaUnir = mesas.find(m => m.id === idUnir);

        if (!mesaPrincipal || !mesaUnir) return;

        // Initialize unidas array if needed
        if (!mesaPrincipal.unidas) mesaPrincipal.unidas = [];

        // Add to principal's unidas list
        mesaPrincipal.unidas.push(idUnir);

        // Mark the joined mesa as linked to principal (not as a principal itself)
        mesaUnir.unidaA = idPrincipal;

        // Update estado of joined mesa to match principal
        mesaUnir.estado = mesaPrincipal.estado;

        const capacidadTotal = mesaPrincipal.capacidad + mesaUnir.capacidad;
        this.showToast(`Mesas ${mesaPrincipal.numero} y ${mesaUnir.numero} unidas. Capacidad total: ${capacidadTotal} personas`, 'success');
        this.closeModal();
        this.navigateTo('mesas');
    }

    separarMesas(id, sucursal) {
        if (!this.canEdit()) {
            this.showToast('No tienes permiso para separar mesas', 'error');
            return;
        }

        const mesas = CRM_DATA.mesas[sucursal];
        const mesa = mesas.find(m => m.id === id);

        if (!mesa) return;

        // Check if this is a principal mesa with joined mesas
        if (mesa.unidas && mesa.unidas.length > 0) {
            if (!confirm(`¿Separar la mesa ${mesa.numero} de las mesas unidas?`)) return;

            // Remove unidaA from all joined mesas
            mesa.unidas.forEach(uid => {
                const mesaUnida = mesas.find(m => m.id === uid);
                if (mesaUnida) {
                    delete mesaUnida.unidaA;
                    mesaUnida.estado = 'libre';
                }
            });

            mesa.unidas = [];
            this.showToast(`Mesa ${mesa.numero} separada correctamente`, 'success');
        }
        // Check if this is a joined mesa (has unidaA)
        else if (mesa.unidaA) {
            const mesaPrincipal = mesas.find(m => m.id === mesa.unidaA);
            if (mesaPrincipal) {
                if (!confirm(`¿Separar la mesa ${mesa.numero} de la Mesa ${mesaPrincipal.numero}?`)) return;

                mesaPrincipal.unidas = mesaPrincipal.unidas.filter(uid => uid !== id);
                delete mesa.unidaA;
                mesa.estado = 'libre';
                this.showToast(`Mesa ${mesa.numero} separada de Mesa ${mesaPrincipal.numero}`, 'success');
            }
        }
        else {
            this.showToast('Esta mesa no está unida a otras', 'warning');
            return;
        }

        this.closeModal();
        this.navigateTo('mesas');
    }

    tableMapSelect(id) { this.tableMapSelected = id; this.navigateTo('mesas'); }
    tableMapSetZone(zone) { this.tableMapZone = zone; this.tableMapSelected = null; this.navigateTo('mesas'); }
    tableMapSetSucursal(sucursal) { this.mesasSucursal = sucursal; this.tableMapZone = 'Todas'; this.tableMapSelected = null; this.navigateTo('mesas'); }
    tableMapToggleEdit() { this.tableMapEditMode = !this.tableMapEditMode; this.showToast(this.tableMapEditMode ? 'Modo edición activado: arrastra las mesas' : 'Distribución guardada', 'success'); this.navigateTo('mesas'); }
    tableMapResetLayout() { if (!confirm('¿Restablecer la distribución automática de mesas?')) return; CRMStorage.remove(`meson_tablemap_layout_${this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva')}`); this.navigateTo('mesas'); }
    tableMapFilterState(estado) { this.mesaFiltroEstado = estado; if (!estado) { this.tableMapZone = 'Todas'; } const sucursal=this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva'); const mesa=(DataStore.getMesas(sucursal)||[]).find(m=>!estado || m.estado===estado); this.tableMapSelected=mesa?.id||null; this.navigateTo('mesas'); }
    tableMapCycleState(id) { const sucursal=this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva'); const mesa=(CRM_DATA.mesas[sucursal]||[]).find(m=>m.id===id); if(!mesa)return; const states=['libre','reservada','ocupada','cocina','cuenta','limpieza']; const next=states[(states.indexOf(mesa.estado)+1)%states.length]; mesa.estado=next; StorageManager.save(); this.tableMapSelected=id; this.showToast(`Mesa ${mesa.numero}: ${next}`, 'success'); this.navigateTo('mesas'); }
    tableMapMoveService(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para cambiar una mesa', 'error'); return; }
        const sucursal = this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva');
        const mesas = CRM_DATA.mesas[sucursal] || [];
        const origen = mesas.find(m => m.id === id);
        if (!origen) return;
        const destinos = mesas.filter(m => m.id !== id && m.estado === 'libre' && !m.unidaA);
        if (!destinos.length) { this.showToast('No hay mesas libres disponibles', 'warning'); return; }
        this.openModal(`Cambiar Mesa ${origen.numero}`, `
            <p style="color:var(--text-secondary);margin-bottom:16px">Selecciona la mesa de destino. Se trasladarán la reserva y la comanda activa.</p>
            <div style="display:grid;gap:8px;max-height:420px;overflow:auto">
                ${destinos.map(m => `<button class="list-item" style="text-align:left;cursor:pointer" onclick="crm.tableMapConfirmMove('${origen.id}','${m.id}','${sucursal}')"><div class="list-content"><p class="list-title">Mesa ${m.numero}</p><p class="list-subtitle">${CRMUtils.escapeHTML(m.zona || 'Salón')} · ${Number(m.capacidad || 0)} personas</p></div><span class="tag tag-success">Mover aquí</span></button>`).join('')}
            </div>
            <div style="margin-top:16px;text-align:right"><button class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button></div>
        `);
    }

    tableMapConfirmMove(sourceId, targetId, sucursal) {
        const mesas = CRM_DATA.mesas[sucursal] || [];
        const origen = mesas.find(m => m.id === sourceId);
        const destino = mesas.find(m => m.id === targetId);
        if (!origen || !destino || destino.estado !== 'libre') { this.showToast('La mesa de destino ya no está disponible', 'error'); return; }
        const pedido = (CRM_DATA.pedidos || []).find(p => p.sucursal === sucursal && String(p.mesa || '').toLowerCase() === `mesa ${origen.numero}`.toLowerCase() && !['pagado','cancelado'].includes(p.estado));
        if (pedido) pedido.mesa = `Mesa ${destino.numero}`;
        if (origen.reservaId) {
            destino.reservaId = origen.reservaId;
            const reserva = (CRM_DATA.reservas || []).find(r => r.id === origen.reservaId);
            if (reserva) reserva.mesa = `Mesa ${destino.numero}`;
        }
        destino.estado = origen.estado;
        destino.ocupadaDesde = origen.ocupadaDesde || null;
        origen.estado = 'libre';
        delete origen.reservaId;
        delete origen.ocupadaDesde;
        StorageManager.save();
        this.closeModal();
        this.tableMapSelected = destino.id;
        window.CRMEventBus?.emit?.('tablemap:service-moved', { sucursal, sourceId, targetId, pedidoId: pedido?.id || null });
        window.CRMAudit?.log?.('tablemap.service_moved', { sucursal, sourceId, targetId, pedidoId: pedido?.id || null });
        this.showToast(`Servicio trasladado de Mesa ${origen.numero} a Mesa ${destino.numero}`, 'success');
        this.navigateTo('mesas');
    }

    tableMapGetZones(sucursal) {
        const key = `meson_tablemap_zones_${sucursal}`;
        let saved = [];
        try { saved = CRMStorage.get(key, []); } catch {}
        const fromTables = (CRM_DATA.mesas?.[sucursal] || []).map(m => m.zona || 'Salón Principal');
        return [...new Set([...saved, ...fromTables].map(v => String(v || '').trim()).filter(Boolean))];
    }

    tableMapSaveZones(sucursal, zones) {
        const clean = [...new Set((zones || []).map(v => String(v || '').trim()).filter(Boolean))];
        CRMStorage.set(`meson_tablemap_zones_${sucursal}`, clean);
        return clean;
    }

    tableMapManageZones() {
        if (!this.canEdit()) { this.showToast('No tienes permiso para gestionar salones', 'error'); return; }
        const sucursal = this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : (CRM_DATA.sucursales?.[0]?.id || 'plazaviva'));
        const zones = this.tableMapGetZones(sucursal);
        const mesas = CRM_DATA.mesas?.[sucursal] || [];
        this.openModal('Gestionar salones y zonas', `
            <div class="zone-manager">
                <form class="zone-create" onsubmit="crm.tableMapCreateZone(event,'${CRMUtils.escapeHTML(sucursal)}')">
                    <div class="form-group"><label class="form-label">Nuevo salón o zona</label><div class="zone-create-row"><input id="tmNewZone" class="form-input" maxlength="50" required placeholder="Ej: Terraza, Patio, Salón privado"><button class="btn btn-primary"><i class="fas fa-plus"></i> Crear</button></div></div>
                </form>
                <div class="zone-manager-list">
                    ${zones.map(zone => {
                        const count = mesas.filter(m => (m.zona || 'Salón Principal') === zone).length;
                        return `<div class="zone-manager-item"><div><strong>${CRMUtils.escapeHTML(zone)}</strong><span>${count} mesa${count === 1 ? '' : 's'}</span></div><div class="zone-manager-actions"><button class="btn btn-secondary btn-sm" onclick="crm.tableMapRenameZone('${CRMUtils.escapeHTML(zone)}','${CRMUtils.escapeHTML(sucursal)}')"><i class="fas fa-pen"></i> Renombrar</button><button class="btn btn-danger btn-sm" onclick="crm.tableMapDeleteZone('${CRMUtils.escapeHTML(zone)}','${CRMUtils.escapeHTML(sucursal)}')"><i class="fas fa-trash"></i></button></div></div>`;
                    }).join('') || '<div class="empty-table">Todavía no hay salones configurados.</div>'}
                </div>
                <div class="tablemap-note"><i class="fas fa-circle-info"></i><div><strong>Organización por sucursal</strong><span>Los salones vacíos se conservan y pueden utilizarse al crear o mover mesas.</span></div></div>
            </div>`);
    }

    tableMapCreateZone(event, sucursal) {
        event.preventDefault();
        const input = document.getElementById('tmNewZone');
        const name = String(input?.value || '').trim();
        if (!name) return;
        const zones = this.tableMapGetZones(sucursal);
        if (zones.some(z => z.toLowerCase() === name.toLowerCase())) return this.showToast('Ese salón ya existe', 'warning');
        zones.push(name); this.tableMapSaveZones(sucursal, zones);
        window.CRMAudit?.log?.('tablemap.zone_created', { sucursal, zone: name });
        this.showToast('Salón creado correctamente', 'success');
        this.tableMapManageZones();
    }

    tableMapRenameZone(zone, sucursal) {
        const next = prompt(`Nuevo nombre para "${zone}"`, zone);
        if (next === null) return;
        const name = String(next).trim();
        if (!name) return this.showToast('El nombre no puede estar vacío', 'warning');
        const zones = this.tableMapGetZones(sucursal);
        if (zones.some(z => z !== zone && z.toLowerCase() === name.toLowerCase())) return this.showToast('Ya existe un salón con ese nombre', 'warning');
        (CRM_DATA.mesas?.[sucursal] || []).forEach(m => { if ((m.zona || 'Salón Principal') === zone) m.zona = name; });
        this.tableMapSaveZones(sucursal, zones.map(z => z === zone ? name : z));
        if (this.tableMapZone === zone) this.tableMapZone = name;
        StorageManager.save();
        window.CRMEventBus?.emit?.('tablemap:zone-renamed', { sucursal, from: zone, to: name });
        window.CRMAudit?.log?.('tablemap.zone_renamed', { sucursal, from: zone, to: name });
        this.showToast('Salón renombrado', 'success');
        this.tableMapManageZones();
    }

    tableMapDeleteZone(zone, sucursal) {
        const mesas = CRM_DATA.mesas?.[sucursal] || [];
        const used = mesas.filter(m => (m.zona || 'Salón Principal') === zone);
        if (used.length) return this.showToast(`No puedes eliminarlo: contiene ${used.length} mesa${used.length === 1 ? '' : 's'}`, 'warning');
        if (!confirm(`¿Eliminar el salón o zona "${zone}"?`)) return;
        this.tableMapSaveZones(sucursal, this.tableMapGetZones(sucursal).filter(z => z !== zone));
        if (this.tableMapZone === zone) this.tableMapZone = 'Todas';
        window.CRMAudit?.log?.('tablemap.zone_deleted', { sucursal, zone });
        this.showToast('Salón eliminado', 'success');
        this.tableMapManageZones();
    }

    tableMapAddTable() {
        if (!this.canEdit()) { this.showToast('No tienes permiso para crear mesas', 'error'); return; }
        const sucursal = this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : (CRM_DATA.sucursales?.[0]?.id || 'plazaviva'));
        const zonaDefault = this.tableMapZone && this.tableMapZone !== 'Todas' ? this.tableMapZone : 'Salón Principal';
        const siguiente = (CRM_DATA.mesas?.[sucursal]?.length || 0) + 1;
        this.openModal('Nueva mesa', `
            <form onsubmit="crm.tableMapSaveNewTable(event,'${CRMUtils.escapeHTML(sucursal)}')">
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Número o nombre *</label><input id="tmNumero" class="form-input" value="${siguiente}" required maxlength="20"></div>
                    <div class="form-group"><label class="form-label">Capacidad *</label><input id="tmCapacidad" class="form-input" type="number" min="1" max="30" value="4" required></div>
                </div>
                <div class="form-group"><label class="form-label">Zona o salón *</label><input id="tmZona" class="form-input" value="${CRMUtils.escapeHTML(zonaDefault)}" required maxlength="50"></div>
                <div class="grid-3">
                    <div class="form-group"><label class="form-label">Forma</label><select id="tmForma" class="form-select"><option value="square">Cuadrada</option><option value="round">Redonda</option><option value="rect">Rectangular</option></select></div>
                    <div class="form-group"><label class="form-label">Tamaño</label><select id="tmTamano" class="form-select"><option value="small">Pequeña</option><option value="medium" selected>Mediana</option><option value="large">Grande</option></select></div>
                    <div class="form-group"><label class="form-label">Giro</label><select id="tmGiro" class="form-select"><option value="0">0°</option><option value="45">45°</option><option value="90">90°</option><option value="135">135°</option></select></div>
                </div>
                <div style="display:flex;gap:12px;justify-content:flex-end"><button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button><button class="btn btn-primary"><i class="fas fa-plus"></i> Crear mesa</button></div>
            </form>`);
    }

    tableMapSaveNewTable(event, sucursal) {
        event.preventDefault();
        CRM_DATA.mesas = CRM_DATA.mesas || {}; CRM_DATA.mesas[sucursal] = CRM_DATA.mesas[sucursal] || [];
        const mesas = CRM_DATA.mesas[sucursal];
        const numero = document.getElementById('tmNumero').value.trim();
        if (mesas.some(m => String(m.numero).toLowerCase() === numero.toLowerCase())) return this.showToast('Ya existe una mesa con ese número o nombre', 'warning');
        const capacidad = Math.max(1, Number(document.getElementById('tmCapacidad').value || 4));
        const zona = document.getElementById('tmZona').value.trim() || 'Salón Principal';
        const idBase = `${sucursal}-${numero}`.replace(/[^a-zA-Z0-9_-]/g, '-'); let id=idBase, i=2; while(mesas.some(m=>m.id===id)) id=`${idBase}-${i++}`;
        mesas.push({id,numero,capacidad,zona,estado:'libre',unidas:[]});
        const key=`meson_tablemap_layout_${sucursal}`; let layout={}; try{layout=CRMStorage.get(key, {})}catch{}
        layout[id]={x:5,y:8,shape:document.getElementById('tmForma').value,size:document.getElementById('tmTamano').value,rotation:Number(document.getElementById('tmGiro').value||0)};
        CRMStorage.set(key, layout); StorageManager.save(); this.closeModal(); this.tableMapSelected=id; this.tableMapZone=zona;
        window.CRMEventBus?.emit?.('tablemap:table-created',{sucursal,id}); window.CRMAudit?.log?.('tablemap.table_created',{sucursal,id,numero,capacidad,zona});
        this.showToast('Mesa creada correctamente','success'); this.navigateTo('mesas');
    }

    tableMapEditTable(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para editar mesas', 'error'); return; }
        const sucursal = this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : (CRM_DATA.sucursales?.[0]?.id || 'plazaviva'));
        const mesa=(CRM_DATA.mesas?.[sucursal]||[]).find(m=>m.id===id); if(!mesa)return this.showToast('Mesa no encontrada','error');
        const key=`meson_tablemap_layout_${sucursal}`; let layout={}; try{layout=CRMStorage.get(key, {})}catch{} const visual=layout[id]||{};
        this.openModal(`Editar Mesa ${CRMUtils.escapeHTML(mesa.numero)}`, `
            <form onsubmit="crm.tableMapSaveEditTable(event,'${CRMUtils.escapeHTML(id)}','${CRMUtils.escapeHTML(sucursal)}')">
                <div class="grid-2"><div class="form-group"><label class="form-label">Número o nombre *</label><input id="tmNumero" class="form-input" value="${CRMUtils.escapeHTML(mesa.numero)}" required maxlength="20"></div><div class="form-group"><label class="form-label">Capacidad *</label><input id="tmCapacidad" class="form-input" type="number" min="1" max="30" value="${Number(mesa.capacidad||4)}" required></div></div>
                <div class="form-group"><label class="form-label">Zona o salón *</label><input id="tmZona" class="form-input" value="${CRMUtils.escapeHTML(mesa.zona||'Salón Principal')}" required maxlength="50"></div>
                <div class="grid-3">
                    <div class="form-group"><label class="form-label">Forma</label><select id="tmForma" class="form-select">${[['square','Cuadrada'],['round','Redonda'],['rect','Rectangular']].map(([v,l])=>`<option value="${v}" ${(visual.shape||'square')===v?'selected':''}>${l}</option>`).join('')}</select></div>
                    <div class="form-group"><label class="form-label">Tamaño</label><select id="tmTamano" class="form-select">${[['small','Pequeña'],['medium','Mediana'],['large','Grande']].map(([v,l])=>`<option value="${v}" ${(visual.size||'medium')===v?'selected':''}>${l}</option>`).join('')}</select></div>
                    <div class="form-group"><label class="form-label">Giro</label><select id="tmGiro" class="form-select">${[0,45,90,135,180,225,270,315].map(v=>`<option value="${v}" ${Number(visual.rotation||0)===v?'selected':''}>${v}°</option>`).join('')}</select></div>
                </div>
                <div style="display:flex;gap:12px;justify-content:flex-end"><button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button><button class="btn btn-primary"><i class="fas fa-save"></i> Guardar cambios</button></div>
            </form>`);
    }

    tableMapSaveEditTable(event,id,sucursal){
        event.preventDefault(); const mesas=CRM_DATA.mesas?.[sucursal]||[]; const mesa=mesas.find(m=>m.id===id); if(!mesa)return;
        const numero=document.getElementById('tmNumero').value.trim(); if(mesas.some(m=>m.id!==id&&String(m.numero).toLowerCase()===numero.toLowerCase()))return this.showToast('Ya existe otra mesa con ese número o nombre','warning');
        mesa.numero=numero; mesa.capacidad=Math.max(1,Number(document.getElementById('tmCapacidad').value||4)); mesa.zona=document.getElementById('tmZona').value.trim()||'Salón Principal';
        const key=`meson_tablemap_layout_${sucursal}`; let layout={}; try{layout=CRMStorage.get(key, {})}catch{}; layout[id]={...(layout[id]||{}),shape:document.getElementById('tmForma').value,size:document.getElementById('tmTamano').value,rotation:Number(document.getElementById('tmGiro').value||0)}; CRMStorage.set(key, layout);
        StorageManager.save(); this.closeModal(); this.tableMapZone=mesa.zona; this.tableMapSelected=id; window.CRMEventBus?.emit?.('tablemap:table-updated',{sucursal,id}); window.CRMAudit?.log?.('tablemap.table_updated',{sucursal,id,numero,capacidad:mesa.capacidad,zona:mesa.zona}); this.showToast('Mesa actualizada','success'); this.navigateTo('mesas');
    }

    tableMapDeleteTable(id) {
        const sucursal = this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : (CRM_DATA.sucursales?.[0]?.id || 'plazaviva'));
        const mesas = CRM_DATA.mesas?.[sucursal] || [];
        const index = mesas.findIndex(m => m.id === id);
        if (index < 0) return;
        const mesa = mesas[index];
        if (mesa.estado !== 'libre' || mesa.reservaId || mesa.unidaA || mesa.unidas?.length) {
            this.showToast('Solo se pueden eliminar mesas libres, sin reservas y sin uniones', 'warning');
            return;
        }
        if (!confirm(`¿Eliminar la mesa ${mesa.numero}?`)) return;
        mesas.splice(index, 1);
        const key = `meson_tablemap_layout_${sucursal}`;
        try { const layout = CRMStorage.get(key, {}); delete layout[id]; CRMStorage.set(key, layout); } catch {}
        StorageManager.save();
        this.tableMapSelected = null;
        window.CRMEventBus?.emit?.('tablemap:table-deleted', { sucursal, id });
        window.CRMAudit?.log?.('tablemap.table_deleted', { sucursal, id });
        this.showToast('Mesa eliminada', 'success');
        this.navigateTo('mesas');
    }

    tableMapOpenTPV(id) { const sucursal=this.mesasSucursal || (this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva'); const mesa=(DataStore.getMesas(sucursal)||[]).find(m=>m.id===id); if(!mesa)return; this.tpvMesa=`Mesa ${mesa.numero}`; this.tpvSucursal=sucursal; this.navigateTo('tpv'); }

    // ==================== MENÚ ====================
    renderMenu() {
        const menu = DataStore.getMenu();
        const canEdit = this.canEdit();
        const categorias = [...new Set(menu.map(m => m.categoria))];

        return `
        <div class="view-section">
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">🍽️ Menú & Carta</h3>
                    ${canEdit ? `<button class="btn btn-primary" onclick="crm.nuevoPlato()"><i class="fas fa-plus"></i> Nuevo Plato</button>` : ''}
                </div>
                <div class="card-body" style="padding: 20px;">
                    ${categorias.map(cat => {
                        const platos = menu.filter(m => m.categoria === cat);
                        return `
                            <div class="menu-categoria" style="margin-bottom: 32px;">
                                <h4 style="color: var(--primary); font-size: 18px; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid var(--primary); display: inline-block;">${cat}</h4>
                                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px;">
                                    ${platos.map(m => `
                                        <div style="background: var(--surface); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 20px; transition: all 0.3s; cursor: pointer;" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.08)'" onclick="crm.verPlato(${m.id})">
                                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                                                <div style="display: flex; align-items: center; gap: 12px;">
                                                    <span style="font-size: 32px;">${m.imagen}</span>
                                                    <div>
                                                        <div style="font-weight: 600; color: #fff; font-size: 15px;">${m.nombre}</div>
                                                        <div style="font-size: 12px; color: #888; margin-top: 2px;">${m.descripcion.substring(0, 50)}${m.descripcion.length > 50 ? '...' : ''}</div>
                                                    </div>
                                                </div>
                                                <div style="text-align: right;">
                                                    <div style="font-weight: 700; color: var(--primary); font-size: 18px;">$${m.precio}</div>
                                                    <div style="font-size: 11px; color: #666;">Costo: $${m.coste}</div>
                                                </div>
                                            </div>
                                            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px;">
                                                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                                    ${m.alergenos.map(a => `<span style="font-size: 10px; background: rgba(255,217,61,0.1); color: var(--accent); padding: 2px 8px; border-radius: 10px;">${a}</span>`).join('')}
                                                </div>
                                                <div style="display: flex; align-items: center; gap: 6px;">
                                                    <span style="font-size: 11px; color: ${m.disponible ? '#4ecdc4' : '#e94560'};">${m.disponible ? '✓ Disponible' : '✗ Agotado'}</span>
                                                    <span style="font-size: 11px; color: #666;">⭐ ${m.popularidad}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>`;
    }

    verPlato(id) {
        const p = DataStore.getMenu().find(m => Number(m.id) === Number(id));
        if (!p) return;
        const esc = value => CRMUtils.escapeHTML(value ?? '');
        this.openModal(esc(p.nombre), `
            <div style="text-align:center;font-size:64px;margin-bottom:16px;">${esc(p.imagen || '🍽️')}</div>
            <p style="color:var(--text-secondary);margin-bottom:20px;">${esc(p.descripcion || 'Sin descripción')}</p>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Categoría</label><input type="text" class="form-input" value="${esc(p.categoria)}" readonly></div>
                <div class="form-group"><label class="form-label">Disponibilidad</label><input type="text" class="form-input" value="${p.disponible ? 'Disponible' : 'Agotado'}" readonly></div>
                <div class="form-group"><label class="form-label">Precio</label><input type="text" class="form-input" value="${CRMUtils.currency(p.precio)}" readonly></div>
                <div class="form-group"><label class="form-label">Coste</label><input type="text" class="form-input" value="${CRMUtils.currency(p.coste)}" readonly></div>
            </div>
            <div class="form-group"><label class="form-label">Alérgenos</label><input type="text" class="form-input" value="${esc((p.alergenos || []).length ? p.alergenos.join(', ') : 'Ninguno')}" readonly></div>
            ${this.canEdit() ? `<div class="modal-footer"><button class="btn btn-danger" onclick="crm.eliminarPlato(${Number(p.id)})"><i class="fas fa-trash"></i> Eliminar</button><button class="btn btn-primary" onclick="crm.editarPlato(${Number(p.id)})"><i class="fas fa-edit"></i> Editar plato</button></div>` : ''}
        `);
    }

    formularioPlato(plato = null) {
        const esc = value => CRMUtils.escapeHTML(value ?? '');
        const categorias = [...new Set(DataStore.getMenu().map(item => item.categoria).filter(Boolean))];
        const p = plato || { nombre:'', categoria:'Entrantes', descripcion:'', precio:'', coste:'', imagen:'🍽️', popularidad:50, disponible:true, alergenos:[] };
        return `<form onsubmit="crm.guardarPlato(event, ${plato ? Number(plato.id) : 'null'})">
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Nombre *</label><input id="menuNombre" class="form-input" required maxlength="100" value="${esc(p.nombre)}"></div>
                <div class="form-group"><label class="form-label">Categoría *</label><input id="menuCategoria" class="form-input" list="menuCategorias" required maxlength="60" value="${esc(p.categoria)}"><datalist id="menuCategorias">${categorias.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
                <div class="form-group"><label class="form-label">Precio *</label><input id="menuPrecio" class="form-input" type="number" min="0" step="0.01" required value="${Number(p.precio) || ''}"></div>
                <div class="form-group"><label class="form-label">Coste *</label><input id="menuCoste" class="form-input" type="number" min="0" step="0.01" required value="${Number(p.coste) || ''}"></div>
                <div class="form-group"><label class="form-label">Icono</label><input id="menuImagen" class="form-input" maxlength="8" value="${esc(p.imagen || '🍽️')}"></div>
                <div class="form-group"><label class="form-label">Popularidad (%)</label><input id="menuPopularidad" class="form-input" type="number" min="0" max="100" step="1" value="${Number(p.popularidad ?? 50)}"></div>
            </div>
            <div class="form-group"><label class="form-label">Descripción</label><textarea id="menuDescripcion" class="form-textarea" maxlength="500">${esc(p.descripcion)}</textarea></div>
            <div class="form-group"><label class="form-label">Alérgenos</label><input id="menuAlergenos" class="form-input" value="${esc((p.alergenos || []).join(', '))}" placeholder="gluten, lactosa, frutos secos"></div>
            <label style="display:flex;align-items:center;gap:10px;margin:12px 0 20px"><input id="menuDisponible" type="checkbox" ${p.disponible !== false ? 'checked' : ''}> Disponible para venta</label>
            <div class="modal-footer"><button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button><button class="btn btn-primary" type="submit"><i class="fas fa-save"></i> Guardar plato</button></div>
        </form>`;
    }

    editarPlato(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para editar', 'error'); return; }
        const plato = DataStore.getMenu().find(m => Number(m.id) === Number(id));
        if (!plato) { this.showToast('Plato no encontrado', 'error'); return; }
        this.openModal(`Editar: ${CRMUtils.escapeHTML(plato.nombre)}`, this.formularioPlato(plato));
    }

    guardarPlato(event, id = null) {
        event?.preventDefault();
        if (!this.canEdit()) return;
        const nombre = document.getElementById('menuNombre')?.value.trim();
        const categoria = document.getElementById('menuCategoria')?.value.trim();
        const precio = Number(document.getElementById('menuPrecio')?.value);
        const coste = Number(document.getElementById('menuCoste')?.value);
        if (!nombre || !categoria || !Number.isFinite(precio) || !Number.isFinite(coste)) { this.showToast('Revisa los campos obligatorios', 'error'); return; }
        const duplicado = CRM_DATA.menu.some(item => Number(item.id) !== Number(id) && String(item.nombre).trim().toLowerCase() === nombre.toLowerCase());
        if (duplicado) { this.showToast('Ya existe un plato con ese nombre', 'error'); return; }
        const data = {
            nombre, categoria, precio, coste,
            descripcion: document.getElementById('menuDescripcion')?.value.trim() || '',
            imagen: document.getElementById('menuImagen')?.value.trim() || '🍽️',
            popularidad: Math.max(0, Math.min(100, Number(document.getElementById('menuPopularidad')?.value) || 0)),
            disponible: Boolean(document.getElementById('menuDisponible')?.checked),
            alergenos: (document.getElementById('menuAlergenos')?.value || '').split(',').map(x=>x.trim()).filter(Boolean)
        };
        if (id == null) {
            data.id = Math.max(0, ...CRM_DATA.menu.map(item => Number(item.id) || 0)) + 1;
            CRM_DATA.menu.push(data);
            window.CRMAudit?.record?.('menu.created', { id:data.id, nombre:data.nombre });
            this.showToast('Plato creado correctamente', 'success');
        } else {
            const index = CRM_DATA.menu.findIndex(item => Number(item.id) === Number(id));
            if (index < 0) return;
            CRM_DATA.menu[index] = { ...CRM_DATA.menu[index], ...data };
            window.CRMAudit?.record?.('menu.updated', { id:Number(id), nombre:data.nombre });
            this.showToast('Plato actualizado', 'success');
        }
        StorageManager.save(StorageManager.key, CRM_DATA);
        this.closeModal();
        this.navigateTo('menu');
    }

    eliminarPlato(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para eliminar', 'error'); return; }
        const plato = CRM_DATA.menu.find(item => Number(item.id) === Number(id));
        if (!plato) return;
        if (!confirm(`¿Eliminar definitivamente “${plato.nombre}”?`)) return;
        CRM_DATA.menu = CRM_DATA.menu.filter(item => Number(item.id) !== Number(id));
        StorageManager.save(StorageManager.key, CRM_DATA);
        window.CRMAudit?.record?.('menu.deleted', { id:Number(id), nombre:plato.nombre });
        this.closeModal();
        this.showToast('Plato eliminado', 'success');
        this.navigateTo('menu');
    }

    // ==================== INVENTARIO ====================
    renderInventarioLegacy() {
        const esc = value => CRMUtils.escapeHTML(value ?? '');
        const canEdit = this.canEdit();
        const query = String(this.inventarioFiltroBuscar || '').trim().toLowerCase();
        const categoria = this.inventarioFiltroCategoria || '';
        const estado = this.inventarioFiltroEstado || '';
        const proveedor = this.inventarioFiltroProveedor || '';
        const pageSize = Number(this.inventarioPageSize || 25);
        let page = Math.max(1, Number(this.inventarioPage || 1));

        const base = DataStore.getInventario(this.currentSucursal !== 'todas' ? this.currentSucursal : null);
        const categorias = [...new Set(base.map(i => i.categoria).filter(Boolean))].sort();
        const proveedores = [...new Set(base.map(i => i.proveedor).filter(Boolean))].sort();
        let inventario = base.filter(i => {
            if (categoria && i.categoria !== categoria) return false;
            if (estado && i.estado !== estado) return false;
            if (proveedor && i.proveedor !== proveedor) return false;
            if (query) {
                const haystack = [i.id, i.producto, i.categoria, i.proveedor, i.unidad, i.sucursal, i.estado, i.ultimaCompra].join(' ').toLowerCase();
                if (!haystack.includes(query)) return false;
            }
            return true;
        });

        const totalPages = Math.max(1, Math.ceil(inventario.length / pageSize));
        page = Math.min(page, totalPages);
        this.inventarioPage = page;
        const from = inventario.length ? (page - 1) * pageSize + 1 : 0;
        const to = Math.min(page * pageSize, inventario.length);
        const visible = inventario.slice((page - 1) * pageSize, page * pageSize);
        const criticos = base.filter(i => i.estado === 'critico' || Number(i.stock) <= 0).length;
        const bajos = base.filter(i => i.estado === 'bajo').length;
        const valor = base.reduce((sum, i) => sum + (Number(i.stock) || 0) * (Number(i.precioCompra) || 0), 0);
        const unidades = base.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);

        return `
        <div class="view-section inventory-db-view">
            <div class="operational-summary inventory-summary">
                <button onclick="crm.inventarioFiltroEstado='';crm.inventarioPage=1;crm.navigateTo('inventario')"><span>Referencias</span><strong>${base.length}</strong></button>
                <button onclick="crm.inventarioFiltroEstado='critico';crm.inventarioPage=1;crm.navigateTo('inventario')"><span>Críticos</span><strong>${criticos}</strong></button>
                <button onclick="crm.inventarioFiltroEstado='bajo';crm.inventarioPage=1;crm.navigateTo('inventario')"><span>Stock bajo</span><strong>${bajos}</strong></button>
                <button><span>Valor almacén</span><strong>${CRMUtils.currency(valor)}</strong></button>
                <button><span>Stock acumulado</span><strong>${CRMUtils.number(unidades)}</strong></button>
            </div>
            <div class="card">
                <div class="card-header responsive-card-header">
                    <div><h3 class="card-title">📦 Base de datos de inventario</h3><p class="card-subtitle">Control horizontal de existencias, mínimos, costes y proveedores.</p></div>
                    <div class="header-actions">
                        <button class="btn btn-secondary" onclick="crm.exportarInventarioCSV()"><i class="fas fa-file-csv"></i> Exportar CSV</button>
                        ${canEdit ? `<button class="btn btn-primary" onclick="crm.nuevoProducto()"><i class="fas fa-plus"></i> Nuevo producto</button>` : ''}
                    </div>
                </div>
                <div class="inventory-toolbar database-toolbar">
                    <div class="toolbar-search"><i class="fas fa-search"></i><input class="form-input" value="${esc(this.inventarioFiltroBuscar || '')}" placeholder="Buscar producto, proveedor, categoría..." oninput="crm.inventarioFiltroBuscar=this.value;crm.inventarioPage=1;clearTimeout(crm._inventorySearchTimer);crm._inventorySearchTimer=setTimeout(()=>crm.navigateTo('inventario'),180)"></div>
                    <select class="form-select" onchange="crm.inventarioFiltroCategoria=this.value;crm.inventarioPage=1;crm.navigateTo('inventario')"><option value="">Todas las categorías</option>${categorias.map(x=>`<option value="${esc(x)}" ${categoria===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
                    <select class="form-select" onchange="crm.inventarioFiltroEstado=this.value;crm.inventarioPage=1;crm.navigateTo('inventario')"><option value="">Todos los estados</option><option value="ok" ${estado==='ok'?'selected':''}>Correcto</option><option value="bajo" ${estado==='bajo'?'selected':''}>Bajo</option><option value="critico" ${estado==='critico'?'selected':''}>Crítico</option></select>
                    <select class="form-select" onchange="crm.inventarioFiltroProveedor=this.value;crm.inventarioPage=1;crm.navigateTo('inventario')"><option value="">Todos los proveedores</option>${proveedores.map(x=>`<option value="${esc(x)}" ${proveedor===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
                    <button class="btn btn-secondary" onclick="crm.limpiarFiltrosInventario()"><i class="fas fa-rotate-left"></i> Limpiar</button>
                </div>
                <div class="card-body database-card-body">
                    <div class="database-table-wrap">
                        <table class="data-table inventory-db-table">
                            <thead><tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Sucursal</th><th class="numeric">Stock</th><th class="numeric">Mínimo</th><th>Estado</th><th>Proveedor</th><th class="numeric">Coste</th><th class="numeric">Valor</th><th>Última compra</th><th class="sticky-actions">Acciones</th></tr></thead>
                            <tbody>${visible.length ? visible.map(i => {
                                const currentValue=(Number(i.stock)||0)*(Number(i.precioCompra)||0);
                                const state=i.estado==='ok'?'success':i.estado==='bajo'?'warning':'danger';
                                return `<tr class="inventory-row inventory-${esc(i.estado)}"><td class="record-id">#${Number(i.id)}</td><td><button class="database-link" onclick="crm.verProducto(${Number(i.id)})">${esc(i.producto)}</button><small>${esc(i.unidad)}</small></td><td>${esc(i.categoria)}</td><td><span class="tag tag-sucursal-${esc(i.sucursal)}">${i.sucursal === 'plazaviva' ? 'Centro' : 'Norte'}</span></td><td class="numeric"><strong>${CRMUtils.number(i.stock)}</strong> ${esc(i.unidad)}</td><td class="numeric">${CRMUtils.number(i.stockMinimo)} ${esc(i.unidad)}</td><td><span class="tag tag-${state}">${esc(String(i.estado||'').toUpperCase())}</span></td><td>${esc(i.proveedor||'Sin proveedor')}</td><td class="numeric">${CRMUtils.currency(i.precioCompra||0)}</td><td class="numeric"><strong>${CRMUtils.currency(currentValue)}</strong></td><td>${esc(i.ultimaCompra||'-')}</td><td class="sticky-actions"><div class="row-actions"><button class="btn btn-sm btn-secondary" title="Consultar" onclick="crm.verProducto(${Number(i.id)})"><i class="fas fa-eye"></i></button>${canEdit?`<button class="btn btn-sm btn-secondary" title="Editar" onclick="crm.editarProducto(${Number(i.id)})"><i class="fas fa-edit"></i></button><button class="btn btn-sm btn-danger" title="Eliminar" onclick="crm.eliminarProducto(${Number(i.id)})"><i class="fas fa-trash"></i></button>`:''}</div></td></tr>`;
                            }).join('') : `<tr><td colspan="12"><div class="empty-operational"><i class="fas fa-box-open"></i><strong>Sin resultados</strong><span>No hay productos que coincidan con los filtros.</span></div></td></tr>`}</tbody>
                        </table>
                    </div>
                    <div class="database-footer"><div><label>Registros por página <select class="form-select compact-select" onchange="crm.inventarioPageSize=Number(this.value);crm.inventarioPage=1;crm.navigateTo('inventario')">${[10,25,50,100].map(n=>`<option value="${n}" ${pageSize===n?'selected':''}>${n}</option>`).join('')}</select></label><span>${from}-${to} de ${inventario.length} registros</span></div><div class="pagination-controls"><button class="btn btn-sm btn-secondary" ${page<=1?'disabled':''} onclick="crm.inventarioPage=${page-1};crm.navigateTo('inventario')"><i class="fas fa-chevron-left"></i></button><span>Página ${page} de ${totalPages}</span><button class="btn btn-sm btn-secondary" ${page>=totalPages?'disabled':''} onclick="crm.inventarioPage=${page+1};crm.navigateTo('inventario')"><i class="fas fa-chevron-right"></i></button></div></div>
                </div>
            </div>
        </div>`;
    }

    limpiarFiltrosInventario() {
        this.inventarioFiltroBuscar = '';
        this.inventarioFiltroCategoria = '';
        this.inventarioFiltroEstado = '';
        this.inventarioFiltroProveedor = '';
        this.inventarioPage = 1;
        this.navigateTo('inventario');
    }

    exportarInventarioCSV() {
        const query = String(this.inventarioFiltroBuscar || '').trim().toLowerCase();
        const categoria = this.inventarioFiltroCategoria || '';
        const estado = this.inventarioFiltroEstado || '';
        const proveedor = this.inventarioFiltroProveedor || '';
        const rows = DataStore.getInventario(this.currentSucursal !== 'todas' ? this.currentSucursal : null).filter(i => {
            if (categoria && i.categoria !== categoria) return false;
            if (estado && i.estado !== estado) return false;
            if (proveedor && i.proveedor !== proveedor) return false;
            if (query && ![i.id,i.producto,i.categoria,i.proveedor,i.unidad,i.sucursal,i.estado,i.ultimaCompra].join(' ').toLowerCase().includes(query)) return false;
            return true;
        });
        const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
        const header = ['ID','Producto','Categoría','Sucursal','Stock','Unidad','Stock mínimo','Estado','Proveedor','Coste compra','Valor stock','Última compra'];
        const csv = [header, ...rows.map(i => [i.id,i.producto,i.categoria,i.sucursal,i.stock,i.unidad,i.stockMinimo,i.estado,i.proveedor,i.precioCompra,(Number(i.stock)||0)*(Number(i.precioCompra)||0),i.ultimaCompra])].map(row => row.map(quote).join(';')).join('\n');
        const blob = new Blob(['\ufeff' + csv], {type:'text/csv;charset=utf-8;'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href=url; a.download=`inventario_${CRMUtils.today()}.csv`; a.click(); URL.revokeObjectURL(url);
        this.showToast(`${rows.length} productos exportados`, 'success');
    }

    // ==================== PEDIDOS ====================
    renderPedidos() {
        const esc = value => CRMUtils.escapeHTML(value ?? '');
        const money = value => CRMUtils.currency(Number(value) || 0);
        const filtroEstado = this.pedidoFiltroEstado || '';
        const filtroBuscar = String(this.pedidoFiltroBuscar || '').trim().toLowerCase();
        const fechaDesde = this.pedidoFechaDesde || '';
        const fechaHasta = this.pedidoFechaHasta || '';
        const filtroPago = this.pedidoFiltroPago || '';
        const pageSize = Number(this.pedidoPageSize || 25);

        let pedidos = DataStore.getPedidos();
        if (this.currentSucursal !== 'todas') pedidos = pedidos.filter(p => p.sucursal === this.currentSucursal);
        if (filtroEstado) pedidos = pedidos.filter(p => p.estado === filtroEstado);
        if (fechaDesde) pedidos = pedidos.filter(p => String(p.fecha || '') >= fechaDesde);
        if (fechaHasta) pedidos = pedidos.filter(p => String(p.fecha || '') <= fechaHasta);
        if (filtroPago) pedidos = pedidos.filter(p => String(p.metodoPago || p.pago?.metodo || '') === filtroPago);
        if (filtroBuscar) {
            pedidos = pedidos.filter(p => {
                const reserva = p.reservaId ? CRM_DATA.reservas.find(r => Number(r.id) === Number(p.reservaId)) : null;
                const haystack = [p.id,p.mesa,p.sucursal,p.estado,p.fecha,p.hora,p.metodoPago,reserva?.clienteNombre,
                    ...(Array.isArray(p.items) ? p.items.map(i => i.plato) : [])].join(' ').toLowerCase();
                return haystack.includes(filtroBuscar);
            });
        }
        pedidos.sort((a,b) => `${b.fecha || ''} ${b.hora || ''}`.localeCompare(`${a.fecha || ''} ${a.hora || ''}`));

        const totalRegistros = pedidos.length;
        const totalPaginas = Math.max(1, Math.ceil(totalRegistros / pageSize));
        const pagina = Math.min(Math.max(1, Number(this.pedidoPage || 1)), totalPaginas);
        this.pedidoPage = pagina;
        const inicio = (pagina - 1) * pageSize;
        const pedidosPagina = pedidos.slice(inicio, inicio + pageSize);
        const canEdit = this.canEdit();
        const totalVentas = pedidos.reduce((sum, p) => sum + Number(p.total || 0), 0);
        const totalPropinas = pedidos.reduce((sum, p) => sum + Number(p.propina || 0), 0);
        const totalCobrado = pedidos.filter(p => p.estado === 'pagado').reduce((sum, p) => sum + Number(p.totalCobrado ?? (Number(p.total || 0) + Number(p.propina || 0))), 0);
        const pendientes = pedidos.filter(p => p.estado !== 'pagado').length;
        const metodos = [...new Set(DataStore.getPedidos().map(p => p.metodoPago || p.pago?.metodo).filter(Boolean))].sort();

        const rowHTML = p => {
            const reserva = p.reservaId ? CRM_DATA.reservas.find(r => Number(r.id) === Number(p.reservaId)) : null;
            const items = Array.isArray(p.items) ? p.items : [];
            const unidades = items.reduce((sum, item) => sum + Number(item.cantidad || 0), 0);
            const metodo = p.metodoPago || p.pago?.metodo || '—';
            const tag = p.estado === 'pagado' ? 'success' : p.estado === 'servido' ? 'info' : 'warning';
            return `<tr>
                <td><strong>#${Number(p.id)}</strong></td>
                <td>${esc(p.fecha || '—')}</td><td>${esc(p.hora || '—')}</td>
                <td><button class="order-record-link" onclick="crm.verPedido(${Number(p.id)})">${esc(p.mesa || 'Mostrador')}</button></td>
                <td>${esc(reserva?.clienteNombre || 'Venta directa')}</td>
                <td>${esc(p.sucursal === 'plazaviva' ? 'Centro' : p.sucursal === 'puebla' ? 'Norte' : p.sucursal || '—')}</td>
                <td title="${esc(items.map(i => `${i.cantidad || 0}× ${i.plato || ''}`).join(', '))}">${unidades} uds. / ${items.length} líneas</td>
                <td><strong>${money(p.total)}</strong></td>
                <td class="order-tip-cell">${money(p.propina)}</td>
                <td><strong>${money(p.totalCobrado ?? (Number(p.total || 0) + Number(p.propina || 0)))}</strong></td>
                <td>${esc(metodo)}</td>
                <td><span class="tag tag-${tag}">${esc(p.estado || 'sin estado')}</span></td>
                <td class="db-actions-cell">
                    <button class="btn btn-sm btn-secondary" onclick="crm.verPedido(${Number(p.id)})" title="Consultar"><i class="fas fa-eye"></i></button>
                    ${canEdit && p.estado !== 'pagado' ? `<button class="btn btn-sm btn-secondary" onclick="crm.avanzarEstadoPedido(${Number(p.id)})" title="Avanzar estado"><i class="fas fa-arrow-right"></i></button>` : ''}
                    ${canEdit ? `<button class="btn btn-sm btn-secondary" onclick="crm.editarPropina(${Number(p.id)})" title="Editar propina"><i class="fas fa-hand-holding-usd"></i></button>
                    <button class="btn btn-sm btn-secondary danger-action" onclick="crm.eliminarPedido(${Number(p.id)})" title="Eliminar"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            </tr>`;
        };

        return `<div class="view-section orders-db-view">
            <div class="stats-grid orders-stats-grid">
                <div class="stat-card primary"><div class="stat-label">Ventas filtradas</div><div class="stat-value">${money(totalVentas)}</div><div class="stat-change">${totalRegistros} pedidos</div></div>
                <div class="stat-card accent"><div class="stat-label">Propinas</div><div class="stat-value order-tip-total">${money(totalPropinas)}</div><div class="stat-change">${pedidos.filter(p=>Number(p.propina||0)>0).length} tickets</div></div>
                <div class="stat-card success"><div class="stat-label">Total cobrado</div><div class="stat-value">${money(totalCobrado)}</div><div class="stat-change up"><i class="fas fa-check"></i> Pedidos pagados</div></div>
                <div class="stat-card purple"><div class="stat-label">Pendientes</div><div class="stat-value">${pendientes}</div><div class="stat-change">Ticket medio ${money(totalRegistros ? totalVentas/totalRegistros : 0)}</div></div>
            </div>

            <div class="card orders-db-card">
                <div class="card-header orders-db-header">
                    <div><h3 class="card-title"><i class="fas fa-receipt"></i> Base de datos de pedidos</h3><p class="db-subtitle">Seguimiento de comandas, cobros y propinas</p></div>
                    <div class="db-header-actions">${canEdit ? `<button class="btn btn-primary" onclick="crm.nuevoPedido()"><i class="fas fa-plus"></i> Nuevo pedido</button>` : ''}<button class="btn btn-secondary" onclick="crm.exportarPedidosCSV()"><i class="fas fa-file-csv"></i> Exportar CSV</button><button class="btn btn-secondary" onclick="crm.verReportePropinas()"><i class="fas fa-hand-holding-usd"></i> Informe propinas</button></div>
                </div>
                <div class="card-body orders-toolbar">
                    <div class="orders-filter-grid">
                        <div class="search-box orders-search"><i class="fas fa-search"></i><input type="search" value="${esc(this.pedidoFiltroBuscar || '')}" placeholder="ID, mesa, cliente, plato..." oninput="crm.pedidoFiltroBuscar=this.value;crm.pedidoPage=1;crm.navigateTo('pedidos')"></div>
                        <select class="form-select" onchange="crm.pedidoFiltroEstado=this.value;crm.pedidoPage=1;crm.navigateTo('pedidos')"><option value="">Todos los estados</option>${['en preparación','servido','pagado'].map(e=>`<option value="${e}" ${filtroEstado===e?'selected':''}>${e}</option>`).join('')}</select>
                        <select class="form-select" onchange="crm.pedidoFiltroPago=this.value;crm.pedidoPage=1;crm.navigateTo('pedidos')"><option value="">Todos los pagos</option>${metodos.map(m=>`<option value="${esc(m)}" ${filtroPago===m?'selected':''}>${esc(m)}</option>`).join('')}</select>
                        <input class="form-input" type="date" value="${esc(fechaDesde)}" title="Desde" onchange="crm.pedidoFechaDesde=this.value;crm.pedidoPage=1;crm.navigateTo('pedidos')">
                        <input class="form-input" type="date" value="${esc(fechaHasta)}" title="Hasta" onchange="crm.pedidoFechaHasta=this.value;crm.pedidoPage=1;crm.navigateTo('pedidos')">
                        ${(filtroEstado||filtroBuscar||fechaDesde||fechaHasta||filtroPago) ? `<button class="btn btn-secondary" onclick="crm.limpiarFiltrosPedidos()"><i class="fas fa-times"></i> Limpiar</button>` : ''}
                    </div>
                </div>
                <div class="db-table-scroll orders-table-scroll"><table class="data-table orders-db-table"><thead><tr><th>ID</th><th>Fecha</th><th>Hora</th><th>Mesa</th><th>Cliente</th><th>Sucursal</th><th>Artículos</th><th>Consumición</th><th>Propina</th><th>Total cobrado</th><th>Método</th><th>Estado</th><th class="db-actions-head">Acciones</th></tr></thead><tbody>${pedidosPagina.length ? pedidosPagina.map(rowHTML).join('') : '<tr><td colspan="13" class="db-empty-cell">No hay pedidos que coincidan con los filtros.</td></tr>'}</tbody></table></div>
                <div class="db-pagination orders-pagination"><div class="db-page-info">${totalRegistros ? `${inicio+1}-${Math.min(inicio+pageSize,totalRegistros)} de ${totalRegistros} registros` : '0 registros'}</div><div class="db-pagination-controls"><label>Mostrar <select class="form-select db-page-size" onchange="crm.pedidoPageSize=Number(this.value);crm.pedidoPage=1;crm.navigateTo('pedidos')">${[10,25,50,100].map(n=>`<option value="${n}" ${pageSize===n?'selected':''}>${n}</option>`).join('')}</select></label><button class="btn btn-sm btn-secondary" ${pagina<=1?'disabled':''} onclick="crm.pedidoPage=${pagina-1};crm.navigateTo('pedidos')"><i class="fas fa-chevron-left"></i></button><span>Página ${pagina} de ${totalPaginas}</span><button class="btn btn-sm btn-secondary" ${pagina>=totalPaginas?'disabled':''} onclick="crm.pedidoPage=${pagina+1};crm.navigateTo('pedidos')"><i class="fas fa-chevron-right"></i></button></div></div>
            </div>
        </div>`;
    }

    limpiarFiltrosPedidos() {
        this.pedidoFiltroEstado = '';
        this.pedidoFiltroBuscar = '';
        this.pedidoFechaDesde = '';
        this.pedidoFechaHasta = '';
        this.pedidoFiltroPago = '';
        this.pedidoPage = 1;
        this.navigateTo('pedidos');
    }

    exportarPedidosCSV() {
        const query = String(this.pedidoFiltroBuscar || '').trim().toLowerCase();
        const estado = this.pedidoFiltroEstado || '';
        const desde = this.pedidoFechaDesde || '';
        const hasta = this.pedidoFechaHasta || '';
        const pago = this.pedidoFiltroPago || '';
        let rows = DataStore.getPedidos().filter(p => this.currentSucursal === 'todas' || p.sucursal === this.currentSucursal);
        if (estado) rows = rows.filter(p => p.estado === estado);
        if (desde) rows = rows.filter(p => String(p.fecha || '') >= desde);
        if (hasta) rows = rows.filter(p => String(p.fecha || '') <= hasta);
        if (pago) rows = rows.filter(p => String(p.metodoPago || p.pago?.metodo || '') === pago);
        if (query) rows = rows.filter(p => {
            const reserva = p.reservaId ? CRM_DATA.reservas.find(r => Number(r.id) === Number(p.reservaId)) : null;
            return [p.id,p.mesa,p.sucursal,p.estado,p.fecha,p.hora,p.metodoPago,reserva?.clienteNombre,...(p.items||[]).map(i=>i.plato)].join(' ').toLowerCase().includes(query);
        });
        const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
        const header = ['ID','Fecha','Hora','Mesa','Cliente','Sucursal','Artículos','Consumición','Propina','Total cobrado','Método de pago','Estado'];
        const csvRows = rows.map(p => {
            const reserva = p.reservaId ? CRM_DATA.reservas.find(r => Number(r.id) === Number(p.reservaId)) : null;
            return [p.id,p.fecha,p.hora,p.mesa,reserva?.clienteNombre||'Venta directa',p.sucursal,(p.items||[]).map(i=>`${i.cantidad}x ${i.plato}`).join(' | '),p.total,p.propina||0,p.totalCobrado ?? (Number(p.total||0)+Number(p.propina||0)),p.metodoPago||p.pago?.metodo||'',p.estado];
        });
        const csv = [header,...csvRows].map(row => row.map(quote).join(';')).join('\n');
        const blob = new Blob(['\ufeff'+csv], {type:'text/csv;charset=utf-8;'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href=url; a.download=`pedidos_${CRMUtils.today()}.csv`; a.click(); URL.revokeObjectURL(url);
        this.showToast(`${rows.length} pedidos exportados`, 'success');
    }

    verPedido(id) {
        const p = CRM_DATA.pedidos.find(ped => ped.id === id);
        if (!p) return;

        const canEdit = this.canEdit();
        const reserva = p.reservaId ? CRM_DATA.reservas.find(r => r.id === p.reservaId) : null;
        const totalConPropina = p.total + (p.propina || 0);

        this.openModal(`Pedido #${p.id} — ${p.mesa}`, `
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Mesa</label><input type="text" class="form-input" value="${p.mesa}" readonly></div>
                <div class="form-group"><label class="form-label">Sucursal</label><input type="text" class="form-input" value="${p.sucursal === 'plazaviva' ? 'Sucursal PLAZA VIVA' : 'Sucursal Puebla'}" readonly></div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Fecha</label><input type="text" class="form-input" value="${p.fecha || '-'}" readonly></div>
                <div class="form-group"><label class="form-label">Hora</label><input type="text" class="form-input" value="${p.hora}" readonly></div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Estado</label><input type="text" class="form-input" value="${p.estado.toUpperCase()}" readonly style="color:${p.estado === 'pagado' ? 'var(--success)' : p.estado === 'servido' ? 'var(--info)' : 'var(--accent)'};font-weight:600;"></div>
                <div class="form-group"><label class="form-label">Propina</label><input type="text" class="form-input" value="$${p.propina || 0}" readonly style="color:var(--accent);font-weight:600;"></div>
            </div>
            ${reserva ? `<div class="form-group"><label class="form-label">Reserva asociada</label><input type="text" class="form-input" value="${reserva.clienteNombre} — ${reserva.fecha} ${reserva.hora}" readonly></div>` : ''}
            <div class="form-group"><label class="form-label">Items del pedido</label></div>
            ${p.items.map(item => `
                <div class="list-item">
                    <div class="list-content"><p class="list-title">${item.plato}</p><p class="list-subtitle">Cantidad: ${item.cantidad} × $${item.precio}</p></div>
                    <span style="font-weight:700;">$${item.precio * item.cantidad}</span>
                </div>
            `).join('')}
            <div style="border-top:1px solid var(--border-color);margin-top:16px;padding-top:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <span style="font-size:14px;">Subtotal</span>
                    <span style="font-size:16px;font-weight:600;">$${p.total}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <span style="font-size:14px;color:var(--accent);">Propina</span>
                    <span style="font-size:16px;font-weight:600;color:var(--accent);">$${p.propina || 0}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border-color);padding-top:12px;">
                    <span style="font-size:18px;font-weight:700;">TOTAL A PAGAR</span>
                    <span style="font-size:24px;font-weight:700;color:var(--primary);">$${totalConPropina}</span>
                </div>
            </div>
            ${canEdit ? `
                <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:16px;">
                    <button class="btn btn-secondary" onclick="crm.editarPropina(${p.id});crm.closeModal();"><i class="fas fa-hand-holding-usd"></i> Editar Propina</button>
                    ${p.estado !== 'pagado' ? `<button class="btn btn-primary" onclick="crm.avanzarEstadoPedido(${p.id});crm.closeModal();"><i class="fas fa-arrow-right"></i> Avanzar estado</button>` : ''}
                </div>
            ` : ''}
        `);
    }

    editarPropina(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso', 'error'); return; }
        const p = CRM_DATA.pedidos.find(ped => ped.id === id);
        if (!p) return;

        this.openModal(`Editar Propina — Pedido #${p.id}`, `
            <form onsubmit="crm.guardarPropina(event, ${p.id})">
                <div class="form-group">
                    <label class="form-label">Mesa</label>
                    <input type="text" class="form-input" value="${p.mesa}" readonly>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Total del pedido</label><input type="text" class="form-input" value="$${p.total}" readonly></div>
                    <div class="form-group"><label class="form-label">Estado</label><input type="text" class="form-input" value="${p.estado.toUpperCase()}" readonly></div>
                </div>
                <div class="form-group">
                    <label class="form-label">Propina ($) *</label>
                    <input type="number" class="form-input" id="propinaValor" min="0" step="0.5" value="${p.propina || 0}" required>
                    <p style="font-size:12px;color:var(--text-secondary);margin-top:6px;">Sugerido: 10% = $${Math.round(p.total * 0.1 * 100) / 100}</p>
                </div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Propina</button>
                </div>
            </form>
        `);
    }

    guardarPropina(e, id) {
        e.preventDefault();
        e.stopPropagation();
        const propina = parseFloat(document.getElementById('propinaValor').value) || 0;
        DataStore.updatePedido(id, { propina: propina });
        this.closeModal();
        this.showToast('Propina actualizada correctamente', 'success');
        this.navigateTo('pedidos');
    }

    avanzarEstadoPedido(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso', 'error'); return; }
        const p = CRM_DATA.pedidos.find(ped => ped.id === id);
        if (!p) return;

        const estados = ['en preparación', 'servido', 'pagado'];
        const idx = estados.indexOf(p.estado);
        if (idx < estados.length - 1) {
            p.estado = estados[idx + 1];
            this.showToast(`Pedido #${p.id} ahora está: ${p.estado.toUpperCase()}`, 'success');
            this.navigateTo('pedidos');
        } else {
            this.showToast('El pedido ya está pagado', 'warning');
        }
    }

    cambiarEstadoPedido(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso', 'error'); return; }
        const p = CRM_DATA.pedidos.find(ped => ped.id === id);
        if (!p) return;

        const estados = ['en preparación', 'servido', 'pagado'];
        this.openModal('Cambiar Estado del Pedido', `
            <p style="color:var(--text-secondary);margin-bottom:16px;">Selecciona el nuevo estado para el Pedido #${p.id}:</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
                ${estados.map(e => `
                    <button class="btn ${p.estado === e ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start;" onclick="crm.confirmarEstadoPedido(${id}, '${e}')">
                        <i class="fas ${e === 'en preparación' ? 'fa-fire' : e === 'servido' ? 'fa-utensils' : 'fa-check-circle'}"></i>
                        ${e.toUpperCase()} ${p.estado === e ? '(actual)' : ''}
                    </button>
                `).join('')}
            </div>
            <div style="margin-top:16px;text-align:center;">
                <button class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
            </div>
        `);
    }

    confirmarEstadoPedido(id, nuevoEstado) {
        const p = CRM_DATA.pedidos.find(ped => ped.id === id);
        if (p) {
            p.estado = nuevoEstado;
            this.closeModal();
            this.showToast(`Pedido #${p.id} actualizado a: ${nuevoEstado.toUpperCase()}`, 'success');
            this.navigateTo('pedidos');
        }
    }

    eliminarPedido(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso', 'error'); return; }
        if (!confirm('¿Estás seguro de que quieres eliminar este pedido? Esta acción no se puede deshacer.')) return;

        if (DataStore.deletePedido(id)) {
            this.showToast('Pedido eliminado correctamente', 'success');
            this.navigateTo('pedidos');
        } else {
            this.showToast('No se pudo eliminar el pedido', 'error');
        }
    }

    nuevoPedido() {
        if (!this.canEdit()) { this.showToast('No tienes permiso para crear pedidos', 'error'); return; }

        const menu = DataStore.getMenu().filter(m => m.disponible);
        const sucursalDefault = this.currentSucursal !== 'todas' ? this.currentSucursal : 'plazaviva';
        const mesas = DataStore.getMesas(sucursalDefault).filter(m => m.estado !== 'reservada');
        const hoy = this.getToday();

        this.openModal('Nuevo Pedido', `
            <form onsubmit="crm.guardarNuevoPedido(event)">
                <div class="form-group">
                    <label class="form-label">Sucursal *</label>
                    <select class="form-select" id="npSucursal" required onchange="crm.actualizarMesasNuevoPedido()">
                        ${this.currentUser && this.currentUser.rol !== 'admin' && this.currentUser.sucursal !== 'todas' 
                            ? `<option value="${this.currentUser.sucursal}">${this.currentUser.sucursal === 'plazaviva' ? 'Sucursal PLAZA VIVA' : 'Sucursal Puebla'}</option>`
                            : `<option value="plazaviva">Sucursal PLAZA VIVA</option><option value="puebla">Sucursal Puebla</option>`
                        }
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Mesa *</label>
                    <select class="form-select" id="npMesa" required>
                        <option value="">Seleccionar mesa...</option>
                        ${mesas.map(m => `<option value="Mesa ${m.numero}">Mesa ${m.numero} (${m.zona})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Reserva (opcional)</label>
                    <select class="form-select" id="npReserva">
                        <option value="">Sin reserva</option>
                        ${DataStore.getReservas({ sucursal: sucursalDefault, fecha: hoy }).filter(r => r.estado === 'confirmada' || r.estado === 'sentados').map(r => `<option value="${r.id}">#${r.id} — ${r.clienteNombre} — ${r.mesa}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Items del pedido</label>
                    <div id="npItemsContainer" style="display:flex;flex-direction:column;gap:8px;">
                        <div class="np-item-row" style="display:flex;gap:8px;align-items:center;">
                            <select class="form-select np-plato" style="flex:2;" onchange="crm.actualizarTotalNuevoPedido()">
                                <option value="">Seleccionar plato...</option>
                                ${menu.map(m => `<option value="${m.id}" data-precio="${m.precio}">${m.nombre} — $${m.precio}</option>`).join('')}
                            </select>
                            <input type="number" class="form-input np-cantidad" min="1" value="1" style="width:70px;" onchange="crm.actualizarTotalNuevoPedido()">
                            <button type="button" class="btn btn-sm btn-secondary" onclick="this.parentElement.remove();crm.actualizarTotalNuevoPedido();" style="color:var(--danger);"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                    <button type="button" class="btn btn-sm btn-secondary" onclick="crm.agregarItemNuevoPedido()" style="margin-top:8px;"><i class="fas fa-plus"></i> Agregar item</button>
                </div>
                <div class="grid-2">
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Propina ($)</label>
                        <input type="number" class="form-input" id="npPropina" min="0" step="0.5" value="0" onchange="crm.actualizarTotalNuevoPedido()">
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Fecha</label>
                        <input type="date" class="form-input" id="npFecha" value="${hoy}" required>
                    </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;padding:16px;background:var(--bg-dark);border-radius:8px;margin-bottom:20px;margin-top:16px;">
                    <div>
                        <span style="font-size:14px;color:var(--text-secondary);">Subtotal</span>
                        <div id="npSubtotal" style="font-size:16px;font-weight:600;">$0</div>
                    </div>
                    <div style="text-align:center;">
                        <span style="font-size:14px;color:var(--accent);">Propina</span>
                        <div id="npPropinaDisplay" style="font-size:16px;font-weight:600;color:var(--accent);">$0</div>
                    </div>
                    <div style="text-align:right;">
                        <span style="font-size:14px;color:var(--text-secondary);">TOTAL</span>
                        <div id="npTotal" style="font-size:24px;font-weight:700;color:var(--primary);">$0</div>
                    </div>
                </div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Crear Pedido</button>
                </div>
            </form>
        `);
    }

    agregarItemNuevoPedido() {
        const menu = DataStore.getMenu().filter(m => m.disponible);
        const container = document.getElementById('npItemsContainer');
        const div = document.createElement('div');
        div.className = 'np-item-row';
        div.style.cssText = 'display:flex;gap:8px;align-items:center;';
        div.innerHTML = `
            <select class="form-select np-plato" style="flex:2;" onchange="crm.actualizarTotalNuevoPedido()">
                <option value="">Seleccionar plato...</option>
                ${menu.map(m => `<option value="${m.id}" data-precio="${m.precio}">${m.nombre} — $${m.precio}</option>`).join('')}
            </select>
            <input type="number" class="form-input np-cantidad" min="1" value="1" style="width:70px;" onchange="crm.actualizarTotalNuevoPedido()">
            <button type="button" class="btn btn-sm btn-secondary" onclick="this.parentElement.remove();crm.actualizarTotalNuevoPedido();" style="color:var(--danger);"><i class="fas fa-trash"></i></button>
        `;
        container.appendChild(div);
    }

    actualizarTotalNuevoPedido() {
        let subtotal = 0;
        document.querySelectorAll('.np-item-row').forEach(row => {
            const select = row.querySelector('.np-plato');
            const cantidad = row.querySelector('.np-cantidad');
            if (select && cantidad && select.selectedOptions[0]) {
                const precio = parseFloat(select.selectedOptions[0].dataset.precio) || 0;
                subtotal += precio * parseInt(cantidad.value || 0);
            }
        });
        const propina = parseFloat(document.getElementById('npPropina').value) || 0;
        const total = subtotal + propina;

        const subtotalEl = document.getElementById('npSubtotal');
        const propinaEl = document.getElementById('npPropinaDisplay');
        const totalEl = document.getElementById('npTotal');
        if (subtotalEl) subtotalEl.textContent = '$' + subtotal;
        if (propinaEl) propinaEl.textContent = '$' + propina;
        if (totalEl) totalEl.textContent = '$' + total;
    }

    actualizarMesasNuevoPedido() {
        const sucursal = document.getElementById('npSucursal').value;
        const mesaSelect = document.getElementById('npMesa');
        const mesas = DataStore.getMesas(sucursal).filter(m => m.estado !== 'reservada');
        mesaSelect.innerHTML = '<option value="">Seleccionar mesa...</option>' + 
            mesas.map(m => `<option value="Mesa ${m.numero}">Mesa ${m.numero} (${m.zona})</option>`).join('');
    }

    guardarNuevoPedido(e) {
        e.preventDefault();
        e.stopPropagation();
        const sucursal = document.getElementById('npSucursal').value;
        const mesa = document.getElementById('npMesa').value;
        const reservaId = document.getElementById('npReserva').value;
        const fecha = document.getElementById('npFecha').value;
        const propina = parseFloat(document.getElementById('npPropina').value) || 0;

        if (!mesa) {
            this.showToast('Selecciona una mesa', 'warning');
            return;
        }

        const items = [];
        let subtotal = 0;
        document.querySelectorAll('.np-item-row').forEach(row => {
            const select = row.querySelector('.np-plato');
            const cantidad = row.querySelector('.np-cantidad');
            if (select && cantidad && select.value) {
                const platoId = parseInt(select.value);
                const plato = DataStore.getMenu().find(m => m.id === platoId);
                if (plato) {
                    const cant = parseInt(cantidad.value) || 1;
                    items.push({ plato: plato.nombre, cantidad: cant, precio: plato.precio });
                    subtotal += plato.precio * cant;
                }
            }
        });

        if (items.length === 0) {
            this.showToast('Agrega al menos un item al pedido', 'warning');
            return;
        }

        const nuevoPedido = {
            id: Math.max(...CRM_DATA.pedidos.map(p => p.id), 0) + 1,
            reservaId: reservaId ? parseInt(reservaId) : null,
            mesa: mesa,
            sucursal: sucursal,
            items: items,
            total: subtotal,
            propina: propina,
            estado: 'en preparación',
            fecha: fecha,
            hora: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
        };

        DataStore.addPedido(nuevoPedido);
        this.closeModal();
        this.showToast('Pedido creado correctamente', 'success');
        this.navigateTo('pedidos');
    }

    // ==================== REPORTE DE PROPINAS ====================
    verReportePropinas() {
        const hoy = this.getToday();
        const pedidos = DataStore.getPedidos();

        // Get unique dates from pedidos
        const fechas = [...new Set(pedidos.map(p => p.fecha).filter(f => f))].sort();
        const fechaDesde = this.propinaFechaDesde || (fechas.length > 0 ? fechas[0] : hoy);
        const fechaHasta = this.propinaFechaHasta || hoy;

        let pedidosFiltrados = pedidos.filter(p => p.fecha >= fechaDesde && p.fecha <= fechaHasta);
        if (this.currentSucursal !== 'todas') {
            pedidosFiltrados = pedidosFiltrados.filter(p => p.sucursal === this.currentSucursal);
        }

        const totalPropinas = pedidosFiltrados.reduce((sum, p) => sum + (p.propina || 0), 0);
        const totalVentas = pedidosFiltrados.reduce((sum, p) => sum + p.total, 0);
        const promedioPropina = pedidosFiltrados.length > 0 ? totalPropinas / pedidosFiltrados.length : 0;
        const porcentajePropina = totalVentas > 0 ? (totalPropinas / totalVentas * 100) : 0;

        // Group by date
        const porFecha = {};
        pedidosFiltrados.forEach(p => {
            if (!porFecha[p.fecha]) porFecha[p.fecha] = { propina: 0, ventas: 0, count: 0 };
            porFecha[p.fecha].propina += (p.propina || 0);
            porFecha[p.fecha].ventas += p.total;
            porFecha[p.fecha].count += 1;
        });

        // Group by sucursal
        const porSucursal = { plazaviva: { propina: 0, ventas: 0, count: 0 }, puebla: { propina: 0, ventas: 0, count: 0 } };
        pedidosFiltrados.forEach(p => {
            if (porSucursal[p.sucursal]) {
                porSucursal[p.sucursal].propina += (p.propina || 0);
                porSucursal[p.sucursal].ventas += p.total;
                porSucursal[p.sucursal].count += 1;
            }
        });

        this.openModal('💰 Reporte de Propinas', `
            <div style="margin-bottom:24px;">
                <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;">
                    <div class="form-group" style="flex:1;min-width:140px;margin-bottom:0;">
                        <label class="form-label">Desde</label>
                        <input type="date" class="form-input" id="rpFechaDesde" value="${fechaDesde}" onchange="crm.propinaFechaDesde=this.value;crm.verReportePropinas()">
                    </div>
                    <div class="form-group" style="flex:1;min-width:140px;margin-bottom:0;">
                        <label class="form-label">Hasta</label>
                        <input type="date" class="form-input" id="rpFechaHasta" value="${fechaHasta}" onchange="crm.propinaFechaHasta=this.value;crm.verReportePropinas()">
                    </div>
                </div>

                <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);margin-bottom:24px;">
                    <div class="stat-card accent">
                        <div class="stat-label">Total Propinas</div>
                        <div class="stat-value" style="color:var(--accent);">$${totalPropinas.toLocaleString()}</div>
                        <div class="stat-change">en el período</div>
                    </div>
                    <div class="stat-card primary">
                        <div class="stat-label">Ventas del Período</div>
                        <div class="stat-value">$${totalVentas.toLocaleString()}</div>
                        <div class="stat-change">${pedidosFiltrados.length} pedidos</div>
                    </div>
                    <div class="stat-card secondary">
                        <div class="stat-label">Propina Promedio</div>
                        <div class="stat-value" style="color:var(--secondary);">$${Math.round(promedioPropina * 100) / 100}</div>
                        <div class="stat-change">por pedido</div>
                    </div>
                    <div class="stat-card purple">
                        <div class="stat-label">% Propina</div>
                        <div class="stat-value" style="color:var(--purple);">${Math.round(porcentajePropina * 10) / 10}%</div>
                        <div class="stat-change">sobre ventas</div>
                    </div>
                </div>

                <div class="grid-2">
                    <div class="card">
                        <div class="card-header"><h3 class="card-title">📅 Por Fecha</h3></div>
                        <div class="card-body" style="padding:0;">
                            <table class="data-table">
                                <thead><tr><th>Fecha</th><th>Pedidos</th><th>Ventas</th><th>Propina</th><th>%</th></tr></thead>
                                <tbody>
                                    ${Object.entries(porFecha).sort((a,b) => a[0].localeCompare(b[0])).map(([fecha, datos]) => `
                                        <tr>
                                            <td><strong>${fecha}</strong></td>
                                            <td>${datos.count}</td>
                                            <td>$${datos.ventas.toLocaleString()}</td>
                                            <td style="color:var(--accent);font-weight:600;">$${datos.propina.toLocaleString()}</td>
                                            <td>${datos.ventas > 0 ? Math.round(datos.propina / datos.ventas * 1000) / 10 : 0}%</td>
                                        </tr>
                                    `).join('')}
                                    ${Object.keys(porFecha).length === 0 ? '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:20px;">Sin datos en el período</td></tr>' : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="card">
                        <div class="card-header"><h3 class="card-title">🏪 Por Sucursal</h3></div>
                        <div class="card-body" style="padding:0;">
                            <table class="data-table">
                                <thead><tr><th>Sucursal</th><th>Pedidos</th><th>Ventas</th><th>Propina</th><th>%</th></tr></thead>
                                <tbody>
                                    ${Object.entries(porSucursal).filter(([_,d]) => d.count > 0).map(([suc, datos]) => `
                                        <tr>
                                            <td><strong>${suc === 'plazaviva' ? 'PLAZA VIVA' : 'Puebla'}</strong></td>
                                            <td>${datos.count}</td>
                                            <td>$${datos.ventas.toLocaleString()}</td>
                                            <td style="color:var(--accent);font-weight:600;">$${datos.propina.toLocaleString()}</td>
                                            <td>${datos.ventas > 0 ? Math.round(datos.propina / datos.ventas * 1000) / 10 : 0}%</td>
                                        </tr>
                                    `).join('')}
                                    ${Object.values(porSucursal).every(d => d.count === 0) ? '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:20px;">Sin datos en el período</td></tr>' : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="card" style="margin-top:20px;">
                    <div class="card-header"><h3 class="card-title">🧾 Detalle de Pedidos con Propina</h3></div>
                    <div class="card-body" style="padding:0;">
                        <table class="data-table">
                            <thead><tr><th>ID</th><th>Fecha</th><th>Mesa</th><th>Sucursal</th><th>Total</th><th>Propina</th><th>Estado</th></tr></thead>
                            <tbody>
                                ${pedidosFiltrados.sort((a,b) => (a.fecha+' '+a.hora).localeCompare(b.fecha+' '+b.hora)).map(p => `
                                    <tr>
                                        <td>#${p.id}</td>
                                        <td>${p.fecha} ${p.hora}</td>
                                        <td>${p.mesa}</td>
                                        <td><span class="tag tag-sucursal-${p.sucursal}">${p.sucursal === 'plazaviva' ? 'Centro' : 'Norte'}</span></td>
                                        <td>$${p.total}</td>
                                        <td style="color:var(--accent);font-weight:600;">$${p.propina || 0}</td>
                                        <td><span class="tag tag-${p.estado === 'pagado' ? 'success' : p.estado === 'servido' ? 'info' : 'warning'}">${p.estado}</span></td>
                                    </tr>
                                `).join('')}
                                ${pedidosFiltrados.length === 0 ? '<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:20px;">Sin pedidos en el período seleccionado</td></tr>' : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:16px;">
                <button class="btn btn-secondary" onclick="crm.closeModal()">Cerrar</button>
            </div>
        `);
    }
// ==================== SUCURSALES CRUD ====================
    renderSucursales() {
        const sucursales = DataStore.getSucursales();
        const canManage = this.currentUser && this.roles[this.currentUser.rol].canManageUsers;

        return `
        <div class="view-section">
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">🏪 Sucursales (${sucursales.length})</h3>
                    ${canManage ? `<button class="btn btn-primary" onclick="crm.nuevaSucursal()"><i class="fas fa-plus"></i> Nueva Sucursal</button>` : ''}
                </div>
                <div class="card-body" style="padding:0;">
                    <table class="data-table">
                        <thead><tr><th>Nombre</th><th>Dirección</th><th>Teléfono</th><th>Email</th><th>Capacidad</th><th>Mesas</th><th>Horario</th><th>Gerente</th><th>Estado</th><th>Acciones</th></tr></thead>
                        <tbody>
                            ${sucursales.map(s => `
                                <tr>
                                    <td><strong>${CRMUtils.escapeHTML(s.nombre || '')}</strong></td>
                                    <td style="max-width:200px;white-space:normal;">${CRMUtils.escapeHTML(s.direccion || '')}</td>
                                    <td>${s.telefono}</td>
                                    <td>${s.email}</td>
                                    <td>${s.capacidad}</td>
                                    <td>${s.mesas}</td>
                                    <td>${s.horario}</td>
                                    <td>${s.gerente}</td>
                                    <td><span class="tag tag-${s.estado === 'abierto' ? 'success' : 'danger'}">${s.estado === 'abierto' ? 'Abierto' : 'Cerrado'}</span></td>
                                    <td>
                                        <button class="btn btn-sm btn-secondary" onclick="crm.verSucursalDetalle('${s.id}')" title="Ver"><i class="fas fa-eye"></i></button>
                                        ${canManage ? `<button class="btn btn-sm btn-secondary" onclick="crm.editarSucursal('${s.id}')" title="Editar"><i class="fas fa-edit"></i></button>` : ''}
                                        ${canManage && sucursales.length > 1 ? `<button class="btn btn-sm btn-secondary" style="color:var(--danger);" onclick="crm.eliminarSucursal('${s.id}')" title="Eliminar"><i class="fas fa-trash"></i></button>` : ''}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="grid-2" style="margin-top:24px;">
                ${sucursales.map(s => `
                    <div class="sucursal-card ${s.id}" onclick="crm.navigateTo('sucursal-${s.id}')" style="cursor:pointer;">
                        <div class="sucursal-icon">🏪</div>
                        <h2 class="sucursal-name">${s.nombre}</h2>
                        <p class="sucursal-address">${s.direccion}</p>
                        <div class="sucursal-stats">
                            <div class="sucursal-stat"><div class="sucursal-stat-value">${s.capacidad}</div><div class="sucursal-stat-label">Capacidad</div></div>
                            <div class="sucursal-stat"><div class="sucursal-stat-value">${s.mesas}</div><div class="sucursal-stat-label">Mesas</div></div>
                            <div class="sucursal-stat"><div class="sucursal-stat-value">${s.estado === 'abierto' ? 'Abierto' : 'Cerrado'}</div><div class="sucursal-stat-label">Estado</div></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>`;
    }

    nuevaSucursal() {
        if (!this.currentUser || !this.roles[this.currentUser.rol].canManageUsers) {
            this.showToast('No tienes permiso para crear sucursales', 'error');
            return;
        }

        this.openModal('Nueva Sucursal', `
            <form onsubmit="crm.guardarNuevaSucursal(event)">
                <div class="form-group"><label class="form-label">ID de la sucursal *</label><input type="text" class="form-input" id="nsId" required placeholder="Ej: plazaviva, puebla, cholula"></div>
                <div class="form-group"><label class="form-label">Nombre *</label><input type="text" class="form-input" id="nsNombre" required placeholder="Ej: Sucursal CHOLULA"></div>
                <div class="form-group"><label class="form-label">Dirección completa *</label><textarea class="form-textarea" id="nsDireccion" required placeholder="Calle, número, colonia, ciudad, estado, país..."></textarea></div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Teléfono *</label><input type="text" class="form-input" id="nsTelefono" required placeholder="221 123 4567"></div>
                    <div class="form-group"><label class="form-label">Email</label><input type="email" class="form-input" id="nsEmail" placeholder="reservaciones@mesondelosreyes.com.mx"></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Capacidad (personas)</label><input type="number" class="form-input" id="nsCapacidad" min="1" value="60"></div>
                    <div class="form-group"><label class="form-label">Número de mesas</label><input type="number" class="form-input" id="nsMesas" min="1" value="18"></div>
                </div>
                <div class="form-group"><label class="form-label">Horario</label><input type="text" class="form-input" id="nsHorario" value="13:00 - 16:00 | 20:00 - 23:30" placeholder="13:00 - 16:00 | 20:00 - 23:30"></div>
                <div class="form-group"><label class="form-label">Gerente</label><input type="text" class="form-input" id="nsGerente" placeholder="Nombre del gerente"></div>
                <div class="form-group">
                    <label class="form-label">Estado</label>
                    <select class="form-select" id="nsEstado">
                        <option value="abierto" selected>Abierto</option>
                        <option value="cerrado">Cerrado</option>
                    </select>
                </div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Crear Sucursal</button>
                </div>
            </form>
        `);
    }

    guardarNuevaSucursal(e) {
        e.preventDefault();
        e.stopPropagation();
        const id = document.getElementById('nsId').value.trim().toLowerCase().replace(/\s+/g, '');

        if (!id) {
            this.showToast('El ID de la sucursal es obligatorio', 'warning');
            return;
        }

        const existing = DataStore.getSucursal(id);
        if (existing) {
            this.showToast('Ya existe una sucursal con ese ID', 'error');
            return;
        }

        const nuevaSucursal = {
            id: id,
            nombre: document.getElementById('nsNombre').value.trim(),
            direccion: document.getElementById('nsDireccion').value.trim(),
            telefono: document.getElementById('nsTelefono').value.trim(),
            email: document.getElementById('nsEmail').value.trim(),
            capacidad: parseInt(document.getElementById('nsCapacidad').value) || 60,
            mesas: parseInt(document.getElementById('nsMesas').value) || 18,
            horario: document.getElementById('nsHorario').value.trim(),
            gerente: document.getElementById('nsGerente').value.trim(),
            estado: document.getElementById('nsEstado').value
        };

        DataStore.addSucursal(nuevaSucursal);
        this.registerSucursalRoute(nuevaSucursal);

        const adminViews = this.roles.admin.views;
        if (!adminViews.includes('sucursal-' + id)) {
            adminViews.push('sucursal-' + id);
        }

        this.closeModal();
        this.showToast('Sucursal creada correctamente', 'success');
        this.renderSidebarNav();
        this.bindEvents();
        this.navigateTo('sucursales');
    }

    verSucursalDetalle(id) {
        const s = DataStore.getSucursal(id);
        if (!s) return;

        const canManage = this.currentUser && this.roles[this.currentUser.rol].canManageUsers;

        this.openModal(s.nombre, `
            <div class="form-group"><label class="form-label">Dirección</label><textarea class="form-textarea" readonly>${s.direccion}</textarea></div>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Teléfono</label><input type="text" class="form-input" value="${s.telefono}" readonly></div>
                <div class="form-group"><label class="form-label">Email</label><input type="text" class="form-input" value="${s.email}" readonly></div>
            </div>
            <div class="grid-2">
                <div class="form-group"><label class="form-label">Capacidad</label><input type="text" class="form-input" value="${s.capacidad} personas" readonly></div>
                <div class="form-group"><label class="form-label">Mesas</label><input type="text" class="form-input" value="${s.mesas} mesas" readonly></div>
            </div>
            <div class="form-group"><label class="form-label">Horario</label><input type="text" class="form-input" value="${s.horario}" readonly></div>
            <div class="form-group"><label class="form-label">Gerente</label><input type="text" class="form-input" value="${s.gerente}" readonly></div>
            <div class="form-group"><label class="form-label">Estado</label><input type="text" class="form-input" value="${s.estado === 'abierto' ? 'Abierto' : 'Cerrado'}" readonly></div>
            ${canManage ? `<div style="display:flex;gap:12px;justify-content:flex-end;margin-top:16px;"><button class="btn btn-primary" onclick="crm.closeModal();crm.editarSucursal('${s.id}')"><i class="fas fa-edit"></i> Editar Sucursal</button></div>` : ''}
        `);
    }

    editarSucursal(id) {
        if (!this.currentUser || !this.roles[this.currentUser.rol].canManageUsers) {
            this.showToast('No tienes permiso para editar sucursales', 'error');
            return;
        }

        const s = DataStore.getSucursal(id);
        if (!s) return;

        this.openModal(`Editar Sucursal: ${s.nombre}`, `
            <form onsubmit="crm.guardarEditarSucursal(event, '${s.id}')">
                <div class="form-group"><label class="form-label">ID</label><input type="text" class="form-input" value="${s.id}" readonly></div>
                <div class="form-group"><label class="form-label">Nombre *</label><input type="text" class="form-input" id="esNombre" value="${s.nombre}" required></div>
                <div class="form-group"><label class="form-label">Dirección completa *</label><textarea class="form-textarea" id="esDireccion" required>${s.direccion}</textarea></div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Teléfono *</label><input type="text" class="form-input" id="esTelefono" value="${s.telefono}" required></div>
                    <div class="form-group"><label class="form-label">Email</label><input type="email" class="form-input" id="esEmail" value="${s.email}"></div>
                </div>
                <div class="grid-2">
                    <div class="form-group"><label class="form-label">Capacidad</label><input type="number" class="form-input" id="esCapacidad" min="1" value="${s.capacidad}"></div>
                    <div class="form-group"><label class="form-label">Mesas</label><input type="number" class="form-input" id="esMesas" min="1" value="${s.mesas}"></div>
                </div>
                <div class="form-group"><label class="form-label">Horario</label><input type="text" class="form-input" id="esHorario" value="${s.horario}"></div>
                <div class="form-group"><label class="form-label">Gerente</label><input type="text" class="form-input" id="esGerente" value="${s.gerente}"></div>
                <div class="form-group">
                    <label class="form-label">Estado</label>
                    <select class="form-select" id="esEstado">
                        <option value="abierto" ${s.estado === 'abierto' ? 'selected' : ''}>Abierto</option>
                        <option value="cerrado" ${s.estado === 'cerrado' ? 'selected' : ''}>Cerrado</option>
                    </select>
                </div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Cambios</button>
                </div>
            </form>
        `);
    }

    guardarEditarSucursal(e, id) {
        e.preventDefault();
        e.stopPropagation();
        DataStore.updateSucursal(id, {
            nombre: document.getElementById('esNombre').value.trim(),
            direccion: document.getElementById('esDireccion').value.trim(),
            telefono: document.getElementById('esTelefono').value.trim(),
            email: document.getElementById('esEmail').value.trim(),
            capacidad: parseInt(document.getElementById('esCapacidad').value) || 60,
            mesas: parseInt(document.getElementById('esMesas').value) || 18,
            horario: document.getElementById('esHorario').value.trim(),
            gerente: document.getElementById('esGerente').value.trim(),
            estado: document.getElementById('esEstado').value
        });
        this.closeModal();
        this.showToast('Sucursal actualizada correctamente', 'success');
        this.renderSidebarNav();
        this.bindEvents();
        this.navigateTo('sucursales');
    }

    eliminarSucursal(id) {
        if (!this.currentUser || !this.roles[this.currentUser.rol].canManageUsers) {
            this.showToast('No tienes permiso para eliminar sucursales', 'error');
            return;
        }

        const sucursales = DataStore.getSucursales();
        if (sucursales.length <= 1) {
            this.showToast('No puedes eliminar la última sucursal', 'error');
            return;
        }

        const s = DataStore.getSucursal(id);
        if (!s) return;
        if (!confirm(`¿Estás seguro de que quieres eliminar la sucursal "${s.nombre}"? Esta acción no se puede deshacer.`)) return;

        if (DataStore.deleteSucursal(id)) {
            const adminViews = this.roles.admin.views;
            const idx = adminViews.indexOf('sucursal-' + id);
            if (idx > -1) adminViews.splice(idx, 1);

            this.showToast('Sucursal eliminada correctamente', 'success');
            this.renderSidebarNav();
            this.bindEvents();
            this.navigateTo('sucursales');
        } else {
            this.showToast('No se pudo eliminar la sucursal', 'error');
        }
    }

// ==================== SUCURSAL ====================
    renderSucursal(sucursalId) {
        const s = DataStore.getSucursal(sucursalId);
        if (!s) return '<div class="view-section"><p>Sucursal no encontrada</p></div>';

        return `
        <div class="view-section">
            <div class="sucursal-card ${sucursalId}">
                <div class="sucursal-icon">🏪</div>
                <h2 class="sucursal-name">${s.nombre}</h2>
                <p class="sucursal-address">${s.direccion}</p>
                <div class="sucursal-stats">
                    <div class="sucursal-stat"><div class="sucursal-stat-value">${s.capacidad}</div><div class="sucursal-stat-label">Capacidad</div></div>
                    <div class="sucursal-stat"><div class="sucursal-stat-value">${s.mesas}</div><div class="sucursal-stat-label">Mesas</div></div>
                    <div class="sucursal-stat"><div class="sucursal-stat-value">${s.estado === 'abierto' ? 'Abierto' : 'Cerrado'}</div><div class="sucursal-stat-label">Estado</div></div>
                </div>
            </div>
            <div class="grid-2" style="margin-top:24px;">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">📞 Contacto</h3></div>
                    <div class="card-body">
                        <div class="form-group"><label class="form-label">Teléfono</label><input type="text" class="form-input" value="${s.telefono}" readonly></div>
                        <div class="form-group"><label class="form-label">Email</label><input type="text" class="form-input" value="${s.email}" readonly></div>
                        <div class="form-group"><label class="form-label">Horario</label><input type="text" class="form-input" value="${s.horario}" readonly></div>
                        <div class="form-group"><label class="form-label">Gerente</label><input type="text" class="form-input" value="${s.gerente}" readonly></div>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">📅 Reservas Hoy</h3></div>
                    <div class="card-body">
                        ${DataStore.getReservas({ sucursal: sucursalId, fecha: this.getToday() }).map(r => `
                            <div class="list-item">
                                <div class="list-content"><p class="list-title">${r.clienteNombre} — ${r.hora}</p><p class="list-subtitle">${r.personas} personas • ${r.mesa}</p></div>
                                <span class="tag tag-${r.estado === 'confirmada' ? 'success' : 'warning'}">${r.estado}</span>
                            </div>
                        `).join('') || '<p style="color:var(--text-secondary);text-align:center;">Sin reservas hoy</p>'}
                    </div>
                </div>
            </div>
        </div>`;
    }

    // ==================== REPORTES ====================
    renderReportes() {
        const finanzas = DataStore.getFinanzas();
        return `
        <div class="view-section">
            <div class="grid-2">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">📈 Ventas por Categoría</h3></div>
                    <div class="card-body">
                        ${Object.entries(finanzas.ventasPorCategoria).map(([cat, val]) => `
                            <div style="margin-bottom:16px;">
                                <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>${cat}</span><span style="font-weight:600;">$${val}</span></div>
                                <div class="progress-bar"><div class="progress-fill" style="width:${(val / 12300 * 100)}%;background:var(--primary);"></div></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">🏪 Ventas por Sucursal</h3></div>
                    <div class="card-body">
                        ${Object.entries(finanzas.ventasPorSucursal).map(([suc, val]) => `
                            <div style="margin-bottom:16px;">
                                <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>${suc === 'plazaviva' ? 'Sucursal PLAZA VIVA' : 'Sucursal Puebla'}</span><span style="font-weight:600;">$${val}</span></div>
                                <div class="progress-bar"><div class="progress-fill" style="width:${(val / 9000 * 100)}%;background:${suc === 'plazaviva' ? 'var(--primary)' : 'var(--secondary)'};"></div></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>`;
    }

    // ==================== FINANZAS ====================
    renderFinanzas() {
        const finanzas = DataStore.getFinanzas();
        return `
        <div class="view-section">
            <div class="stats-grid">
                <div class="stat-card primary">
                    <div class="stat-label">Ingresos Hoy</div>
                    <div class="stat-value">$${finanzas.ingresosHoy.toLocaleString()}</div>
                    <div class="stat-change up"><i class="fas fa-arrow-up"></i> vs $${finanzas.ingresosAyer.toLocaleString()} ayer</div>
                </div>
                <div class="stat-card secondary">
                    <div class="stat-label">Gastos Hoy</div>
                    <div class="stat-value">$${finanzas.gastosHoy.toLocaleString()}</div>
                    <div class="stat-change down"><i class="fas fa-arrow-up"></i> vs $${finanzas.gastosAyer.toLocaleString()} ayer</div>
                </div>
                <div class="stat-card accent">
                    <div class="stat-label">Beneficio Hoy</div>
                    <div class="stat-value">$${(finanzas.ingresosHoy - finanzas.gastosHoy).toLocaleString()}</div>
                    <div class="stat-change up"><i class="fas fa-arrow-up"></i> +${Math.round((finanzas.ingresosHoy - finanzas.gastosHoy) / finanzas.ingresosHoy * 100)}%</div>
                </div>
                <div class="stat-card purple">
                    <div class="stat-label">Ticket Medio</div>
                    <div class="stat-value">$${Math.round(finanzas.ingresosHoy / 45)}</div>
                    <div class="stat-change up"><i class="fas fa-arrow-up"></i> +2%</div>
                </div>
            </div>
            <div class="card" style="margin-top:24px;">
                <div class="card-header"><h3 class="card-title">💰 Resumen Financiero</h3></div>
                <div class="card-body" style="padding:0;">
                    <table class="data-table">
                        <thead><tr><th>Período</th><th>Ingresos</th><th>Gastos</th><th>Beneficio</th><th>Margen</th></tr></thead>
                        <tbody>
                            <tr>
                                <td><strong>Hoy</strong></td>
                                <td style="color:var(--success);font-weight:600;">$${finanzas.ingresosHoy.toLocaleString()}</td>
                                <td style="color:var(--danger);">$${finanzas.gastosHoy.toLocaleString()}</td>
                                <td style="font-weight:700;">$${(finanzas.ingresosHoy - finanzas.gastosHoy).toLocaleString()}</td>
                                <td>${Math.round((finanzas.ingresosHoy - finanzas.gastosHoy) / finanzas.ingresosHoy * 100)}%</td>
                            </tr>
                            <tr>
                                <td><strong>Esta Semana</strong></td>
                                <td style="color:var(--success);font-weight:600;">$${finanzas.ingresosSemana.toLocaleString()}</td>
                                <td style="color:var(--danger);">$${finanzas.gastosSemana.toLocaleString()}</td>
                                <td style="font-weight:700;">$${(finanzas.ingresosSemana - finanzas.gastosSemana).toLocaleString()}</td>
                                <td>${Math.round((finanzas.ingresosSemana - finanzas.gastosSemana) / finanzas.ingresosSemana * 100)}%</td>
                            </tr>
                            <tr>
                                <td><strong>Este Mes</strong></td>
                                <td style="color:var(--success);font-weight:600;">$${finanzas.ingresosMes.toLocaleString()}</td>
                                <td style="color:var(--danger);">$${finanzas.gastosMes.toLocaleString()}</td>
                                <td style="font-weight:700;">$${(finanzas.ingresosMes - finanzas.gastosMes).toLocaleString()}</td>
                                <td>${Math.round((finanzas.ingresosMes - finanzas.gastosMes) / finanzas.ingresosMes * 100)}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>`;
    }

    // ==================== PERSONAL ====================
    renderPersonal() {
        const filtroSucursal = this.currentSucursal !== 'todas' ? this.currentSucursal : null;
        const personal = DataStore.getPersonal(filtroSucursal);
        const canEdit = this.canEdit();

        return `
        <div class="view-section">
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">👔 Equipo del Mesón</h3>
                    ${canEdit ? `<button class="btn btn-primary"><i class="fas fa-plus"></i> Nuevo Empleado</button>` : ''}
                </div>
                <div class="card-body" style="padding:0;">
                    <table class="data-table">
                        <thead><tr><th>ID</th><th>Nombre</th><th>Puesto</th><th>Sucursal</th><th>Teléfono</th><th>Email</th><th>Estado</th></tr></thead>
                        <tbody>
                            ${personal.map(p => `
                                <tr>
                                    <td>#${p.id}</td>
                                    <td><strong>${p.nombre}</strong></td>
                                    <td>${p.puesto}</td>
                                    <td><span class="tag tag-sucursal-${p.sucursal}">${p.sucursal === 'plazaviva' ? 'Centro' : 'Norte'}</span></td>
                                    <td>${p.telefono}</td>
                                    <td>${p.email}</td>
                                    <td><span class="tag tag-${p.estado === 'activo' ? 'success' : 'warning'}">${p.estado}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>`;
    }

    // ==================== CONFIG ====================
    renderConfig() {
        const canManageUsers = this.currentUser && this.roles[this.currentUser.rol].canManageUsers;

        return `
        <div class="view-section">
            <div class="grid-2">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">⚙️ Configuración General</h3></div>
                    <div class="card-body">
                        <div class="form-group"><label class="form-label">Nombre del Restaurante</label><input type="text" class="form-input" value="Mesón de los Reyes" readonly></div>
                        <div class="form-group"><label class="form-label">Moneda</label><select class="form-select"><option value="mxn" selected>Peso mexicano (MXN)</option><option value="usd">Dólar ($)</option></select></div>
                        <div class="form-group"><label class="form-label">Zona Horaria</label><select class="form-select"><option value="madrid" selected>Madrid (CET/CEST)</option></select></div>
                        <div class="form-group"><label class="form-label">Idioma</label><select class="form-select"><option value="es" selected>Español</option><option value="en">English</option></select></div>
                        <button class="btn btn-primary" style="width:100%;" onclick="crm.showToast('Configuración guardada', 'success')">Guardar Cambios</button>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header"><h3 class="card-title">🔔 Notificaciones</h3></div>
                    <div class="card-body">
                        <div class="list-item" style="cursor:pointer;" onclick="this.querySelector('input').click()"><div class="list-content"><p class="list-title">Alertas de Inventario</p><p class="list-subtitle">Notificar cuando el stock esté bajo</p></div><input type="checkbox" checked style="width:20px;height:20px;accent-color:var(--primary);"></div>
                        <div class="list-item" style="cursor:pointer;" onclick="this.querySelector('input').click()"><div class="list-content"><p class="list-title">Nuevas Reservas</p><p class="list-subtitle">Notificar al recibir nuevas reservas</p></div><input type="checkbox" checked style="width:20px;height:20px;accent-color:var(--primary);"></div>
                        <div class="list-item" style="cursor:pointer;" onclick="this.querySelector('input').click()"><div class="list-content"><p class="list-title">Cumpleaños de Clientes</p><p class="list-subtitle">Recordatorio de cumpleaños VIP</p></div><input type="checkbox" checked style="width:20px;height:20px;accent-color:var(--primary);"></div>
                        <div class="list-item" style="cursor:pointer;" onclick="this.querySelector('input').click()"><div class="list-content"><p class="list-title">Reportes Diarios</p><p class="list-subtitle">Enviar resumen diario por email</p></div><input type="checkbox" style="width:20px;height:20px;accent-color:var(--primary);"></div>
                    </div>
                </div>
            </div>
            ${canManageUsers ? `
            <div class="card" style="margin-top:24px;">
                <div class="card-header"><h3 class="card-title">👥 Gestión de Usuarios</h3></div>
                <div class="card-body" style="padding:0;">
                    <table class="data-table">
                        <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Sucursal</th><th>Acciones</th></tr></thead>
                        <tbody>
                            ${this.users.map(u => `
                                <tr>
                                    <td><strong>${CRMUtils.escapeHTML(u.username)}</strong></td>
                                    <td>${CRMUtils.escapeHTML(u.nombre)}</td>
                                    <td><span class="tag tag-${u.rol === 'admin' ? 'danger' : u.rol === 'gerente' ? 'info' : 'success'}">${this.roles[u.rol].name}</span></td>
                                    <td>${u.sucursal === 'todas' ? 'Todas' : u.sucursal === 'plazaviva' ? 'Centro' : 'Norte'}</td>
                                    <td><button class="btn btn-sm btn-secondary"><i class="fas fa-edit"></i></button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            ` : ''}
            <div class="card" style="margin-top:24px;">
                <div class="card-header"><h3 class="card-title">💾 Datos del Sistema</h3></div>
                <div class="card-body">
                    <div class="grid-2">
                        <div>
                            <p style="color:var(--text-secondary);font-size:13px;margin:0 0 8px;">COPIAS DE SEGURIDAD</p>
                            <div class="backup-actions">
                                <button class="btn btn-secondary" onclick="crm.exportarDatos()"><i class="fas fa-download"></i> Exportar JSON</button>
                                <button class="btn btn-secondary" onclick="document.getElementById('backupFile').click()"><i class="fas fa-upload"></i> Importar JSON</button>
                                <input id="backupFile" type="file" accept="application/json,.json" hidden onchange="crm.importarDatos(event)">
                                <button class="btn btn-danger" onclick="crm.restablecerDatos()"><i class="fas fa-rotate-left"></i> Restablecer demo</button>
                            </div>
                            <p class="backup-note">La importación reemplaza los datos actuales. Exporta antes una copia si deseas conservarlos.</p>
                        </div>
                        <div>
                            <p style="color:var(--text-secondary);font-size:13px;margin:0 0 8px;">INFORMACIÓN</p>
                            <p style="margin:0;font-size:14px;color:var(--text-secondary);">Versión: ${window.MESON_CRM_VERSION || '2.0'}<br>Clientes: ${DataStore.getClientes().length}<br>Reservas: ${DataStore.getReservas().length}<br>Platos en carta: ${DataStore.getMenu().length}<br>Último guardado: ${CRMUtils.dateTimeLabel(StorageManager.getMeta().updatedAt)}</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="card" style="margin-top:24px;">
                <div class="card-header"><h3 class="card-title">🩺 Diagnóstico del sistema</h3></div>
                <div class="card-body">
                    ${(() => {
                        const d = window.CRMDiagnostics?.run?.() || { ok:false, issues:['Servicio de diagnóstico no disponible'], data:{} };
                        return `<p style="margin-top:0"><span class="tag tag-${d.ok ? 'success' : 'danger'}">${d.ok ? 'Correcto' : 'Revisar'}</span></p>
                        <p style="color:var(--text-secondary)">${d.ok ? 'Núcleo, módulos y almacenamiento disponibles.' : d.issues.map(CRMUtils.escapeHTML).join('<br>')}</p>
                        <p style="margin-bottom:0;color:var(--text-secondary);font-size:13px">Clientes: ${d.data.clientes || 0} · Reservas: ${d.data.reservas || 0} · Pedidos: ${d.data.pedidos || 0} · Inventario: ${d.data.inventario || 0}</p>`;
                    })()}
                </div>
            </div>
        </div>`;
    }

    // ==================== UTILIDADES ====================
    openModal(title, content) {
        return window.CRMUI.modal.open(title, content);
    }

    closeModal() {
        return window.CRMUI.modal.close();
    }

    showToast(message, type = 'success') {
        return window.CRMUI.toast(message, type);
    }

    handleSearch(query) {
        if (!query || query.length < 2) return;
        query = query.toLowerCase();

        const clientes = DataStore.getClientes().filter(c => 
            c.nombre.toLowerCase().includes(query) || 
            c.telefono.includes(query) ||
            c.email.toLowerCase().includes(query)
        );

        const reservas = DataStore.getReservas().filter(r => 
            r.clienteNombre.toLowerCase().includes(query)
        );

        if (clientes.length === 0 && reservas.length === 0) {
            this.showToast('No se encontraron resultados', 'warning');
            return;
        }

        this.openModal(`Resultados de búsqueda: "${query}"`, `
            ${clientes.length > 0 ? `
                <h4 style="margin:0 0 12px;font-size:14px;color:var(--text-secondary);">Clientes (${clientes.length})</h4>
                ${clientes.map(c => `
                    <div class="list-item" style="cursor:pointer;" onclick="crm.closeModal();crm.verCliente(${c.id})">
                        <div class="list-avatar" style="background:linear-gradient(135deg,var(--primary),#ff6b6b)">${c.nombre.split(' ').map(n => n[0]).join('').substring(0,2)}</div>
                        <div class="list-content"><p class="list-title">${c.nombre}</p><p class="list-subtitle">${c.telefono} • ${c.tipo}</p></div>
                    </div>
                `).join('')}
            ` : ''}
            ${reservas.length > 0 ? `
                <h4 style="margin:16px 0 12px;font-size:14px;color:var(--text-secondary);">Reservas (${reservas.length})</h4>
                ${reservas.map(r => `
                    <div class="list-item ${r.sucursal}" style="cursor:pointer;" onclick="crm.closeModal();crm.verReserva(${r.id})">
                        <div class="list-content"><p class="list-title">${r.clienteNombre} — ${r.fecha} ${r.hora}</p><p class="list-subtitle">${r.personas} personas • ${r.mesa}</p></div>
                        <span class="tag tag-sucursal-${r.sucursal}">${r.sucursal === 'plazaviva' ? 'Centro' : 'Norte'}</span>
                    </div>
                `).join('')}
            ` : ''}
        `);
    }

    async importarDatos(event) {
        const input = event.target;
        const file = input.files && input.files[0];
        if (!file) return;
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            StorageManager.replace(data, CRM_DATA);
            this.showToast('Copia restaurada correctamente', 'success');
            this.navigateTo(this.currentView === 'config' ? 'dashboard' : this.currentView);
        } catch (error) {
            console.error(error);
            this.showToast(error.message || 'No se pudo importar la copia', 'error');
        } finally {
            input.value = '';
        }
    }

    restablecerDatos() {
        if (!confirm('Se reemplazarán los datos actuales por los datos de demostración. ¿Continuar?')) return;
        if (StorageManager.reset(CRM_DATA)) {
            this.showToast('Datos de demostración restaurados', 'success');
            this.navigateTo('dashboard');
        } else {
            this.showToast('No se pudieron restablecer los datos', 'error');
        }
    }

    exportarDatos() {
        StorageManager.save(StorageManager.key, CRM_DATA);
        const dataStr = JSON.stringify(StorageManager.export(), null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meson-reyes-backup-${this.getToday()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Datos exportados correctamente', 'success');
    }

    nuevoPlato() {
        if (!this.canEdit()) { this.showToast('No tienes permiso', 'error'); return; }
        this.openModal('Nuevo plato', this.formularioPlato());
    }

    // ==================== INVENTARIO CRUD ====================
    nuevoProducto() {
        if (!this.canEdit()) { this.showToast('No tienes permiso para crear productos', 'error'); return; }
        const sucursales = DataStore.getSucursales();
        this.openModal('Nuevo Producto', `
            <form id="formNuevoProducto" onsubmit="event.preventDefault(); crm.guardarNuevoProducto();">
                <div class="form-group">
                    <label>Producto</label>
                    <input type="text" id="prodNombre" class="form-control" required>
                </div>
                <div class="form-group">
                    <label>Categoría</label>
                    <select id="prodCategoria" class="form-control">
                        <option value="Alimentos">Alimentos</option>
                        <option value="Bebidas">Bebidas</option>
                        <option value="Limpieza">Limpieza</option>
                        <option value="Otros">Otros</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Sucursal</label>
                    <select id="prodSucursal" class="form-control">
                        ${sucursales.map(s => `<option value="${s.id}">${s.nombre}</option>`).join('')}
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Stock</label>
                        <input type="number" id="prodStock" class="form-control" step="0.1" required>
                    </div>
                    <div class="form-group">
                        <label>Unidad</label>
                        <select id="prodUnidad" class="form-control">
                            <option value="kg">kg</option>
                            <option value="unidades">unidades</option>
                            <option value="botellas">botellas</option>
                            <option value="litros">litros</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Stock Mínimo</label>
                    <input type="number" id="prodStockMinimo" class="form-control" step="0.1" required>
                </div>
                <div class="form-group">
                    <label>Proveedor</label>
                    <input type="text" id="prodProveedor" class="form-control" required>
                </div>
                <div class="form-group">
                    <label>Precio de compra (MXN)</label>
                    <input type="number" id="prodPrecioCompra" class="form-control" required>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar Producto</button>
                </div>
            </form>
        `);
    }

    guardarNuevoProducto() {
        const nombre = document.getElementById('prodNombre').value;
        const categoria = document.getElementById('prodCategoria').value;
        const sucursal = document.getElementById('prodSucursal').value;
        const stock = parseFloat(document.getElementById('prodStock').value);
        const unidad = document.getElementById('prodUnidad').value;
        const stockMinimo = parseFloat(document.getElementById('prodStockMinimo').value);
        const proveedor = document.getElementById('prodProveedor').value;
        const precioCompra = parseFloat(document.getElementById('prodPrecioCompra').value);

        let estado = 'ok';
        if (stock <= 0) estado = 'critico';
        else if (stock < stockMinimo) estado = 'bajo';

        const nuevoProducto = {
            id: Math.max(...DataStore.getInventario().map(i => i.id), 0) + 1,
            producto: nombre,
            categoria: categoria,
            sucursal: sucursal,
            stock: stock,
            stockMinimo: stockMinimo,
            unidad: unidad,
            proveedor: proveedor,
            ultimaCompra: new Date().toISOString().split('T')[0],
            precioCompra: precioCompra,
            estado: estado
        };

        CRM_DATA.inventario.push(nuevoProducto);
        StorageManager.save(StorageManager.key, CRM_DATA);
        CRMEventBus?.emit('inventory:created', { product: nuevoProducto });
        this.closeModal();
        this.showToast('Producto agregado correctamente', 'success');
        this.navigateTo('inventario');
    }

    verProducto(id) {
        const producto = DataStore.getInventario().find(i => i.id === id);
        if (!producto) return;

        this.openModal('Detalle del Producto', `
            <div style="padding: 20px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                    <div><strong>Producto:</strong> ${producto.producto}</div>
                    <div><strong>Categoría:</strong> ${producto.categoria}</div>
                    <div><strong>Sucursal:</strong> ${producto.sucursal === 'plazaviva' ? 'Plaza VIVA' : 'Huexotitla'}</div>
                    <div><strong>Stock:</strong> ${producto.stock} ${producto.unidad}</div>
                    <div><strong>Stock Mínimo:</strong> ${producto.stockMinimo} ${producto.unidad}</div>
                    <div><strong>Estado:</strong> <span class="tag tag-${producto.estado === 'ok' ? 'success' : producto.estado === 'bajo' ? 'warning' : 'danger'}">${producto.estado.toUpperCase()}</span></div>
                    <div><strong>Proveedor:</strong> ${producto.proveedor}</div>
                    <div><strong>Precio Compra:</strong> ${CRMUtils.currency(producto.precioCompra)}</div>
                    <div><strong>Última Compra:</strong> ${producto.ultimaCompra}</div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cerrar</button>
                    <button type="button" class="btn btn-primary" onclick="crm.closeModal(); crm.editarProducto(${producto.id})">Editar</button>
                </div>
            </div>
        `);
    }

    editarProducto(id) {
        if (!this.canEdit()) { this.showToast('No tienes permiso para editar productos', 'error'); return; }
        const producto = DataStore.getInventario().find(i => i.id === id);
        if (!producto) return;

        const sucursales = DataStore.getSucursales();
        this.openModal('Editar Producto', `
            <form id="formEditarProducto" onsubmit="event.preventDefault(); crm.guardarEditarProducto(${id});">
                <div class="form-group">
                    <label>Producto</label>
                    <input type="text" id="prodNombre" class="form-control" value="${producto.producto}" required>
                </div>
                <div class="form-group">
                    <label>Categoría</label>
                    <select id="prodCategoria" class="form-control">
                        <option value="Alimentos" ${producto.categoria === 'Alimentos' ? 'selected' : ''}>Alimentos</option>
                        <option value="Bebidas" ${producto.categoria === 'Bebidas' ? 'selected' : ''}>Bebidas</option>
                        <option value="Limpieza" ${producto.categoria === 'Limpieza' ? 'selected' : ''}>Limpieza</option>
                        <option value="Otros" ${producto.categoria === 'Otros' ? 'selected' : ''}>Otros</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Sucursal</label>
                    <select id="prodSucursal" class="form-control">
                        ${sucursales.map(s => `<option value="${s.id}" ${producto.sucursal === s.id ? 'selected' : ''}>${s.nombre}</option>`).join('')}
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Stock</label>
                        <input type="number" id="prodStock" class="form-control" step="0.1" value="${producto.stock}" required>
                    </div>
                    <div class="form-group">
                        <label>Unidad</label>
                        <select id="prodUnidad" class="form-control">
                            <option value="kg" ${producto.unidad === 'kg' ? 'selected' : ''}>kg</option>
                            <option value="unidades" ${producto.unidad === 'unidades' ? 'selected' : ''}>unidades</option>
                            <option value="botellas" ${producto.unidad === 'botellas' ? 'selected' : ''}>botellas</option>
                            <option value="litros" ${producto.unidad === 'litros' ? 'selected' : ''}>litros</option>
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>Stock Mínimo</label>
                    <input type="number" id="prodStockMinimo" class="form-control" step="0.1" value="${producto.stockMinimo}" required>
                </div>
                <div class="form-group">
                    <label>Proveedor</label>
                    <input type="text" id="prodProveedor" class="form-control" value="${producto.proveedor}" required>
                </div>
                <div class="form-group">
                    <label>Precio de compra (MXN)</label>
                    <input type="number" id="prodPrecioCompra" class="form-control" value="${producto.precioCompra}" required>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-danger" onclick="crm.eliminarProducto(${id})">Eliminar</button>
                    <button type="button" class="btn btn-secondary" onclick="crm.closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Guardar Cambios</button>
                </div>
            </form>
        `);
    }

    guardarEditarProducto(id) {
        const nombre = document.getElementById('prodNombre').value;
        const categoria = document.getElementById('prodCategoria').value;
        const sucursal = document.getElementById('prodSucursal').value;
        const stock = parseFloat(document.getElementById('prodStock').value);
        const unidad = document.getElementById('prodUnidad').value;
        const stockMinimo = parseFloat(document.getElementById('prodStockMinimo').value);
        const proveedor = document.getElementById('prodProveedor').value;
        const precioCompra = parseFloat(document.getElementById('prodPrecioCompra').value);

        let estado = 'ok';
        if (stock <= 0) estado = 'critico';
        else if (stock < stockMinimo) estado = 'bajo';

        const index = CRM_DATA.inventario.findIndex(i => i.id === id);
        if (index !== -1) {
            CRM_DATA.inventario[index] = {
                ...CRM_DATA.inventario[index],
                producto: nombre,
                categoria: categoria,
                sucursal: sucursal,
                stock: stock,
                stockMinimo: stockMinimo,
                unidad: unidad,
                proveedor: proveedor,
                precioCompra: precioCompra,
                estado: estado
            };
        }

        StorageManager.save(StorageManager.key, CRM_DATA);
        CRMEventBus?.emit('inventory:updated', { id, product: CRM_DATA.inventario[index] });
        this.closeModal();
        this.showToast('Producto actualizado correctamente', 'success');
        this.navigateTo('inventario');
    }

    eliminarProducto(id) {
        if (!this.canDelete()) { this.showToast('No tienes permiso para eliminar productos', 'error'); return; }
        if (!confirm('¿Estás seguro de eliminar este producto?')) return;

        const index = CRM_DATA.inventario.findIndex(i => i.id === id);
        if (index !== -1) {
            const [removed] = CRM_DATA.inventario.splice(index, 1);
            StorageManager.save(StorageManager.key, CRM_DATA);
            CRMEventBus?.emit('inventory:deleted', { id, product: removed });
            this.closeModal();
            this.showToast('Producto eliminado', 'success');
            this.navigateTo('inventario');
        }
    }
}

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
    StorageManager.init();
    window.crm = new MesonCRM();
    window.crm.init();
});

