# AURION V2.0.0 — Lote 07: Relaciones, retos y formación

**Fecha:** 29 de noviembre de 2026  
**Base:** proyecto integrado del Lote 06  
**Objetivo:** ampliar tres espacios de exploración con información trazable, actividades didácticas y progreso local.

## 1. Genealogía y matriz de relaciones

- Importación opcional de personajes ya existentes en `ARCHIVE_DATA`.
- La importación crea nodos con sus identificadores y nombres actuales; no inventa ni precarga relaciones.
- Registro de relaciones tipificadas: familiar, mentoría, alianza, rivalidad, romántica, creación/origen, administración/protección y otra.
- Dirección explícita: direccional o mutua.
- Estados separados: propuesta/pendiente y confirmada por el autor.
- Cada vínculo requiere una fuente o justificación. No puede marcarse como confirmado si la fuente está pendiente.
- Prevención de autoenlaces y duplicados del mismo tipo entre el mismo par.
- Grafo visual SVG, matriz origen/destino, filtro por nombre y listado con procedencia.
- Exportación JSON.
- Los vínculos se guardan en un espacio local independiente; no se escriben en las fichas de personajes ni en el canon.

## 2. EQUILIBRIUM: ENERGY PROTOCOL — circuito de desafíos

- Ocho desafíos originales de álgebra, vectores, patrones, modelos, probabilidad, funciones, oscilaciones y lógica.
- Opciones de respuesta, pistas bajo demanda y explicación después del intento.
- Progreso de retos superados, intentos y pistas utilizadas.
- Estados de superación conservados localmente.
- Los ejercicios son actividades didácticas generales; no añaden leyes, técnicas o reglas al sistema de poderes de Kyokkōshin.

## 3. Academia del Archivo

- Seis tutoriales breves: recorrido inicial, investigación y evidencias, atlas, laboratorio energético, reconstrucción de enfrentamientos y biblioteca multimedia.
- Cada tutorial incluye nivel, duración aproximada, descripción y pasos concretos.
- Seguimiento de tutoriales completados.
- Cinco logros locales calculados desde la actividad: primer aprendizaje, cartógrafo, tejedor de vínculos, operador inicial y dominio del circuito.
- Panel de progreso con tutoriales, desafíos, relaciones y logros.
- No hay recompensas de pago ni integración de publicidad.

## 4. Persistencia, privacidad y canon

- El progreso se guarda bajo la clave local `aurion.lote07.workspace.v1`.
- No se transmiten datos a Supabase ni a proveedores externos.
- No se modifica el canon, los libros, los capítulos ni las fichas originales.
- Las relaciones nuevas permanecen como propuesta hasta que el autor las revise; el estado de confirmación es una anotación del espacio de trabajo, no una publicación canónica.
- No se realizan llamadas de IA ni se altera el presupuesto de 0 COP.

## 5. QA

- Suite automatizada acumulada: **109/109 aprobadas** con `node --test tests/*.test.js`.
- Se añadieron pruebas para rutas, validación de relaciones, procedencia, duplicados, desafíos y tutoriales.
- Sintaxis: 33 archivos JavaScript válidos; 8 hojas CSS válidas; 35 IDs HTML sin duplicados; 133 referencias locales del Service Worker sin faltantes.
- Sintaxis JavaScript verificada con `node --check`.
- CSS revisado mediante PostCSS.
- Service Worker actualizado a `aurion-archive-v200-lote07-20261129a`.
- La prueba visual en el equipo del propietario sigue pendiente.
- No se certifica sincronización remota porque los datos del Lote 07 son locales por diseño.

**Resultado:** Lote 07 integrado sobre el Lote 06. La plataforma añade herramientas para construir relaciones verificables, practicar conceptos y aprender a usar sus módulos sin inventar hechos del universo.
