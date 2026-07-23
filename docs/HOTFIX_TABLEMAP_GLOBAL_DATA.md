# Hotfix TableMap 2.0.2

## Problema
La vista «Mesas & Salones» no podía renderizar el plano porque `tablemap.js` accede a `window.DataStore` y `window.CRM_DATA`, mientras que `data.js` los declaraba con `const`. En scripts clásicos, una declaración top-level con `const` no se convierte en propiedad de `window`.

## Corrección
`data.js` expone explícitamente ambas referencias:

```js
window.CRM_DATA = CRM_DATA;
window.DataStore = DataStore;
```

Esto permite que TableMap y los módulos desacoplados accedan al almacén de datos sin cambiar el formato existente ni romper el código heredado que usa los identificadores globales directamente.
