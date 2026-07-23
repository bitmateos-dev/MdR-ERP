# AUD-010 — Sincronización de Mesas y Flujo Operativo

## Objetivo
Mantener el estado de cada mesa sincronizado con las cuentas TPV, comandas KDS y cobros.

## Estados automáticos
- Cuenta abierta: `ocupada`.
- Comanda activa: `cocina`.
- Comanda servida: `cuenta`.
- Venta cobrada: `limpieza`.
- Limpieza terminada: `libre`.

## Arquitectura
`MesaService` escucha eventos del bus central y evita dependencias directas entre TPV, KDS y el mapa de mesas.

## Pruebas
Se valida el ciclo completo: libre → ocupada → cocina → cuenta → limpieza → libre.
