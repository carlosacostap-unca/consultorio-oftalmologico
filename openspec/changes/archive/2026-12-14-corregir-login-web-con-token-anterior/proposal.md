## Why

PocketBase rechazó solicitudes de inicio de sesión web con HTTP 401 por un token desconocido. Como cada dominio conserva su propia sesión, el personal puede quedar bloqueado en un dominio aunque ingrese desde el otro.

## What Changes

- Descartar una sesión web vencida o incompleta antes del ingreso con contraseña o Google.
- Volver al formulario si PocketBase rechaza con 401 la sesión web que se está restaurando.
- Comprobar que se conserva la sesión nueva y que las credenciales inválidas siguen sin dar acceso.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `access-and-navigation` permite recuperar el ingreso web sin borrar manualmente los datos del sitio.

## Impact

Afecta a la pantalla de acceso web y sus pruebas. Se conservan las reglas de autorización de PocketBase, el acceso offline y la selección de rol. No requiere migraciones, cambios de esquema, importaciones ni cambios de infraestructura.
