# Hotfix Sucursales y Mesas v2

## Correcciones

- Permisos compatibles con rutas dinámicas `sucursal-<id>`.
- Registro inmediato de la ruta al crear una nueva sucursal.
- Sincronización de rutas de sucursales al iniciar el CRM.
- TableMap usa `DataStore` como fuente principal de sucursales.
- Acceso defensivo a pedidos y reservas para evitar pantallas en blanco.
- Escape de campos principales en la tabla de sucursales.

## Resultado esperado

- **Gestionar sucursales** abre y permite crear, editar, consultar y eliminar.
- Al crear una sucursal, su ficha se puede abrir inmediatamente sin recargar.
- **Mesas & Salones** renderiza aunque falte temporalmente algún servicio de datos.
