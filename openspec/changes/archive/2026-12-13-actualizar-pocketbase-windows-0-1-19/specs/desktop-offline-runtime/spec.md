## ADDED Requirements

### Requirement: Integridad del motor de escritorio al actualizar Windows

La aplicación MUST distribuir un motor de PocketBase con versión y huella verificadas y conservar el trabajo local al actualizarlo.

#### Scenario: Preparación desde la caché o descarga

- **WHEN** se prepara el binario de Windows x64
- **THEN** la preparación valida su SHA-256 contra el valor fijado para la versión
- **AND** una descarga con huella incorrecta se rechaza antes de extraerse

#### Scenario: Paquete con binario alterado

- **WHEN** la copia empaquetada no coincide con la huella esperada
- **THEN** la verificación del paquete falla

#### Scenario: Perfil anterior con trabajo pendiente

- **WHEN** se actualiza el motor de una instalación con datos locales y cola pendiente
- **THEN** los registros y operaciones existentes conservan sus identificadores y contenido
- **AND** la copia previa permite recuperar el estado anterior en un directorio independiente
