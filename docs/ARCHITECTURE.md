# Arquitectura de MdR ERP

## Objetivo

MdR ERP separa presentación, servicios de dominio, repositorios y núcleo común. Los módulos de interfaz no deben modificar directamente inventario, caja, reservas o pedidos.

## Capas

- `src/core/`: configuración, eventos, permisos, diagnóstico, recuperación y pruebas.
- `src/modules/`: módulos y servicios de dominio por área.
- `src/services/`: servicios compartidos y acceso común a datos.
- `tests/`: pruebas de integración no destructivas.
- Archivos raíz: compatibilidad temporal con la arquitectura histórica.

## Servicios operativos principales

- `ReservaService`: ciclo de vida de reservas.
- `MesaService`: estados operativos de mesas.
- `TPVService`: cuentas, comandas y cobro.
- `KDSService`: estados de cocina.
- `CajaService`: sesiones, movimientos y arqueos.
- `InventarioService`: entradas, salidas y consumo.
- `TicketService`: validación y representación de tickets.

## Regla de dependencia

La interfaz llama a servicios. Los servicios coordinan repositorios, persistencia y eventos. Ninguna vista debe escribir directamente en `localStorage` o alterar existencias y caja por su cuenta.
