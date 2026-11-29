# AURION V2.0.0 — Lote 05: Laboratorio de sistemas

**Fecha:** 29 de noviembre de 2026  
**Base:** compilación integrada del Lote 04  
**Objetivo:** ampliar tres capacidades pendientes: inspección 3D WebGL, búsqueda local enriquecida con OCR opcional y diagnóstico técnico del entorno.

## 1. Forja tridimensional WebGL

- Nuevo visor WebGL 1.0 integrado en la navegación principal.
- Importa archivos OBJ y STL locales, con límite de 40 MB por archivo y límite de 180.000 triángulos para proteger memoria y rendimiento.
- OBJ: lectura de vértices, caras trianguladas, polígonos triangulados por abanico e índices negativos.
- STL: lectura binaria y ASCII.
- Centrado y normalización de geometría para su visualización.
- Cálculo de normales por cara, iluminación básica y renderizado de triángulos.
- Controles de rotación por puntero, teclado, zoom por rueda, recentrado y modo de aristas.
- El archivo permanece en memoria durante la sesión; no se sube a Supabase ni se incorpora automáticamente a la biblioteca.
- GLB/GLTF, FBX, USDZ, texturas PBR, esqueletos, animaciones y VR no forman parte de este visor.

## 2. Búsqueda local enriquecida y OCR

- Índice transversal de libros, capítulos, personajes y entradas disponibles en la base de conocimiento local.
- Puntuación ponderada por coincidencias en título, contenido y metadatos.
- Expansión de términos relacionados en español para mejorar la recuperación léxica.
- Filtros `type:`, `status:`, `book:` y `tag:`.
- Búsqueda de frases entre comillas.
- Resultados ordenados por relevancia local; no se generan respuestas ni inferencias de canon.
- OCR opcional de imágenes mediante Tesseract.js. El motor se descarga únicamente cuando el usuario pulsa la acción de OCR; el reconocimiento se ejecuta en el navegador. La primera descarga necesita internet y trae el modelo español.
- El texto OCR se presenta como borrador para revisar y puede enviarse al buscador; no se incorpora a libros automáticamente.
- No es una búsqueda vectorial basada en embeddings ni un servicio de IA generativa.

## 3. Control técnico / QA local

- Nuevo panel de diagnóstico con conteo de libros, capítulos y personajes.
- Detección de IDs de capítulo duplicados.
- Estado de la interfaz, soporte de Service Worker y contexto seguro.
- Estado de conexión Supabase y sesión administradora, si el puente está disponible.
- Aviso explícito de presupuesto IA 0 COP por defecto.
- Exportación JSON del diagnóstico.
- No exporta claves, tokens, contraseñas, prompts ni contenido privado.
- No sustituye las pruebas automatizadas Node, las pruebas visuales ni la verificación del backend en producción.
- Enlace directo al DEVELOPMENT CORE existente.

## 4. Diseño y experiencia

- Nuevo espacio visual con tres instrumentos y descripciones específicas.
- Transiciones suaves y controles adaptables; respeta `prefers-reduced-motion`.
- Interfaz responsiva para pantallas estrechas; la inspección de modelos se recomienda en PC.
- El visor y el motor de búsqueda trabajan localmente. OCR descarga un motor abierto bajo acción expresa del usuario.

## 5. Canon, privacidad y coste

- No se modificó ningún capítulo, personaje ni hecho del canon de Kyokkōshin.
- La búsqueda solo recupera registros; no establece que una afirmación sea verdadera.
- Los archivos 3D se procesan en memoria y no se transmiten.
- OCR funciona localmente después de descargar el motor/modelo; no envía la imagen a un proveedor externo.
- No se añadió una API pagada ni se activó la IA generativa.
- Presupuesto de IA externa: **0 COP**.

## 6. QA

- Pruebas automatizadas: **95/95 aprobadas** con `node --test tests/*.test.js`.
- Se añadieron pruebas para búsqueda filtrada/frases, parser OBJ, parser STL binario, buffers de malla, diagnóstico sin navegador y carga explícita de OCR.
- `node --check` sin errores en scripts JavaScript.
- CSS procesado estáticamente sin errores.
- Recursos locales referenciados desde HTML y Service Worker comprobados.
- El entorno de construcción no certifica la interacción WebGL en todos los drivers; se requiere prueba visual en el PC del propietario.
- OCR requiere internet para la primera descarga y se debe probar en el navegador objetivo.
- Supabase y el proveedor IA no se conectaron ni se probaron en producción.

**Resultado:** Lote 05 integrado sobre el Lote 04. Se amplían las herramientas 3D, recuperación de información y diagnóstico sin modificar los datos editoriales ni el presupuesto de IA.
