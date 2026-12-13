## Context

La preparación usaba GitHub y confiaba en un marcador local para reutilizar el ejecutable. PocketBase 0.43.1 se distribuye desde el host enlazado en https://pocketbase.io/docs/. La aplicación conserva la base en el perfil del equipo y respalda el perfil antes de instalar una actualización automática.

## Goals / Non-Goals

Alinear el motor con producción y comprobar que la cola local sobrevive. Mantener permisos, impresión, exportaciones, identidad, protocolo y rutas actuales. No publicar desde el entorno de desarrollo.

## Decisions

- Fijar las huellas SHA-256 del ZIP oficial y su ejecutable x64 en el código de construcción. Verificar el contenido antes de reutilizar la caché y después del empaquetado. Un marcador por sí solo no demuestra integridad.
- Comprobar la transición desde 0.39.6 con datos inventados, en directorios temporales y en loopback. Una instalación vacía no demuestra que las operaciones pendientes sobrevivan.

## Risks / Trade-offs

- Cambio del formato interno de SQLite → detener el proceso antes de copiar datos. Ensayar la lectura de la copia con la versión anterior.
- Cambio de API o hooks → ejecutar pruebas de preservación y sincronización entre dos instancias aisladas.
- Cambio del archivo publicado → detener el empaquetado ante una huella inesperada y revisar el origen antes de actualizarla.

## Migration Plan

La actualización automática existente crea y verifica el respaldo local antes del reemplazo. Ante una falla se conserva el perfil afectado y se prueba la recuperación en un directorio separado con la versión anterior y la copia previa. Reconciliar cualquier escritura posterior antes de volver a habilitar la sincronización.
