# MdR ERP 4.0.1 Stable RC11 — Identidad y versionado

## Objetivo
Unificar el nombre y la versión mostrados por el núcleo, la configuración y el archivo de release.

## Cambios
- Nombre canónico de aplicación: `MdR ERP`.
- Versión canónica: `4.0.1-stable-rc11`.
- `VERSION`, `CRMConfig.version`, `CRMCore.version` y `MESON_CRM_VERSION` quedan sincronizados.
- Se conserva `MESON_CRM_VERSION` como alias temporal de compatibilidad para el código legado.

## Criterios de aceptación
- El archivo `VERSION` contiene `4.0.1-stable-rc11`.
- `window.CRMConfig.appName` devuelve `MdR ERP`.
- `window.CRMConfig.version`, `window.CRMCore.version` y `window.MESON_CRM_VERSION` coinciden.
- La pantalla de información muestra la misma versión.
- Todos los JavaScript pasan validación de sintaxis.
- Todos los scripts declarados en `index.html` existen.
