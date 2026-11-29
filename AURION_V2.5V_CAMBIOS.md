# AURION V2.5V — Registro de cambios

**Edición:** V2.5V  
**Fecha:** 29 de noviembre de 2026

## Cambios incluidos

- Biblioteca personal de imágenes, audio, vídeo y documentos utilizable localmente, sin autenticación ni Supabase.
- Guardado de binarios en IndexedDB del navegador y etiquetas claras de estado local / sincronizado.
- Autorización explícita por recurso antes de compartirlo: desactivada por defecto; la sincronización general no sube recursos multimedia no autorizados.
- Respaldo ZIP multimedia con binarios originales, manifiesto, metadatos y ubicación de cada recurso.
- Restauración ZIP con validación de estructura, CRC, tipo de respaldo y tamaños; fusiona por ID dentro de una transacción IndexedDB.
- Respaldo JSON general mantiene preferencias, progreso, borradores y espacios locales compatibles; los binarios multimedia se respaldan por separado.
- Guías, README, iniciador, metadatos PWA, caché y distintivos de interfaz actualizados a V2.5V.
- Retirado de Configuración el selector de idioma incompleto; la interfaz queda claramente en español.
- Renombrado el módulo ES/EN como “Traducciones editoriales (opcional)” para distinguirlo del idioma de la interfaz.
- Documentación de las ediciones anteriores conservada en `docs/historial/`.

## Límites conscientes

- IA externa permanece apagada; presupuesto de API en 0 COP.
- Supabase queda sin configurar y no se afirma que esté probado.
- Hosting, dominio, HTTPS y publicación externa quedan a cargo del propietario.
- La interfaz está en español y no incluye selector de idioma. El módulo opcional de traducciones editoriales solo administra textos ES/EN por capítulo; no modifica la interfaz.
- El índice contiene 10 libros y 100 capítulos, pero la redacción definitiva y aprobación del canon corresponde al propietario.
- La prueba visual automatizada está bloqueada en el entorno; hace falta recorrido manual en PC y móvil.

## Revisión de interfaz ES

- Se retiró el selector ES/EN de Configuración porque la interfaz no está traducida íntegramente.
- AURION presenta la interfaz en español de forma consistente.
- El antiguo “Centro bilingüe” se renombró “Traducciones editoriales (opcional)”: sirve para elaborar traducciones manuales de contenido, no cambia el idioma de la aplicación.
- El valor antiguo de idioma guardado en navegadores previos se normaliza a español para mantener compatibilidad.

- Revisión de Configuración: eliminado el selector ES/EN incompleto y aclarado que las traducciones editoriales son opcionales, independientes del idioma de la interfaz.
