# AUD-003 — Gobierno de scripts y compatibilidad

## Objetivo

Hacer visible y medible la convivencia entre la arquitectura modular actual y los archivos heredados, sin retirar todavía código que pueda ser necesario para la operación.

## Cambios

- Se incorpora `src/core/script-governance.js`.
- Se clasifican los scripts en tres grupos: núcleo, módulos y compatibilidad.
- Diagnósticos informa cuántos scripts heredados siguen cargados.
- Se detectan fuentes duplicadas y scripts no catalogados.
- No se elimina ningún archivo legado en esta release para evitar regresiones.

## Resultado

MdR ERP queda oficialmente identificado como arquitectura híbrida mientras existan scripts de compatibilidad cargados. La retirada se hará módulo por módulo, acompañada de pruebas funcionales.

## Criterio de aceptación

- La aplicación inicia sin cambios funcionales.
- `CRMScriptGovernance.analyze()` devuelve el estado de carga.
- Diagnósticos incluye `scriptGovernance`.
- No existen rutas de scripts ausentes.
- Todos los JavaScript pasan validación sintáctica.
