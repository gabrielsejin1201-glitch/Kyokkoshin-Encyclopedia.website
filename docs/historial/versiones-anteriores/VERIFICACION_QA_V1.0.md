> **Actualización V1.1:** este informe conserva los resultados históricos de V1.0. Para la política vigente de propietario único, lectura pública sin inicio de sesión y publicación automática, consulta `NOTAS_ENTREGA_V1.1.md` y `SUPABASE_SETUP.md`.

# Informe de verificación — Kyokkōshin V1.0 · Editor Universal

**Alcance:** verificación estática y pruebas automatizadas en Chromium sobre una copia local del proyecto. La revisión no modifica el repositorio público de GitHub Pages ni se conecta a las credenciales reales del propietario.

## Resumen

- Se conserva la estructura editorial original de **10 libros y 100 capítulos**.
- Se conservan todos los archivos del paquete base; esta revisión añade documentación de uso y verificación y actualiza los componentes necesarios para el Editor Universal.
- Los módulos principales renderizados en la prueba no produjeron excepciones JavaScript ni errores de consola.
- El Editor Universal guarda y recupera registros de tipos predefinidos y colecciones personalizadas en las pruebas locales.
- La sincronización de Supabase se ejercitó mediante un cliente simulado; **no equivale a una prueba contra el proyecto Supabase real**.

## Pruebas ejecutadas y resultados

| Área | Prueba | Resultado |
|---|---|---|
| Sintaxis JavaScript | `node --check` sobre los scripts del proyecto | Aprobado |
| Sintaxis CSS | Análisis de 766 reglas con `tinycss2` | 0 errores de análisis |
| HTML / recursos | Referencias locales de `index.html` y `styles.css` | 0 referencias faltantes |
| Service worker | 54 rutas precargadas | 0 archivos faltantes |
| Estructura editorial | Datos de la aplicación y pruebas de integración | 10 libros / 100 capítulos |
| Renderizado | Navegación por 27 destinos de la aplicación | 27 renderizados; 0 errores JavaScript |
| Responsive | 15 módulos a 390 × 844 px | Sin desbordamiento horizontal |
| Desplazamiento | Recorrido al final, progreso, regreso arriba y cabecera contextual | Progreso 100 % al final; 0 % al regresar; sin error |
| Editor Universal | Crear registros de personaje, energía, arma, región, emblema, cosmología, organización, cultura y colección personalizada | Aprobado en navegador simulado |
| Edición de registros base | Personaje, capítulo y libro | Cambios de título, resumen y estado persistieron en la prueba |
| Papelera | Archivar y restaurar registro universal | Aprobado en navegador simulado |
| Campos personalizados | Campos JSON y detección de nombres duplicados | Aprobado |
| Puente Supabase | Configurar, inicializar, consultar membresía, iniciar/cerrar sesión, guardar capítulo, apartado, registro y metadatos de archivo | Aprobado con cliente Supabase simulado |
| Exportación e importación | Exportar JSON de registros universales e importar un registro de prueba | Aprobado; formato y registro recuperados sin errores |
| Tipos de contenido | Catálogo del Editor Universal | 46 tipos predefinidos más colecciones personalizadas |
| Servidor HTTP local | Solicitud HTTP a index, CSS, JS, migración, manifest y service worker | 12 rutas principales respondieron HTTP 200 |
| Estados de conexión | No configurada, configurada, conectada y administrador | Lógica de estado implementada; el entorno real debe confirmarse con el proyecto del propietario |

## Cambios de corrección incluidos en esta revisión

- El Editor Universal conserva prioridad sobre título y estado del capítulo cuando existe un registro de origen; la edición dedicada sigue controlando los párrafos.
- La interfaz distingue `CONECTADA · ADMINISTRADOR`, `CONECTADA · LECTURA PÚBLICA`, `VERIFICANDO CONEXIÓN`, `CONFIGURADA · SIN VERIFICAR` y `ERROR DE CONEXIÓN`.
- La cabecera contextual, el indicador de lectura y el botón de regreso arriba funcionan con el área de desplazamiento principal.
- Los controles de configuración tienen nombres accesibles y estado `aria-pressed`.
- Se renovó el identificador de caché del service worker para que el navegador instale esta revisión y no reutilice la caché anterior.

## Limitaciones que no deben confundirse con pruebas aprobadas

1. **Supabase real:** no se ejecutó `schema.sql` ni `migration_universal_editor.sql` contra la base de datos del propietario. Es necesario aplicar ambos archivos en un proyecto nuevo (esquema una vez y luego migración) y comprobar las políticas RLS y Storage reales.
2. **Multi-dispositivo:** se verificó el contrato del puente con un cliente simulado, no una sesión real en dos dispositivos. La sincronización real depende de que ambos navegadores usen la misma URL/clave pública y el proyecto tenga la migración instalada.
3. **GitHub Pages:** el paquete local no publica automáticamente cambios en el repositorio. Los archivos modificados deben subirse después de hacer una copia del repositorio actual.
4. **Atlas Anatómico-Energético:** la vista incluida es esquemática 2D con zonas documentales. No es un modelo anatómico médico 3D ni define ubicaciones energéticas no establecidas.
5. **Heráldica y Emblemas:** el editor actual permite símbolos y geometrías vectoriales básicos y efectos sencillos. No sustituye un editor gráfico profesional por capas/fotogramas clave.
6. **Sincronización personal:** preferencias, favoritos, progreso, notas y algunas sesiones de trabajo siguen siendo locales. El contenido editorial, registros universales y metadatos de recursos son las áreas sincronizadas por el puente actual.
7. **Storage público:** el bucket `archive-media` es público para que las URLs funcionen desde GitHub Pages. Archivar u ocultar los metadatos no invalida una URL pública ya conocida; no se deben cargar datos sensibles.
8. **Código fuente:** el Editor Universal modifica contenido y campos de datos de la enciclopedia. No permite editar HTML, CSS o JavaScript desde el navegador.
9. **Navegador real y alojamiento:** los flujos interactivos se probaron en Chromium con el DOM y los scripts de la aplicación cargados en un entorno de pruebas. La política del entorno bloqueó la navegación del navegador de prueba hacia el servidor local (`ERR_BLOCKED_BY_ADMINISTRATOR`); por separado, el servidor HTTP sí respondió correctamente a las rutas principales. Antes de publicar, conviene repetir la verificación visual en el navegador del usuario.

## Recomendación de instalación

- Descomprimir en una carpeta nueva y conservar la versión anterior como respaldo.
- Para un proyecto Supabase nuevo, ejecutar `supabase/schema.sql` una sola vez y luego `supabase/migration_universal_editor.sql` una sola vez.
- Crear el usuario administrador y añadir su UUID a `public.archive_admins`.
- Configurar Project URL y clave pública anon/publishable en cada navegador.
- No usar `service_role` ni claves secretas en el cliente.
- Probar primero con un registro de ejemplo marcado como borrador privado; verificar la lectura pública solo después de marcarlo expresamente como publicado.

**Criterio de honestidad:** “aprobado” en este informe significa que pasó la prueba automatizada indicada. Las limitaciones anteriores siguen pendientes hasta probarlas con la infraestructura y los dispositivos reales.

## QA adicional — DEVELOPMENT CORE y guías de edición

**Cambios incluidos:** se añade `development-core.js`, el módulo DEVELOPMENT CORE en la navegación, estilos responsive, precarga en service worker, guía `GUIA_DEVELOPMENT_CORE_V1.0.md` y ampliación de `GUIA_EDITOR_UNIVERSAL.md` con procedimientos completos para crear, editar, clasificar, publicar, archivar, restaurar y conectar expedientes.

**Alcance del módulo:** terminal de comandos permitidos; editor HTML/CSS/JavaScript/JSON/SQL/Python; vista previa en iframe sandbox con CSP; guardado de fragmentos en IndexedDB; guardado remoto privado opcional como `development_snippet`; importación/exportación de espacios; revisión/descarga de parches; CSS temporal reversible.

**Comprobaciones de esta revisión:**
- `node --check` aplicado a `development-core.js`, `app.js`, `universal-editor.js`, `supabase-bridge.js` y `sw.js`.
- Análisis CSS con `tinycss2` sin errores de análisis.
- Revisión del orden de carga: Supabase bridge y Editor Universal se cargan antes de DEVELOPMENT CORE; la aplicación se carga después.
- Revisión de rutas del service worker para comprobar que incluye `development-core.js` y las guías.
- Revisión de seguridad estática: no se utilizan `eval`, `Function`, shell del sistema operativo ni APIs para ejecutar procesos locales. Los comandos de terminal se resuelven mediante una lista permitida.
- La vista previa utiliza `iframe sandbox="allow-scripts"`, origen aislado y CSP que bloquea conexiones de red, formularios, iframes anidados, workers y objetos. JSON se analiza con `JSON.parse`; SQL no se ejecuta; Python no se interpreta.
- Los fragmentos remotos se guardan como registros `development_snippet` con `is_published=false`, exigiendo sesión administradora. La política RLS de `archive_records` debe haberse instalado mediante la migración universal.
- La guía explica que GitHub Pages no permite sobrescribir por sí solo los archivos fuente y que los parches requieren revisión y despliegue externo.

**Limitaciones de prueba:** el navegador de pruebas local puede estar bloqueado por políticas del entorno (`ERR_BLOCKED_BY_ADMINISTRATOR`). Por ello, la verificación dinámica completa del iframe y de la interfaz en navegador real no se declara aprobada en esta entrega. Tampoco se ha ejecutado una conexión con el proyecto Supabase real del propietario. Se recomienda probar en el navegador del usuario: comando `help`, `validate`, crear/guardar/importar/exportar un fragmento, previsualizar el HTML de ejemplo, guardar fragmento privado en Supabase y recuperarlo desde otro dispositivo con la misma cuenta administradora.

**Criterio de honestidad:** DEVELOPMENT CORE está incluido y sus flujos de interfaz y persistencia local están implementados en el paquete. No equivale a un shell completo, IDE profesional, intérprete Python, ejecutor SQL remoto ni despliegue automático de GitHub.

### Resultado de pruebas específicas de la entrega DEVELOPMENT CORE

| Prueba ejecutada en esta revisión | Resultado |
|---|---|
| `node --check` en `app.js`, `universal-editor.js`, `development-core.js`, `supabase-bridge.js` y `sw.js` | 5/5 sin errores de sintaxis |
| Análisis CSS con `tinycss2` | 842 tokens de nivel superior; 0 errores de análisis |
| Referencias locales de `index.html` | 15 examinadas; 0 ausentes |
| Recursos precargados por `sw.js` | 56 examinados; 0 ausentes |
| Render de la página DEVELOPMENT CORE mediante VM de Node con DOM simulado | Elementos principales presentes: terminal, editor, iframe, biblioteca y campo de parches |
| Validador estructural con fixture de 10 libros / 100 capítulos | 10 libros, 100 capítulos, 0 problemas en el fixture |
| Comando permitido `go characters` | Navegación llamada al destino esperado en el mock |
| Comando no permitido `rm -rf /` | Rechazado como comando desconocido; no ejecutó procesos ni alteró la navegación |
| Guardado local con fallback de almacenamiento simulado | Fragmento guardado |
| Guardado remoto con cliente Supabase simulado | Registro `development_snippet` enviado con `is_published=false` |
| Búsqueda de APIs de ejecución arbitraria en `development-core.js` | No se encontraron `eval`, `Function`, `child_process`, `execSync` ni `spawn` |
| Inventario de archivos frente al ZIP base | 81 originales presentes; 8 modificados; 2 nuevos; 0 ausentes |

**No probado en esta revisión:** ejecución dinámica del iframe en navegador real, sesión Supabase contra las credenciales del propietario, publicación real de parches en GitHub Pages, e intercambio real de fragmentos entre dos dispositivos. La navegación del navegador local de pruebas del entorno fue bloqueada por una política administrativa (`ERR_BLOCKED_BY_ADMINISTRATOR`), por lo que no se declara una prueba visual interactiva completa.
