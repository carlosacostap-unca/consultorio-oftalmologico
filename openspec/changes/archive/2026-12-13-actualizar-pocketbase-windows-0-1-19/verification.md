# Verificación local de Windows 0.1.19

Fecha 13 de diciembre de 2026. Base de trabajo `89f0b25`. El servidor y los equipos del consultorio no se modificaron.

## Motor

Se contrastó el [ZIP oficial de Windows x64](https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v0.43.1/pocketbase_0.43.1_windows_amd64.zip) con los [SHA-256 publicados](https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v0.43.1/checksums.txt). El SHA-256 del ejecutable extraído coincide con el integrado en el paquete. El comando de versión informó 0.43.1. Se probaron tanto la descarga como la reutilización del ejecutable. El control de contenido rechazó un sustituto en un paquete sintético.

## Repetir el ensayo de actualización en Windows x64

Con las dependencias instaladas, indicar en `PB_PREVIOUS_EXE` la ruta absoluta del ejecutable PocketBase 0.39.6 para Windows x64. El ensayo verifica la huella de ambos motores antes de ejecutarlos.

```powershell
npm.cmd run desktop:prepare-pocketbase
node --test scripts/desktop_pocketbase_upgrade.integration.test.mjs
```

Se creó un paciente ficticio con una operación pendiente y un conflicto abierto. Tras detener 0.39.6 se generó el respaldo local verificado. Se abrió el perfil con 0.43.1 y se compararon los tres registros completos. Una edición adicional produjo una segunda operación. Se recuperó la copia anterior en otro directorio con 0.39.6 y se verificaron los registros iniciales, la identidad, el archivo sintético de secretos y la integridad de la copia original. El ensayo no usa perfiles ni respaldos de pacientes reales.

## Resultados

- Instalación limpia, ESLint, TypeScript y compilación de producción aprobados. Auditoría npm de producción sin hallazgos.
- 202 pruebas del núcleo de sincronización, 7 de antecedentes, 14 de preservación y 12 de sincronización entre bases sintéticas aprobadas.
- Servidor empaquetado verificado con las mismas 12 pruebas. Playwright comprobó el traspaso de antecedentes a una nueva consulta con datos sintéticos.
- NSIS x64 generado mediante `npm run desktop:dist`. La inspección final aprobó 14 777 entradas. Se usaron el llavero público local y la dirección de actualización de los paquetes previos.

## Alcance del candidato

El instalador local de prueba tiene 183 745 524 bytes y SHA-256 `2e7b635fd07599e9076f9b4c0d5bee698de657bc35972e02e6064fa880e277c9`. Carece de firma Authenticode. No se instaló sobre un equipo real. La firma Ed25519 del manifiesto y la distribución por el canal piloto corresponden al flujo de publicación de GitHub. No se creó una etiqueta de publicación.
