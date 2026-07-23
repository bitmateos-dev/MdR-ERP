# Aceptación — Proveedores (RC3)

## Flujo cubierto
- Abrir Proveedores.
- Crear varios proveedores consecutivos.
- Validar nombre comercial y RFC obligatorios.
- Evitar RFC duplicados.
- Editar proveedor.
- Desactivar y reactivar proveedor.
- Buscar y filtrar.
- Eliminar con confirmación y permiso.
- Persistir tras recargar la aplicación.

## Arquitectura
- Eventos delegados limitados a `#proveedoresRoot`.
- Servicio y repositorio independientes.
- Modal aislado del resto de la aplicación.
