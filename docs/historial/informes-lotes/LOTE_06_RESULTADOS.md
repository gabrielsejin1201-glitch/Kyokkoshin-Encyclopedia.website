# AURION V2.0.0 — Lote 06: Atlas, laboratorio y reconstrucción

**Fecha:** 29 de noviembre de 2026  
**Base:** proyecto integrado del Lote 05  
**Objetivo:** profundizar tres herramientas interactivas pendientes sin introducir hechos nuevos en el canon.

## 1. Atlas de estructuras

- Nuevo módulo de cartografía espacial con proyección tridimensional interactiva en Canvas 2D.
- Rotación por arrastre, controles de giro, zoom y recentrado.
- Ejes X/Y/Z, coordenadas definidas por el usuario y etiquetas para cada nodo.
- Capas: cosmológica, dimensional, anatómica/energética, cultural/territorial y personalizada.
- Estado individual: propuesta/pendiente o confirmado por el autor.
- Relaciones explícitas entre nodos, con validación de referencias y prevención de autoenlaces.
- Métricas de nodos, relaciones, capas y elementos aún no confirmados.
- Exportación JSON del atlas.
- El espacio inicia vacío: no asigna coordenadas, distancias, escalas o ubicaciones ficticias al universo.
- Esta vista es una proyección espacial 3D dibujada en Canvas; no es un motor WebGL ni un SIG científico con georreferenciación.

## 2. Laboratorio energético avanzado

- Interfaz de experimentación conectada al motor matemático seguro de AURION.
- Catálogo de modelos existente: lineal, armónico, exponencial, logístico, proyectil vertical ideal, enfriamiento, oscilación amortiguada, desintegración ideal, movimiento uniforme y acelerado, onda y crecimiento compuesto, además de ecuación libre.
- Ajuste de parámetros a/b/c/d, ecuación, intervalo, número de muestras y unidades.
- Gráfica local y métricas de mínimo, máximo, promedio, integral aproximada, muestras y cruces por cero.
- Historial de hasta 20 ejecuciones y cadena de hasta 12 pasos.
- Transferencia opcional del último valor Y al parámetro a/b/c/d del siguiente paso; la regla se muestra y queda registrada en la configuración.
- Exportación JSON de experimentos y cadenas.
- Los modelos son idealizados, no mediciones ni leyes universales. Las cadenas son composiciones matemáticas configurables, no acoplamientos físicos validados.
- No se ejecuta JavaScript arbitrario ni se utiliza `eval`.

## 3. Reconstrucción de enfrentamientos

- Constructor de expedientes locales para ordenar un enfrentamiento en fases.
- Cada fase requiere título, orden, participantes y fuente o referencia. Una fase no puede marcarse como confirmada si su fuente sigue pendiente.
- Campos de técnicas/acciones, descripción y consecuencias documentadas.
- Estados separados: propuesta/por verificar y confirmado por el autor.
- Prevención de órdenes duplicados y validación de datos obligatorios.
- Vista secuencial, mapa de presencia de participantes por fase y archivo de reconstrucciones.
- Resumen de fases confirmadas/pendientes y participantes registrados.
- Exportación JSON de cada expediente.
- No se autocompletan técnicas, movimientos, posiciones tácticas ni desenlaces. El mapa indica presencia documental, no posiciones físicas.
- Los expedientes comienzan como propuestas y no escriben en los libros ni en los registros de canon.

## 4. Persistencia, privacidad y coste

- Los espacios del Lote 06 se guardan en el almacenamiento local del navegador.
- No se envían nodos, experimentos ni reconstrucciones a Supabase.
- No se transmiten archivos ni se llama a un proveedor de IA.
- No se modifican los diez libros, los cien capítulos ni el canon.
- La IA generativa conserva las banderas y presupuesto configurados en cero COP.

## 5. QA

- Pruebas automatizadas acumuladas: **102/102 aprobadas** con `node --test tests/*.test.js`.
- Se añadieron pruebas para validación de nodos y relaciones, proyección espacial, métricas del atlas, fases de enfrentamiento, orden y resumen de reconstrucciones y límites no canónicos.
- Sintaxis: 31 archivos JavaScript sin errores; 7 hojas CSS válidas; 35 IDs HTML sin duplicados.
- Service Worker: 127 recursos referenciados, ninguno faltante.
- Sintaxis JavaScript verificada con `node --check`.
- CSS e integración estática revisados.
- Service Worker actualizado con los nuevos recursos y caché `aurion-archive-v200-lote06-20261129a`.
- El entorno de construcción no certifica la interacción visual en todos los navegadores, escalas de pantalla ni dispositivos; se requiere revisión del propietario en PC.
- No se probó sincronización remota, porque los nuevos datos son locales por diseño.

**Resultado:** Lote 06 integrado sobre el Lote 05. Se amplían cartografía, experimentación y documentación de enfrentamientos sin alterar el canon ni activar gasto de IA.
