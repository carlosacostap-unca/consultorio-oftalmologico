## Why

Los equipos Windows todavía ejecutan PocketBase 0.39.6. Una falla en procesos internos puede interrumpir el servicio durante el trabajo sin conexión. El servidor central ya funciona con 0.43.1.

## What Changes

- Preparar Consultorio 0.1.19 para Windows x64 con el binario oficial de PocketBase 0.43.1.
- Verificar el archivo descargado, el ejecutable reutilizado y el que recibe el paquete.
- Ensayar el cambio de motor y la recuperación con un perfil sintético de la versión anterior.

## Capabilities

### New Capabilities

### Modified Capabilities

- `desktop-offline-runtime` — Exigir un motor verificable al actualizar una instalación con datos pendientes.

## Impact

Afecta la preparación y verificación de Windows, las pruebas locales y los metadatos de versión. Se mantienen las colecciones, los hooks, el esquema clínico y las rutas de los perfiles. El motor puede aplicar sus propias migraciones internas. Quedan fuera el despliegue central, la publicación y los perfiles reales.
