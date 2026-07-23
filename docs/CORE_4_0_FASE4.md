# Core 4.0 — Fase 4: Calidad y recuperación

Esta fase incorpora una capa de control de calidad ejecutable dentro del propio CRM.

## Pruebas de regresión
El Centro de estabilidad permite ejecutar comprobaciones no destructivas sobre el núcleo, EventBus, transacciones, colecciones esenciales, servicios, permisos, persistencia, reservas, inventario y TPV. Los resultados se guardan localmente para detectar regresiones entre versiones.

## Recuperación
El sistema permite crear hasta cinco puntos de recuperación, restaurarlos y validar copias de seguridad JSON antes de importarlas. Antes de cualquier importación se genera automáticamente una instantánea de seguridad.

## Acceso
Usa `Ctrl + Alt + Q` y selecciona **Pruebas de regresión** o **Recuperación**.
