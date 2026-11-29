> **Nota V1.1:** las reglas de publicación y permisos descritas en esta nota histórica fueron sustituidas. En V1.1 solo la cuenta propietaria puede editar; los registros editoriales y recursos se publican automáticamente al guardar con Supabase conectado. Consulta `SUPABASE_SETUP.md` y `NOTAS_ENTREGA_V1.1.md`. Los fragmentos de DEVELOPMENT CORE permanecen privados.

# Cambios de construcción — V1.0 Editor Universal

## Incorporado en esta revisión

- Editor universal para registros base y personalizados, con campos arbitrarios en `payload` JSON, contenido libre, etiquetas, estado y visibilidad.
- Edición de libros, capítulos, personajes, habilidades, armas, organizaciones, acontecimientos, cosmología, energías, Fragmento/Kinko, clasificados y bibliografía.
- Plantillas de biografía ampliada por personaje y texto editorial por libro.
- Creación de personajes, habilidades y capítulos complementarios desde accesos dedicados, además de las colecciones generales.
- Papelera y restauración compartidas para registros universales; historial local/remoto para fichas universales.
- Conversión de bibliografía antigua local a registros compartidos.
- Revisión de privacidad: fichas privadas y apartados privados no se muestran a visitantes anónimos.
- Resolución de conflictos de registros universales, capítulos y apartados.
- Sincronización de registros mediante `archive_records`, historial en `archive_record_revisions`, RLS y Realtime.
- Migración ampliada para permitir los seis estados editoriales: Confirmado, Pendiente, Interpretativo, Propuesta, Histórico y Descartado.
- Manual ampliado `GUIA_EDITOR_UNIVERSAL.md` y pasos de instalación actualizados.

## Componentes que siguen siendo parciales

- Atlas Anatómico-Energético: esquema 2D conceptual y regiones documentales; el modelo médico 3D y el editor anatómico avanzado siguen pendientes.
- Heráldica y Emblemas: editor SVG básico con símbolos, geometría, color, ámbito, brillo y animaciones sencillas; el estudio profesional por capas y animación avanzada sigue pendiente.
- Laboratorio energético: controles y visualizaciones conceptuales; no es un simulador físico.
- Sincronización real con la cuenta del propietario: requiere ejecutar la migración en su proyecto Supabase, configurar URL/clave y realizar una prueba en vivo con sus credenciales. El código de integración se incluye, pero la prueba remota no se puede dar por completada desde el ZIP.

## Seguridad y canon

- La clave pública anon/publishable es la única clave que se utiliza en el navegador. Nunca introducir `service_role` o claves secretas en el sitio.
- RLS limita escritura a usuarios de `archive_admins`; los visitantes solo leen registros publicados.
- El contenido nuevo debe clasificarse por estado. Las propuestas no se convierten automáticamente en canon confirmado.
- No se infieren ubicaciones anatómicas ni relaciones energéticas desconocidas.


## Revisión adicional — seguridad y recursos compartidos

- La caché local de fichas privadas se filtra cuando no hay sesión administradora y los registros que dejan de ser públicos se retiran del conjunto sincronizado visible.
- La sesión cerrada vuelve a aplicar las vistas públicas para no dejar expuestas fichas privadas en el mismo navegador.
- Los conflictos universales y de capítulos se excluyen de la publicación masiva hasta que se resuelvan explícitamente.
- Los recursos compartidos admiten edición de metadatos y papelera recuperable mediante la migración universal; el archivo físico permanece en Storage para permitir recuperación.
- La migración amplía la visibilidad y el versionado de metadatos multimedia.
- La guía ampliada y los archivos SQL de configuración se añaden a la caché offline.


### Protección adicional de publicación

- **Regla sustituida en V1.1:** con la cuenta propietaria, los capítulos, apartados y registros editoriales se publican automáticamente al guardarse cuando Supabase está conectado.
- Los visitantes consultan contenido publicado sin iniciar sesión; solo la única cuenta propietaria puede escribir. Los fragmentos de DEVELOPMENT CORE continúan privados.
- Al cerrar sesión, las ediciones de capítulos privadas dejan de aplicarse a la vista pública del mismo navegador; se conservan localmente para el administrador.
- La caché pública descarta apartados que hayan dejado de estar publicados.
- La migración distribuye tombstones de registros base archivados (solo para entradas preexistentes del paquete) para que libros/capítulos/personajes archivados desaparezcan también en otros dispositivos.
- El bucket `archive-media` es público por diseño: la casilla controla la ficha del catálogo, no convierte la URL binaria en privada. No almacenar allí archivos sensibles.


## Auditoría adicional de funcionamiento

- Corregida la prioridad de título y estado de capítulo entre el Editor Universal y el editor dedicado de párrafos, evitando que los metadatos base sobrescriban una edición universal.
- El indicador Supabase diferencia conexión verificada, verificación pendiente, error y sesión administradora.
- Añadidos nombres accesibles y estado `aria-pressed` a los controles de alternancia de configuración.
- Renovada la caché del service worker y añadida la documentación nueva a la lista offline.
- Añadido `VERIFICACION_QA_V1.0.md` con resultados reproducibles y límites explícitos.


## Verificación de cierre del paquete

- 27 destinos de aplicación renderizados sin errores JavaScript en Chromium de pruebas.
- 46 tipos predefinidos en el Editor Universal, además de colecciones personalizadas.
- Exportación e importación JSON comprobadas.
- 15 módulos probados a 390 × 844 px sin desbordamiento horizontal.
- Recursos locales y 54 precargas del service worker comprobados.
- Servidor HTTP local: 12 rutas principales respondieron HTTP 200.
- Supabase probado con cliente simulado; la instalación SQL, RLS, Storage y sincronización real de dos dispositivos siguen requiriendo validación en el proyecto del propietario.
