# AURION V2.5V — Informe de calidad (QA)

**Fecha:** 29 de noviembre de 2026  
**Resultado automatizado:** APROBADO · 144/144 pruebas (revisión ES-only incluida).

## Verificaciones completadas

- Suite Node.js: **144/144 aprobadas**, 0 fallos, 0 omitidas.
- Sintaxis JavaScript: **40 archivos** revisados con `node --check`, sin errores.
- Hojas CSS: **9 archivos**; llaves de apertura/cierre equilibradas.
- Service Worker: **110 referencias locales**, todas apuntan a archivos presentes.
- HTML: **36 IDs**, sin duplicados; referencias locales `src` / `href` sin rutas faltantes.
- Metadatos PWA: nombre, versión `2.5V` y archivos de entrada coherentes.
- ZIP multimedia: prueba de ida y vuelta con manifiesto, SVG y binario; CRC y rutas no permitidas rechazados.
- Compatibilidad de archivo ZIP: muestra de exportación probada con `unzip -t` (todos los elementos correctos).
- HTTP local: **8/8** recursos principales respondieron con estado 200 (portada, HTML, JavaScript, CSS, manifiesto y Service Worker).
- Biblioteca local-first: pruebas estáticas confirman que no exige sesión para guardar; compartir un archivo requiere autorización explícita por recurso, desactivada por defecto. La acción global de publicación filtra y omite los recursos no autorizados.
- Caché PWA: lista de recursos verificada estáticamente.
- Configuración: no se presenta ningún selector de idioma incompleto; la interfaz queda en español y las traducciones editoriales están claramente separadas como herramienta opcional.

## Límites de las pruebas

- El navegador de automatización bloqueó la navegación local (`ERR_BLOCKED_BY_ADMINISTRATOR`); no se certifica una revisión visual automatizada.
- No fue posible probar la integración real de IndexedDB en un navegador interactivo en este entorno. La creación/lectura del ZIP y la interfaz están probadas por separado, pero el propietario debe ejecutar una prueba real de guardar, exportar, borrar y restaurar archivos en su PC.
- Modo offline probado estáticamente mediante inventario de recursos; hace falta el recorrido manual de desconectar y volver a conectar.
- Supabase no conectado: autenticación, Storage, RLS y sincronización en dos dispositivos pendientes del proyecto del propietario.
- IA externa apagada; no se realizan llamadas ni gastos.
- El contenido definitivo de los 100 capítulos necesita desarrollo y aprobación editorial. No hay selector bilingüe de interfaz; las traducciones ES/EN de capítulos son opcionales y manuales.

**Interpretación:** las pruebas automatizadas y estáticas de esta entrega pasan. No equivalen a una certificación de producción ni a una prueba completa de todos los flujos de navegador.


## Revisión del selector de idioma

- Se retiró de Configuración el selector ES/EN incompleto.
- La aplicación conserva el español como único idioma activo de la interfaz.
- La preferencia inglesa antigua se normaliza a español para compatibilidad con instalaciones anteriores.
- El antiguo Centro bilingüe aparece como “Traducciones editoriales (opcional)”. Este módulo solo gestiona traducciones manuales de contenido y no cambia el idioma de la aplicación.
- Suite repetida tras el cambio: **144/144 aprobadas**, 0 fallos.
