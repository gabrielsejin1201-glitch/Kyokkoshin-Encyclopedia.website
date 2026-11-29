# AURION — Archivo del Equilibrio

**Versión 2.5V · 29 de noviembre de 2026**  
AURION es una enciclopedia y plataforma de investigación para el universo narrativo de **Kyokkōshin**.

## Qué incluye

- Índice de 10 libros y 100 capítulos, con estados editoriales y enlaces estables.
- Expedientes de personajes, entidades, habilidades, arsenal, cosmología, cronología y organizaciones.
- Centros de investigación, atlas, civilizaciones, simuladores, museo virtual y biblioteca multimedia.
- Editor Universal, DEVELOPMENT CORE, buscador avanzado, red de relaciones, cronología, academia y herramientas editoriales.
- Estudio sonoro local, espacio opcional de traducciones editoriales y Centro de publicación con auditoría previa.
- Navegación lateral plegable, historial anterior/siguiente, recorrido secuencial entre capítulos y diseño adaptable.

La estructura de 100 capítulos está indexada, pero no debe confundirse con 100 textos editoriales terminados. El desarrollo del canon sigue siendo responsabilidad del propietario.

## Cambios de V2.5V

- Cliente de Supabase cargado bajo demanda: si no hay configuración válida, la aplicación no solicita el SDK externo y continúa en modo local.
- Bloqueo de claves secretas o `service_role` en la configuración del navegador. Solo admite clave pública anon/publishable.
- Respaldo JSON ampliado para incluir espacios de trabajo locales de los módulos y restauración con validación de tipos y confirmación previa.
- Biblioteca multimedia local-first: añadir recursos en IndexedDB sin iniciar sesión ni configurar Supabase.
- Respaldo multimedia separado en ZIP, con archivos binarios originales, manifiesto, verificación CRC y restauración transaccional por ID.
- Pantalla de almacenamiento local con estimación de cuota cuando el navegador la ofrece.
- Guardado local tolerante a cuota llena, con aviso al usuario si falla algún grupo de datos.
- Service Worker con caché propia de AURION, navegación online-first y fallback offline específico; un recurso ausente ya no recibe HTML como respuesta de un archivo JS, CSS o imagen.
- Accesibilidad adicional: enlace para saltar al contenido, anuncio de cambios de sección y estados activos en la navegación.
- Perfiles visuales Rendimiento, Equilibrado y Cinemático con reglas CSS distintas.

## Iniciar localmente

**Windows:** extrae todo el ZIP y ejecuta `iniciar-local.bat`. Mantén abierta la ventana del servidor. La aplicación se abre en `http://127.0.0.1:8000`.

**macOS / Linux:** abre una terminal dentro de la carpeta y ejecuta `python3 -m http.server 8000 --bind 127.0.0.1`; abre `http://127.0.0.1:8000`.

No abras `index.html` directamente con `file://`: las funciones de almacenamiento, módulos y PWA necesitan un servidor local.

## Navegación y accesos

- Las categorías del menú lateral se pueden desplegar y plegar.
- **Anterior / Siguiente** recorre el historial visitado. Atajos: `Alt + ←` y `Alt + →`.
- Los capítulos incluyen **Capítulo anterior / siguiente**.
- `Ctrl + K` abre el buscador global.
- `Ctrl + B` contrae o muestra la barra lateral; si está oculta, queda un control fijo para recuperarla.
- El enlace «Saltar al contenido principal» aparece al navegar con teclado.

## Datos y respaldos

La página **Versiones y respaldo** permite exportar un JSON de preferencias, progreso, borradores y espacios locales reconocidos por AURION. La restauración comprueba el formato y la estructura, pregunta antes de reemplazar datos y reinicia los módulos tras aplicar el archivo.

El respaldo JSON no incluye binarios multimedia ni datos de Supabase. Para los archivos locales, abre **Mis archivos y recursos → Respaldo de archivos multimedia → Exportar biblioteca multimedia**. Se genera un ZIP con recursos y metadatos; la restauración combina por ID sin borrar elementos que no estén en el archivo. Límite integrado: 150 MB de archivos por exportación y 200 MB por ZIP al restaurar. No borres datos originales hasta comprobar una restauración real.

## Servicios externos y costes

- **IA externa: desactivada.** No se añaden claves ni se realizan llamadas pagadas. Presupuesto autorizado: **0 COP**.
- **Supabase: sin configurar por defecto.** El SDK se descarga solo cuando se introduce una configuración HTTPS válida. La conexión, autenticación, políticas y sincronización aún requieren pruebas con el proyecto del propietario.
- No se incluye despliegue automático ni credenciales de hosting.

## Documentación vigente

- `GUIA_AURION.md` — guía de uso general, navegación, preferencias y respaldos.
- `GUIA_EDITOR_UNIVERSAL.md` — guía técnica unificada de Editor Universal y DEVELOPMENT CORE.
- `PENDIENTES.md` — lista de validaciones manuales, contenido y servicios externos pendientes.
- `AURION_V2.5V_CAMBIOS.md` — registro de mejoras de esta edición.
- `AURION_V2.5V_QA.md` — resultados de pruebas técnicas y límites de verificación.
- `AURION_V2.5V_PENDIENTES.md` — lista corta de pendientes para el propietario.
- `SUPABASE_SETUP.md` — configuración opcional de nube.
- `AI_CONNECT_SETUP.md` — conexión futura y protegida del proveedor de IA.
- `POLITICA_COSTE_CERO_AURION.md` — política de costes.
- `MATRIZ_100_REQUISITOS_RECONSTRUIDA.md` — matriz reconstruida de requisitos; no es una transcripción literal del cuestionario original.
- `docs/historial/` — documentos anteriores conservados como antecedentes.

## Límites conocidos

La biblioteca personal de archivos funciona localmente sin Supabase; publicar recursos compartidos requiere que marques expresamente cada recurso, además de la cuenta propietaria y Storage configurado. La interfaz de AURION está disponible en español y no ofrece un selector de idioma incompleto. El espacio opcional de traducciones editoriales permite redactar manualmente versiones ES/EN de capítulos, pero no cambia el idioma de la interfaz ni traduce automáticamente los cien capítulos; puede dejarse sin usar. El desarrollo editorial y la aprobación del canon no se automatizan. Las pruebas automatizadas y estáticas no sustituyen el recorrido visual y funcional en el PC y móvil del propietario.
