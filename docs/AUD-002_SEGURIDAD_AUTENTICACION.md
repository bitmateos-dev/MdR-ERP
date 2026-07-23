# AUD-002 — Seguridad de autenticación

## Estado
Corregido en `4.0.1-stable-rc12`.

## Cambios
- Contraseñas retiradas del código fuente en texto plano.
- Verificación mediante SHA-256 y sal individual usando Web Crypto API.
- Bloqueo temporal después de cinco intentos fallidos.
- Sesión con caducidad de ocho horas.
- Objetos de sesión sin credenciales, hashes ni sales.
- Credenciales de demostración retiradas de la pantalla de acceso.

## Limitación importante
MdR ERP sigue siendo una aplicación local ejecutada en el navegador. El hash mejora la exposición accidental, pero no sustituye una autenticación de servidor. Para producción se necesitarán backend, base de datos, HTTPS, hash de contraseña resistente (Argon2id o bcrypt), recuperación de cuenta y gestión central de sesiones.

## Pruebas de aceptación
- Inicio de sesión válido con todas las cuentas existentes.
- Rechazo de contraseña incorrecta.
- Bloqueo durante 30 segundos tras cinco fallos.
- Restauración de sesión válida.
- Eliminación automática de sesión expirada.
- Ausencia de propiedades `password` en usuarios y sesiones.
