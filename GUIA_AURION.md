# AURION — Guía avanzada de uso

**Edición 2.5V · Archivo del Equilibrio**  
AURION organiza el universo de Kyokkōshin como enciclopedia, centro de investigación y espacio editorial. Esta guía explica las operaciones habituales sin añadir ni modificar canon.

## 1. Iniciar la aplicación

**Windows:** extrae el ZIP completo y ejecuta `iniciar-local.bat`. Mantén abierta la ventana negra del servidor. La dirección local es `http://127.0.0.1:8000`.

**macOS / Linux:** abre una terminal en la carpeta y ejecuta `python3 -m http.server 8000 --bind 127.0.0.1`; abre `http://127.0.0.1:8000`.

No abras `index.html` con doble clic: usa el servidor local para que funcionen las rutas, los módulos y la PWA.

## 2. Moverte por AURION

- La barra lateral agrupa los departamentos. Abre o pliega los grupos para reducir el recorrido.
- En cada pantalla, usa **Anterior** y **Siguiente** para volver por el historial.
- Atajos de historial: `Alt + ←` y `Alt + →`.
- En un capítulo, usa **Capítulo anterior** y **Capítulo siguiente** para recorrer el índice.
- `Ctrl + K` / `⌘ + K` enfoca el buscador global.
- `Ctrl + B` / `⌘ + B` muestra u oculta la barra lateral. El botón flotante la recupera cuando está oculta.
- El panel contextual derecho reúne referencias, relaciones y datos del elemento activo.
- Al usar teclado, pulsa Tab para enfocar controles; al inicio aparece un enlace para saltar directamente al contenido.

## 3. Enciclopedia y canon

AURION contiene un índice de **10 libros y 100 capítulos**. Que un capítulo aparezca en el índice no significa que su redacción esté finalizada.

- **Confirmado:** dato aceptado en el canon.
- **Interpretativo:** lectura explicativa que no debe convertirse automáticamente en hecho.
- **Pendiente:** falta información o decisión del propietario.
- **Propuesta:** idea de trabajo todavía no aprobada.
- **Histórico / Descartado:** antecedente o versión retirada que puede ser útil para trazabilidad.

Conserva los identificadores estables. Ante contradicciones, registra las dos referencias y deja la resolución al creador; no elijas una por suposición.

## 4. Departamentos y uso recomendado

| Departamento | Uso principal |
|---|---|
| Enciclopedia | Consultar libros, capítulos y expedientes. |
| Centro de investigación | Organizar afirmaciones, preguntas, hipótesis, evidencias y fuentes. |
| Atlas y civilizaciones | Registrar estructuras, ubicaciones, capas, periodos y culturas. |
| Simuladores y laboratorios | Ensayar modelos educativos y registrar parámetros y resultados. |
| Museo virtual | Crear recorridos y exposiciones. |
| Multimedia y archivos | Catalogar recursos con autoría, procedencia y licencia. |
| Red de interconexiones y relaciones | Conectar fichas mediante IDs estables. |
| Genealogía y cronología | Ordenar vínculos familiares y secuencias temporales. |
| Academia y Energy Protocol | Tutoriales, módulos de aprendizaje y desafíos. |
| Editor Universal | Gestionar expedientes, campos, relaciones y versiones de contenido. |
| DEVELOPMENT CORE | Preparar y probar cambios técnicos; no ejecuta SQL ni publica código por sí solo. |
| Estudio sonoro | Crear ambientes locales; el audio inicia apagado. |
| Traducciones editoriales (opcional) | Redactar y revisar manualmente versiones ES/EN por capítulo; no cambia el idioma de la interfaz. |
| Centro de publicación | Pasar una lista de comprobación y preparar notas de versión; no despliega la web. |

## 5. Configuración visual y rendimiento

En **Configuración** puedes cambiar tema, densidad, brillo, animaciones, perfil de rendimiento, distribución de paneles y audio.

- **Rendimiento:** reduce efectos y animaciones para equipos modestos.
- **Equilibrado:** perfil recomendado para uso normal.
- **Cinemático:** conserva efectos visuales adicionales.
- **Movimiento reducido:** disminuye transiciones y animaciones. También se respeta la preferencia del sistema operativo.

El audio está apagado al iniciar. Actívalo solo mediante los controles de AURION.

## 6. Guardado y respaldo

La mayoría de espacios de trabajo se guardan en el almacenamiento local del navegador. En **Versiones y respaldo**:

1. Pulsa **Crear respaldo JSON** y guarda el archivo fuera de la carpeta de AURION.
2. Comprueba la fecha y el tamaño del archivo.
3. Antes de restaurar, crea otra copia del estado actual.
4. Pulsa **Restaurar respaldo**, selecciona el JSON y confirma únicamente si reconoces el archivo.
5. AURION valida la forma de los datos y reinicia los módulos para volver a cargar el contenido.

El JSON incluye el estado principal y las claves locales permitidas de los módulos 06–08, editor, atlas y propuestas locales. No incluye los binarios de IndexedDB (imágenes, audio o vídeo) ni los datos almacenados en Supabase. Copia esos recursos por separado.

La pantalla de almacenamiento muestra la cuota estimada si el navegador la ofrece. Si el navegador bloquea una escritura, AURION presenta un aviso; exporta un respaldo y libera espacio antes de continuar editando.

## 7. Biblioteca de archivos local-first

Puedes agregar imágenes, audios, vídeos y documentos desde **Mis archivos y recursos** sin cuenta ni conexión a Supabase. Los recursos se guardan en IndexedDB de este navegador y se marcan como locales. La casilla **Quiero compartir estos recursos con los visitantes** está desactivada por defecto. También puedes marcar o cancelar la publicación desde la tarjeta del recurso. El botón global de sincronización solo sube los recursos que hayas marcado expresamente; cuando configures Supabase, seguirá requiriendo tu sesión de propietario.

No confundas guardado local con publicación: un archivo local no aparece para otros visitantes hasta que se suba a Storage y se publique correctamente.

### Respaldo de archivos multimedia

Para conservar los archivos binarios de la biblioteca, abre **Mis archivos y recursos → Respaldo de archivos multimedia**. Pulsa **Exportar biblioteca multimedia** para generar un ZIP con imágenes, audio, vídeo, documentos y sus metadatos. Guarda ese ZIP fuera de la carpeta de AURION, preferiblemente en otra unidad o ubicación segura.

Para recuperar los recursos, pulsa **Restaurar biblioteca multimedia** y selecciona un ZIP exportado por AURION. La aplicación verifica la estructura y el CRC antes de importar. La restauración fusiona por identificador: actualiza los recursos con el mismo ID y conserva los demás. El límite actual es 150 MB de contenido para exportar y 200 MB para el ZIP de importación. No cierres la pestaña durante una restauración.

El respaldo multimedia es independiente del respaldo JSON general. Ninguno incluye archivos que solo estén guardados en Supabase o en otro dispositivo.

## 8. Sincronización opcional con Supabase

Supabase: permanece sin configurar. La aplicación carga su SDK solo cuando se guarda una URL HTTPS válida y una clave pública anon/publishable. Nunca pegues una clave `service_role` o secreta en el navegador. La configuración, las migraciones SQL, RLS, Storage y las pruebas desde dos dispositivos corresponden al propietario. Consulta `SUPABASE_SETUP.md`.

## 9. IA y coste

La IA externa está desactivada y no realiza llamadas. El presupuesto autorizado sigue en **0 COP**. No introduzcas claves ni actives proveedores hasta contar con autorización expresa.

## 10. Accesibilidad

- Usa teclado y revisa el contorno de foco.
- El enlace de salto al contenido evita recorrer todos los accesos de navegación.
- El lector de pantalla recibe el anuncio de la sección actual.
- Activa movimiento reducido cuando lo necesites.
- Usa el tema de alto contraste si mejora la lectura.

## 11. Límites conocidos de esta edición y criterio de publicación

La interfaz está disponible en español y no incluye selector de idioma. El espacio opcional de Traducciones editoriales permite crear versiones inglesas manuales, pero no cambia el idioma de la interfaz ni es necesario para utilizar AURION. El contenido editorial, las licencias y el canon necesitan aprobación del propietario.

Las pruebas automáticas no sustituyen el recorrido manual en PC y móvil. Antes de considerar estable la aplicación, recorre los departamentos, prueba la búsqueda, los botones anterior/siguiente, la exportación/restauración y el modo offline. Consulta `PENDIENTES.md`.
