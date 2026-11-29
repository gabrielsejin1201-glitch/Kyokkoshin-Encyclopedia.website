# AURION V2.3.0 — Informe QA

**Fecha:** 29 de noviembre de 2026  
**Resultado automatizado:** 139 pruebas aprobadas · 0 fallos

## Resumen

La edición V2.3.0 se verificó mediante la suite Node.js y comprobaciones estáticas del paquete. Los resultados no sustituyen la revisión visual y funcional en los dispositivos del propietario.

## Resultados verificados

| Comprobación | Resultado |
|---|---:|
| Suite automatizada (`node --test tests/*.test.js`) | **139/139 aprobadas** |
| Archivos JavaScript principales (`node --check`) | **21/21 correctos** |
| Recursos locales enumerados en el Service Worker | **108** |
| Recursos del Service Worker inexistentes | **0** |
| Entradas duplicadas en la caché | **0** |
| Identificadores HTML duplicados | **0** |
| Imágenes sin atributo `alt` | **0** |
| Referencias locales revisadas en HTML | **39** |
| Referencias locales rotas | **0** |
| Prueba HTTP local de archivos principales | **7/7 respuestas HTTP 200** |
| Prueba de integridad del ZIP de entrega (`unzip -t`) | **Correcta** |
| Integridad del archivo ZIP | Se verifica al empaquetar la entrega |

## Cambios con cobertura específica

- Carga diferida del SDK de Supabase y rechazo de claves `service_role` o secretas en el cliente.
- Copia de seguridad ampliada de espacios locales permitidos, excluyendo credenciales.
- Validación estructural y confirmación antes de restaurar.
- Manejo de errores de cuota de almacenamiento local.
- Estrategia de caché separada para AURION y respuesta de error explícita para recursos ausentes sin conexión.
- Enlace para saltar al contenido, anuncio de navegación y estado activo accesible.
- Perfiles Rendimiento, Equilibrado y Cinemático.

## No certificado en este entorno

- La inspección visual automatizada del navegador local fue bloqueada por el entorno (`ERR_BLOCKED_BY_ADMINISTRATOR`).
- No se ha recorrido manualmente cada pantalla, botón y formulario en PC y móvil.
- No se ha probado una restauración real con datos multimedia binarios de IndexedDB. El JSON no contiene estos binarios.
- Supabase, autenticación, políticas RLS, Storage y sincronización entre dispositivos no se prueban sin el proyecto del propietario.
- IA externa permanece desactivada y sin proveedor configurado.
- El despliegue, hosting y dominio quedan fuera de esta edición.

## Criterio de aceptación

La edición supera la verificación automatizada y estática disponible. Antes de considerarla validada en producción, el propietario debe recorrerla en PC y móvil, probar exportación/restauración y comprobar el modo offline.
