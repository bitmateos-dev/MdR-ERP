# Mesón CRM 2.0 — Quality 2

## Cambios aplicados

- El router ya no lanza errores sin controlar cuando una ruta falta o falla al renderizar.
- La interfaz muestra una pantalla recuperable y permite volver al Dashboard.
- Se emiten eventos `router:error` y `router:forbidden` para auditoría futura.
- Nuevo servicio `CRMDiagnostics` que comprueba globals, módulos, localStorage y contadores básicos.
- Diagnóstico visible desde Configuración.
- Se escapan nombre y usuario en la tabla de usuarios.
- La versión mostrada en Configuración usa la versión real del núcleo.

## Deuda pendiente

- `app.js` sigue siendo monolítico y requiere extraer CRUD de clientes, reservas y pedidos.
- Persisten controladores inline `onclick`; deberían migrarse a delegación de eventos.
- Las pruebas realizadas son estáticas y de sintaxis; sigue siendo necesaria una prueba funcional en navegador.
