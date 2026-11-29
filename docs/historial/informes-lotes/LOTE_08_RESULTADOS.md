# AURION V2.0.0 — Lote 08: creación y distribución

**Fecha:** 29 de noviembre de 2026  
**Base:** paquete integrado del Lote 07  
**Departamentos:** Estudio sonoro · Centro bilingüe ES/EN · Centro de publicación

## 1. Estudio sonoro

- Cuatro paisajes sonoros originales generados localmente mediante Web Audio API: Equilibrio, Nebulosa, Archivo y Eclipse.
- Mezclador de tres capas independientes: base armónica, pulso lento y brillo superior.
- Control de volumen con límite de salida del generador, reproducción y detención gradual.
- Guardado, carga y eliminación de presets en el almacenamiento local.
- Previsualización de pistas elegidas desde el dispositivo mediante URL temporal del navegador. El archivo no se copia ni se publica; para conservarlo debe importarse desde Mis archivos.
- No requiere API, cuenta, descarga de pistas ni gasto externo. La reproducción comienza solo tras una acción explícita del usuario.

## 2. Centro bilingüe ES/EN

- Selector de los 100 capítulos y editor paralelo Español/Inglés.
- Texto fuente de solo lectura y campo independiente para título, traducción y notas en inglés.
- Estados independientes: borrador, en revisión y aprobada por el autor.
- Historial de revisiones de traducción y detección de cambios en el texto fuente mediante hash local.
- Las traducciones desactualizadas dejan de contar como aprobadas hasta que se vuelvan a guardar.
- Glosario bilingüe con control de duplicados y exportación CSV.
- Exportación de una traducción individual en Markdown y de la colección en JSON.
- No se ejecuta traducción automática ni se llama a modelos/API. La aprobación de una traducción no cambia el canon o el estado editorial del original.

## 3. Centro de publicación

- Auditoría local de 10 libros, 100 capítulos, navegación de los tres nuevos departamentos, referencias JS/CSS, manifiesto PWA y disponibilidad de Service Worker.
- Checklist del propietario para respaldo, derechos/licencias, privacidad y revisión editorial.
- Registro local de candidatos de publicación con fecha, revisión técnica, cobertura bilingüe y estado.
- Exportación de informe JSON y checklist Markdown para el despliegue manual.
- Se documentan las comprobaciones que requieren hosting HTTPS, Supabase y dispositivos reales.
- No contiene token de GitHub, no sube archivos y no publica de manera automática. El estado «Lista para revisión final» no significa que el sitio esté desplegado.

## 4. Persistencia y seguridad editorial

- Datos Lote 08 guardados en `aurion.lote08.workspace.v1` en el navegador.
- Las traducciones, el glosario, los presets y los registros de versión son espacios auxiliares locales.
- El canon, `data.js`, `editorial.js`, los 10 libros y los 100 capítulos originales no se modifican por este módulo.
- La IA/API continúa desactivada; presupuesto inicial 0 COP.

## 5. Pendiente de la revisión global

- Revisión visual y funcional en el PC del propietario.
- Prueba de reproducción en el navegador y validación de accesibilidad con lector de pantalla.
- Completar traducciones reales de los capítulos (la herramienta no las inventa).
- Seleccionar e importar pistas definitivas con licencias apropiadas.
- Desplegar manualmente en hosting HTTPS y probar el Service Worker offline.
- Validar Supabase, permisos, Storage y sincronización real por separado.

## 6. Resultado de control de calidad

- Suite Node: **117/117 pruebas aprobadas, 0 fallidas**.
- Sintaxis: 35 archivos JavaScript aprobados.
- CSS: 9 hojas de estilo analizadas correctamente.
- HTML: 35 identificadores estáticos sin duplicados.
- Service Worker: 133 recursos referenciados, ninguno ausente.
- HTML local: 35 referencias comprobadas, ninguna ausente.
- La prueba de renderizado automatizado no se completó con fiabilidad; la revisión visual en PC permanece pendiente.
- No se certifica aún producción, hosting externo ni Supabase.

Consulta `LOTE_08_QA.md` para el detalle de alcance, límites y pendientes.
