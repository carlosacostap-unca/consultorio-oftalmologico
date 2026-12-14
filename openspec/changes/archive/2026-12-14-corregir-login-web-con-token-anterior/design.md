## Context

La pantalla inicial verifica la vigencia local del token pero el SDK agrega cualquier token guardado a las solicitudes. Además, si falla la lectura del perfil, la pantalla usa el registro almacenado incluso ante un 401.

## Goals / Non-Goals

Recuperar el acceso en el dominio afectado. Mantener la autenticación de escritorio, la configuración de contraseña y los roles existentes.

## Decisions

- Limpiar la sesión web caducada o incompleta mediante el almacén del SDK antes del ingreso. Así se cubren contraseña y Google sin interceptar todas las solicitudes ni reenviar credenciales.
- Al restaurar el perfil en la pantalla inicial, descartar la sesión web ante un 401. Conservar el manejo actual de errores de transporte. Verificar que el token siga siendo el mismo al procesar la respuesta para evitar que una consulta tardía altere otra sesión.
- Verificar el flujo en Chromium con respuestas simuladas de PocketBase y cuentas ficticias.

## Risks / Trade-offs

- Un borrado global podría eliminar preferencias o cerrar otras sesiones. Se limita la limpieza al almacén de autenticación del origen actual.
- El cambio llega al usuario cuando se publica el cliente web y se recarga la página. Se puede revertir con el despliegue anterior sin migrar datos.
