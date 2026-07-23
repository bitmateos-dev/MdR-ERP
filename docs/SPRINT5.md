# Mesón CRM 2.0 — Sprint 5

## Objetivo
Crear una frontera estable entre la interfaz y los datos para que `localStorage` pueda sustituirse por una API REST sin reescribir los módulos.

## Nuevas capas

- `src/core/validation.js`: reglas y esquemas de validación centralizados.
- `src/core/models.js`: creación, actualización y normalización de entidades.
- `src/services/repository.service.js`: CRUD y eventos de cambios por colección.
- `src/services/api.service.js`: contrato asíncrono de API con adaptador local.
- `src/services/data.service.js`: fachada compatible para el código existente.

## Contrato de datos

Los nuevos desarrollos deben usar `CRMDataService` o `CRMApi` en vez de modificar directamente `CRM_DATA`.

```js
CRMDataService.create('clientes', { nombre: 'Ana' });
await CRMApi.update('reservas', 12, { estado: 'confirmada' });
```

## Migración futura

Para conectar un backend bastará implementar un adaptador con los métodos:

- `list(resource)`
- `get(resource, id)`
- `create(resource, payload)`
- `update(resource, id, payload)`
- `remove(resource, id)`
- `health()`

Después se activa mediante `CRMApi.use(nuevoAdaptador)`.

## Compatibilidad

El formato actual de `CRM_DATA` y las pantallas anteriores se conservan. El cambio es incremental para reducir regresiones.
