# MdR ERP 4.0.1 Stable RC2 — Clientes

## BUG-002 resuelto

El módulo Clientes ha sido desacoplado del renderizado legado de `app.js` y ahora utiliza:

- repositorio propio sobre `CRM_DATA.clientes`;
- servicio de validación y CRUD;
- eventos delegados limitados al módulo;
- modal independiente de alta, edición y consulta;
- actualización parcial de tabla e indicadores;
- persistencia mediante `StorageManager`;
- búsqueda y filtro por tipo.

## Pruebas de aceptación

1. Abrir Clientes.
2. Crear un cliente.
3. Crear varios clientes consecutivos.
4. Editar un cliente.
5. Consultar su ficha.
6. Buscar por nombre, teléfono o correo.
7. Filtrar por tipo.
8. Eliminar un cliente con un rol autorizado.
9. Recargar la aplicación y comprobar persistencia.
