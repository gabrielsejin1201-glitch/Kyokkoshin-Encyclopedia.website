# AURION V2.0.0 — Resultados del Lote 01

Fecha: 28 de noviembre de 2026  
Build: `v200-batch1-20261128d`  
Ámbito: Centro de investigación, Atlas universal, Civilizaciones y culturas.

## Resumen

Se ampliaron tres departamentos sobre la estructura existente. No se reemplazaron los espacios de trabajo locales ni se introdujo contenido narrativo como canon. Los nuevos registros conservan estados editoriales y procedencia.

## Cambios implementados

### 1. Centro de investigación
- Nuevo registro de afirmaciones, hipótesis, preguntas, interpretaciones y predicciones.
- Vinculación explícita entre afirmaciones, evidencias y proyectos de investigación.
- Metadatos ampliados de evidencia: autor, institución, fecha, cita, limitaciones y método.
- Matriz de balance: cuenta como apoyo o contradicción únicamente la evidencia que el propietario haya marcado como `Verificada`.
- Estados de afirmación con historial de actualización en auditoría local.
- Exportación separada de afirmaciones y evidencias.

### 2. Atlas universal
- Jerarquía de registros mediante `parentId`.
- Validación de coordenadas, intervalos temporales, contenedores inexistentes y ciclos.
- Filtros por texto, capa y rango temporal, con soporte para años negativos.
- Métricas de registros, geolocalización, capas y jerarquías.
- Vista de jerarquía y exportación JSON/GeoJSON.
- La vista 3D sigue siendo conceptual; no es GIS ni modelo astronómico a escala.

### 3. Civilizaciones y culturas
- Expediente ampliado con campos de territorio, periodo, lengua, familia lingüística, escritura, gobierno, estructura social, demografía, cultura, creencias, economía, comercio, linajes, ciudades, arquitectura, artes, gastronomía, tecnología, educación, defensa, diplomacia, calendario y fuente.
- Indicador de cobertura documental de 22 campos.
- Búsqueda local y comparación de hasta cuatro fichas.
- El indicador mide campos rellenados, no veracidad, calidad ni aprobación canónica.

## Integridad y compatibilidad

- Los expedientes previos de `archive-v2-workspace-v1` conservan su estructura; los nuevos campos son aditivos.
- El espacio de trabajo de AURION Studio añade `claims`; si un navegador conserva una versión anterior del estado, el módulo usa una lista vacía hasta que se creen afirmaciones.
- No se activa Supabase ni se envían datos a servicios externos.
- Las llamadas pagadas de IA continúan bloqueadas con presupuesto de 0 COP.
- La interfaz y los motores locales siguen cargándose desde los recursos locales.

## Pruebas

- `node --test tests/*.test.js`: **58 aprobadas, 0 fallidas**.
- `node -c aurion-advanced.js`: correcto.
- `node -c aurion-engines.js`: correcto.
- Pruebas nuevas: balance de evidencia verificada, validación temporal/jerárquica del Atlas, detección de huérfanos, años negativos, completitud civilizatoria y comparación de fichas.
- Pruebas estáticas: los recursos locales referenciados existen y la caché PWA apunta a la nueva build.

## Límite de validación

La prueba de navegador automatizada con Chromium no pudo ejecutarse: el entorno bloqueó tanto `http://127.0.0.1` como `file://` con `ERR_BLOCKED_BY_ADMINISTRATOR`. Por tanto, no se declara superada la comprobación visual interactiva en navegador. Debe probarse al abrir AURION localmente en el PC del propietario.

## Pendiente para este lote

- Confirmar visualmente en PC que el cambio entre pestañas y los formularios funcionan con el navegador objetivo.
- Probar creación real de una afirmación y dos evidencias, una de apoyo y otra contradictoria.
- Probar la creación de una jerarquía Atlas y un intervalo temporal.
- Probar la comparación de dos a cuatro fichas culturales.
- Mantener las propuestas culturales sin convertirlas en canon confirmado.
