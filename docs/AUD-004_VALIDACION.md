# Validación AUD-004 — Persistencia unificada

- Versión: `4.0.1-stable-rc14`
- Scripts JavaScript validados: 88
- Scripts declarados en `index.html`: 86
- Rutas ausentes: 0
- Accesos directos a `localStorage` fuera de la fachada: 0
- Adaptador físico actual: `localStorage` mediante `CRMStorage`
- Migración destructiva: no
- Claves existentes preservadas: sí

## Alcance
La persistencia de servicios, repositorios, componentes, módulos activos, comandero, KDS y plano de mesas pasa por la misma fachada. `StorageManager` se mantiene como API de compatibilidad para el dataset principal.
