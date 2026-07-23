# Seguridad de MdR ERP

La versión local es adecuada para demostración y desarrollo, no para exposición pública ni operación fiscal real.

## Antes de producción
1. Migrar autenticación a un servidor.
2. Usar HTTPS.
3. Almacenar contraseñas con Argon2id o bcrypt.
4. Implementar MFA para superadministradores.
5. Revocar y renovar sesiones desde servidor.
6. Registrar auditoría inmutable.
7. Aplicar copias cifradas y control de acceso a la base de datos.
