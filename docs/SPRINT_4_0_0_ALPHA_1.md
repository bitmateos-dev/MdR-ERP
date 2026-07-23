# MdR ERP 4.0.0-alpha.1

## Objetivo
Introducir la primera base funcional de la nueva arquitectura de acceso por perfiles y el Centro de Dirección.

## Cambios
- Nuevo módulo `direccion` para gerencia y superadministración.
- Indicadores iniciales de salud operativa, stock crítico, pedidos pendientes y valoración de inventario.
- Centro de acciones con navegación directa a la incidencia.
- Roles diferenciados: Hostess, Mesero, Jefe de Cocina, Cocinero, Compras, Almacén, Contabilidad y Consulta.
- Usuarios de demostración para validar accesos por área.
- Sustitución del icono financiero europeo por el símbolo de peso.

## Cuentas de prueba nuevas
- hostess / hostess123
- mesero / mesero123
- cocina / cocina123
- almacen / almacen123

## Pruebas recomendadas
1. Iniciar sesión con `admin` y comprobar el Centro de Dirección.
2. Iniciar sesión con cada cuenta de prueba y verificar que solo aparecen sus áreas.
3. Abrir Compras, Inventario, Productos y Recepciones con los roles autorizados.
4. Confirmar que un usuario operativo no puede acceder por URL interna a un módulo no autorizado.
