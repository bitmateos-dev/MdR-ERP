# Flujo de trabajo Git

## Ramas

- `main`: código estable y publicado.
- `develop`: integración del trabajo en curso.
- `feature/*`: nuevas funcionalidades.
- `fix/*`: correcciones.

## Inicio de una funcionalidad

```bash
git switch develop
git pull
git switch -c feature/nombre
```

## Finalización

```bash
git add .
git commit -m "feat: descripción del cambio"
git push -u origin feature/nombre
```

Después se integra la rama en `develop` y, cuando la entrega es estable, en `main`.

## Versiones

Las versiones estables se marcan con etiquetas:

```bash
git tag -a v4.2.0 -m "Mesón CRM v4.2.0"
git push origin v4.2.0
```
