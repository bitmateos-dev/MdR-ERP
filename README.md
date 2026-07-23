# Mesón CRM

ERP/CRM de hostelería para la gestión operativa y administrativa de restaurantes.

## Versión actual

**v4.2.0 — Comandero para tablet y móvil**

## Módulos incluidos

- Clientes y fidelización
- Reservas 2.0
- Mesas y salones
- TPV profesional
- Caja
- Inventario inteligente y escandallos
- KDS Pro para cocina
- Comandero táctil
- Dashboard ejecutivo
- Informes
- Automatizaciones
- Core 4.0, auditoría, diagnóstico y recuperación

## Ejecución local

El proyecto es una aplicación web estática.

1. Descarga o clona el repositorio.
2. Abre `index.html` en un navegador moderno.

Para evitar restricciones del navegador, se recomienda servir la carpeta con un servidor local. Por ejemplo, con Python:

```bash
python -m http.server 8080
```

Después abre `http://localhost:8080`.

## Flujo Git

- `main`: versiones estables.
- `develop`: desarrollo de los siguientes sprints.
- Ramas de funcionalidad: `feature/nombre-funcionalidad`.

## Próximo sprint

**Sprint 9 — Compras y Proveedores**

## Seguridad

La versión actual utiliza almacenamiento local y está pensada para desarrollo y pruebas. Antes de utilizarla en producción se debe incorporar autenticación segura, backend, base de datos y control de acceso del lado del servidor.
