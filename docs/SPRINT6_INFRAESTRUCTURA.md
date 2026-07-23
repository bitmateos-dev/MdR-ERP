# Sprint 6: infraestructura

## Autenticación
`CRMAuth` centraliza login, sesión y logout. La sesión usa `sessionStorage`, por lo que se conserva al recargar la pestaña y se elimina al cerrar sesión.

## Configuración
`CRMSettings` ofrece `get`, `set`, `patch`, `reset` y `all`. El adaptador actual persiste en `localStorage`.

## Notificaciones
`CRMNotifications` ofrece `push`, `list`, `unread`, `markAllRead` y `clear`, y publica eventos mediante `CRMEventBus`.

Estas interfaces son deliberadamente independientes de la UI y pueden conectarse más adelante a una API REST.
