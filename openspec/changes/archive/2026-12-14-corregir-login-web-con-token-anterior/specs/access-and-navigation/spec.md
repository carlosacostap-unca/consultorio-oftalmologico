## ADDED Requirements

### Requirement: Recuperación del acceso web con una sesión anterior
El sistema SHALL permitir iniciar sesión en cada dominio web de forma independiente sin enviar un token vencido o de una sesión incompleta al iniciar el acceso con contraseña o Google.

#### Scenario: Ingreso con un token vencido
- **WHEN** una secretaria abre el formulario en un dominio con una sesión vencida e ingresa credenciales válidas
- **THEN** el sistema solicita el ingreso sin la autorización anterior
- **AND** usa la nueva sesión para consultar el perfil y mostrar el panel de su rol

#### Scenario: Credenciales incorrectas después del vencimiento
- **WHEN** el servidor rechaza las credenciales del nuevo intento
- **THEN** el formulario muestra un error y permite volver a intentar sin dar acceso

#### Scenario: Sesión rechazada durante la restauración
- **WHEN** el servidor responde 401 al consultar el perfil de la sesión web guardada en la pantalla inicial
- **THEN** el sistema descarta esa sesión y permite iniciar sesión nuevamente
- **AND** si ya cambió la sesión, conserva la nueva
