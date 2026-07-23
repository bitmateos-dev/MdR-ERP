# Mesón CRM 2.0 — Arquitectura

## Sprint 1

El proyecto inicia una migración progresiva desde una aplicación monolítica hacia un núcleo modular sin eliminar funcionalidades existentes.

### Núcleo

- `src/core/event-bus.js`: comunicación desacoplada mediante eventos.
- `src/core/router.js`: registro y navegación central de vistas.
- `src/core/permissions.js`: permisos y capacidades por rol.
- `src/core/bootstrap.js`: versión y arranque del núcleo.

### Componentes

- `src/components/ui.js`: modal y notificaciones reutilizables.

### Servicios

- `src/services/data.service.js`: acceso común a colecciones y persistencia.

### Estrategia de migración

Los módulos anteriores siguen activos para evitar regresiones. En los siguientes sprints cada dominio será trasladado a `src/modules/<dominio>` y registrado en el router, hasta reducir `app.js` a inicialización, sesión y composición.
