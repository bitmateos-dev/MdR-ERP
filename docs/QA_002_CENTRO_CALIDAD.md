# QA-002 — Centro de Calidad accesible

## Objetivo
Hacer visibles y fiables las herramientas de diagnóstico, regresión y recuperación.

## Acceso
- Botón con icono de escudo en la barra superior.
- `Ctrl + Alt + Q`: abre el Centro de Calidad.
- `Ctrl + Alt + T`: ejecuta directamente las pruebas de regresión.

## Cambios
- Los botones se renderizan directamente desde `quality.js`.
- Se elimina la inserción diferida mediante `setTimeout`.
- El último informe puede exportarse como JSON.
