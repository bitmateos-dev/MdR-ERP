# MdR ERP 4.0.1 Stable RC8 — Aceptación de Rentabilidad

## Objetivo
Transformar datos de escandallos y ventas pagadas en indicadores y decisiones de negocio.

## Flujo de validación
1. Crear al menos cuatro platos con escandallo y márgenes diferentes.
2. Registrar ventas pagadas en TPV vinculadas a esos platos.
3. Abrir **Rentabilidad**.
4. Cambiar el periodo entre 7, 30, 90 días e histórico.
5. Verificar ventas, coste, beneficio, margen y food cost.
6. Verificar la clasificación de ingeniería de menú.
7. Abrir un plato desde el botón de edición.
8. Modificar el coste de un ingrediente y comprobar el nuevo margen.

## Criterios de aceptación
- El módulo abre sin errores.
- Los indicadores cambian con el periodo elegido.
- Los platos sin ventas se clasifican según margen y baja popularidad.
- Las recomendaciones corresponden a la clasificación mostrada.
- Los importes se muestran en MXN.
- No hay referencias a scripts inexistentes.
