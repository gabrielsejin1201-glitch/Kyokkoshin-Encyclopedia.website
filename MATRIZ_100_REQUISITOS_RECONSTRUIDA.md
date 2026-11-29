# Matriz de 100 requisitos reconstruida — referencia de proyecto

**Naturaleza:** reconstrucción estructurada a partir de las decisiones y selecciones que constan en el contexto del proyecto y sus documentos. **No es la transcripción literal de las 100 preguntas originales.** Se incorpora para trazabilidad mientras no esté disponible el archivo fuente.

Cada punto expresa un requisito o decisión funcional conservada. El estado vigente de implementación se encuentra en `README.md`, `PENDIENTES.md` y `AURION_V2.5V_QA.md`.

## I · Gestión y edición

001. Editor por bloques y documento completo, con cambio entre ambas vistas.
002. Crear, editar, archivar, restaurar, duplicar y reordenar libros/capítulos/partes cuando se habilite edición editorial.
003. Importar TXT, Markdown y JSON; los formatos DOCX/PDF requieren conversor compatible.
004. Formato enriquecido con encabezados, listas, tablas, imágenes, citas y notas.
005. Guardado local, guardado manual, autosave, historial y snapshots.
006. Comparación de versiones y restauración sin sobrescritura silenciosa.
007. Papelera recuperable con confirmación de borrado.
008. Campos y tablas personalizadas con validación básica.
009. Lectura continua o estructurada y versiones breves/largas cuando existan.
010. Publicación compartida solo mediante acción expresa de la cuenta propietaria.

## II · Multimedia y recursos

011. Carga de imágenes/archivos desde el selector del dispositivo.
012. Zona de arrastrar y soltar en biblioteca de recursos.
013. Biblioteca organizada por personaje, arma, capítulo, tema y evento.
014. Metadatos de autor, origen, licencia, fecha y destino.
015. Galerías en cuadrícula y visor ampliado.
016. Vista previa y descarga de recursos locales.
017. Reutilización de recursos en distintos expedientes mediante referencias.
018. Audio opcional y efectos de interfaz configurables, desactivados por defecto.
019. Vídeo con controles de reproducción cuando exista archivo compatible.
020. Museo virtual con colecciones y recorridos; modelos 3D externos quedan sujetos a archivos fuente.

## III · Enciclopedia y archivo

021. Mantener diez libros y cien capítulos con identificadores estables.
022. Capítulos independientes y referencias cruzadas entre libros.
023. Guía editorial de 15–20 párrafos sustanciales, sin relleno obligatorio.
024. Expedientes de personajes, habilidades, armas, dimensiones, fenómenos y organizaciones.
025. Estados separados: Confirmado, Pendiente, Propuesta, Interpretativo, Histórico y Descartado.
026. Glosario y terminología con búsqueda transversal.
027. Bibliografía, fuentes, evidencia y notas de procedencia.
028. Expedientes históricos, científicos, clasificados y de investigación.
029. Cronología independiente conectada a personajes y acontecimientos.
030. Exportación por capítulo, libro o índice general.

## IV · Exploración y navegación

031. Búsqueda global por títulos, texto, alias, tags e identificadores.
032. Filtros por tipo, estado, libro y capítulo.
033. Grafo de relaciones con navegación a expedientes.
034. Árboles y rutas guiadas de investigación.
035. Cronología personal, cosmológica, histórica y de civilizaciones.
036. Tarjetas y vistas contextuales para registros relacionados.
037. Favoritos e historial de lectura locales.
038. Comparador de dos a cuatro registros.
039. Atajos y panel de comandos para navegación.
040. Índice global que integra contenido base, expedientes locales, fuentes y relaciones.

## V · Diseño y personalización

041. Identidad monocromática futurista con acentos contextuales.
042. Temas oscuros, claros y perfiles visuales.
043. Paneles y ventanas flotantes con control de escritorio.
044. Barra lateral plegable con botón persistente de restauración.
045. Panel contextual con secciones de referencias, relaciones y datos.
046. Ajustes locales de tipografía, tamaño y ancho de lectura.
047. Perfiles de lectura, investigación, presentación y concentración.
048. Movimiento y efectos ajustables para rendimiento.
049. Sonido por secciones con volumen separado y apagado inicial.
050. Diseño adaptable a escritorio, tableta y móvil; accesibilidad requiere certificación de dispositivos.

## VI · Almacenamiento y seguridad

051. Persistencia local con almacenamiento adecuado a estructuras y archivos.
052. Respaldos JSON de la aplicación y espacios de trabajo V2.
053. Importación y restauración desde copias válidas.
054. Historial de versiones y snapshots locales.
055. Borradores y preferencias personales conservados localmente.
056. Proyecto Supabase opcional para contenido compartido.
057. Cuenta propietaria única y lectura pública anónima mediante RLS.
058. Cola de publicaciones locales y reintento manual con cuenta propietaria.
059. Medios públicos separados de bucket privado para archivos privados.
060. Conflictos remotos detectados en relaciones/fuentes sin pisar borradores locales más recientes.

## VII · Centro de investigación

061. Crear proyectos con objetivo, pregunta, estado y categoría.
062. Crear expedientes científicos, históricos, experimentales y clasificados.
063. Crear hipótesis separadas de resultados confirmados.
064. Crear experimentos con método, participantes y resultados.
065. Guardar fuentes y referencias para cada investigación.
066. Comparar hipótesis y conservar múltiples interpretaciones.
067. Exportar investigaciones en JSON.
068. Vincular investigaciones con personajes, fenómenos y capítulos.
069. Usar panel de actividad y diagnóstico de investigación.
070. Conservar borradores locales hasta publicación expresa.

## VIII · Asistentes de IA

071. Asistente editorial separado de la enciclopedia y la investigación.
072. Modo editorial para claridad, ortografía y estructura.
073. Modo enciclopédico para cotejo con el contexto del Archivo.
074. Modo investigación para preguntas, fuentes y evidencia.
075. Preanálisis local de repeticiones literales.
076. Coincidencias léxicas con expedientes relacionados.
077. Contexto de canon con estados y límites explícitos.
078. Revisión semántica externa por Edge Function con consentimiento.
079. Historial y propuestas que no se aplican automáticamente.
080. El autor conserva aprobación, edición y publicación final.

## IX · Atlas y laboratorio

081. Atlas con capas de cosmología y dimensiones.
082. Fichas de cuerpos celestes, lugares, territorios y fenómenos.
083. Fichas de especies, ecosistemas y biología.
084. Capas de cultura, tecnología y arquitectura.
085. Campos de región, coordenadas y fuentes cuando estén establecidas.
086. Controles de simulación energética exploratoria.
087. Calculadora matemática con parser limitado y seguro.
088. Escenarios temporales hipotéticos separados de cronología confirmada.
089. Comparación y exportación de registros del atlas.
090. Los modelos 3D científicos y VR requieren modelos/datos externos y no se simulan como reales.

## X · Civilizaciones, administración y Development Core

091. Fichas de civilizaciones con gobierno, lengua, linajes, ciudades y economía.
092. Campos culturales para artes, costumbres, arquitectura y vida cotidiana.
093. Comparación de hasta cuatro civilizaciones.
094. Organizaciones, instituciones y genealogías como tipos de expediente.
095. Diez departamentos administrativos conectados a módulos del Archivo.
096. Diagnóstico de estructura, almacenamiento, enlaces y disponibilidad local.
097. Development Core con editor HTML/CSS/JS/JSON/SQL/Python.
098. Terminal restringida y vista previa aislada.
099. Parches exportables y despliegue manual, sin modificar producción directamente.
100. Integraciones GitHub/API sujetas a permisos, configuración y secretos seguros.

## Criterio de fidelidad

Cuando un requisito depende de servicios externos o recursos no disponibles, se conserva su interfaz y especificación y se marca la dependencia; no se simula conexión real. Los contenidos de los diez libros siguen bajo autoría del creador. Las propuestas de lore se mantienen separadas del canon confirmado.