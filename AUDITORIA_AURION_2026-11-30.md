# AURION — Auditoría funcional y plan de ampliación

**Fecha de revisión:** 30 de noviembre de 2026  
**Alcance:** revisión estática del repositorio y del orden de carga de la aplicación. No equivale a una prueba completa en navegador ni a una comprobación de Supabase.

## Resultado ejecutivo

AURION ya dispone de varios módulos funcionales y de una base amplia. El trabajo pendiente no consiste en empezar desde cero: consiste en resolver solapamientos, terminar conexiones y diferenciar con claridad funciones reales, prototipos visuales y tareas que necesitan una validación externa.

## Estado por área

| Área | Estado observado en código | Pendiente principal |
|---|---|---|
| Atlas anatómico | Implementado parcialmente. El visor activo usa WebGL propio y una malla local JSON; hay un atlas Three.js alternativo y una extensión de catálogo que no están conectados a la vista activa. | Unificar el recorrido de consulta, cargar GLB de forma selectiva, ampliar fichas y separar la anatomía del modelo energético ficticio. |
| Atlas cosmológico | Implementado. Existe una cartografía conceptual con inspector y estados documentales. | Añadir controles de exploración visual sin inventar escalas físicas ni completar datos pendientes del canon. |
| Red de interconexiones | Parcialmente implementada. La extensión V2.7.5 recopila libros, capítulos, personajes, habilidades y registros; dibuja nodos y relaciones con filtros. | Consolidar tipos de relación, procedencia y enlaces bidireccionales; revisar límites de nodos y evitar duplicidad con el grafo legado. |
| Simuladores científicos | Hay herramientas activas: controles de parámetros, calculadora segura y escenarios temporales. También existe un motor matemático reutilizable y un laboratorio avanzado con presets, series, historial y comparación. | Unificar entradas e historial; añadir validación, unidades y exportación consistente en una sola experiencia. |
| Centro experimental | Parcialmente implementado en Estudio Avanzado: investigación, evidencias, atlas, laboratorio, exposiciones y registros locales. | Mejorar la interoperabilidad entre módulos y documentar las funciones que todavía son prototipos. |
| Editor y biblioteca | Existen editor universal, archivos locales, biblioteca multimedia, respaldo y mecanismos de sincronización opcional. | Completar pruebas manuales de recuperación, permisos, sincronización entre dispositivos y licencias de recursos. |
| Supabase y publicación | Hay código de conexión y migraciones. La presencia del código no prueba que las políticas, usuario propietario, Storage o hosting estén verificados en la cuenta real. | Confirmación manual desde la cuenta propietaria y pruebas con una sesión visitante. |
| IA | Los archivos de soporte aparecen en el proyecto, pero la integración externa se mantiene fuera de esta fase. | No ampliar ni habilitar IA hasta completar los demás módulos y aprobar sus condiciones por separado. |

## Hallazgos de integración

- La ruta `body-atlas` usa `ArchiveUniversal.renderBodyAtlas`. Los scripts cargados sucesivamente reemplazan esa función; el visor WebGL de `aurion-3d-model.js` es el último renderer activo.
- Los GLB del Release no se cargaban en ese visor. El enlace de descarga no es un cargador GLB. La ampliación actual añade un visor separado y bajo demanda para no descargar automáticamente el archivo nervioso de gran tamaño.
- El catálogo anatómico Three.js alternativo y su complemento esperan selectores y estructura DOM distintos a los del visor activo. No deben activarse sin adaptación.
- La página cosmológica ya recibe una extensión de mapa/inspector desde `aurion-v275.js`. La nueva ampliación se inserta después de ese mapa cuando está disponible.
- El motor de simulación y el grafo de relaciones ya existen en módulos diferentes. Se ampliarán por integración antes de duplicarlos.
- El Service Worker mantiene una lista explícita de recursos. Cada módulo nuevo debe incorporarse a esa lista y requiere una nueva clave de caché.

## Primera tanda preparada (pendiente de integrar en el repositorio)

### 1. Laboratorio anatómico
- Índice interactivo de sistemas, órganos, tejidos y recorridos fisiológicos.
- Fichas de consulta ampliadas, con componentes y función general.
- Panel independiente de esencia del alma, núcleo energético y flujo de energía, marcado explícitamente como concepto ficticio de AURION.
- Visor adicional de modelos GLB del Release. Cada archivo se solicita mediante acción del usuario; el modelo nervioso no se precarga.
- Los bloques informativos principales de esta ampliación son cuadrados. La sección de criterios del final de la página conserva su formato rectangular.

### 2. Simulador cosmológico
- Exploración interactiva de los nueve registros cosmológicos ya definidos.
- Estados Confirmado, En desarrollo y Pendiente conservados.
- Controles de escala visual y visibilidad de nodos/conexiones; no son parámetros físicos.
- Índice cuadrado de expedientes y siete conceptos primordiales.
- Se conserva la advertencia de que el mapa no es astronómico ni está a escala física.

## Estado de entrega y validaciones

- Los dos módulos y sus estilos están preparados en el paquete de entrega.
- No se pudieron escribir en GitHub: la integración devolvió un error HTTP 403 (Resource not accessible by integration). Por tanto, todavía no existe un commit ni una publicación de estos cambios.

## Validaciones y límites

- Se revisó el orden de carga, los selectores activos y las rutas de los recursos del Release.
- Los archivos nuevos pasan comprobación sintáctica local de JavaScript. La importación dinámica de Three.js se ejecuta solo cuando se solicita abrir un GLB.
- No se afirma que el visor GLB haya sido validado en todos los navegadores: la carga depende de red, CORS, memoria disponible y del propio archivo.
- El modelo Nervous.glb es de aproximadamente 84,6 MB; se recomienda cargarlo solo cuando sea necesario.
- No se modificaron datos del canon, esquemas SQL ni políticas de seguridad.
- Los bloques decorativos de relleno del final de otras páginas no se alteran con reglas globales. Los estilos cuadrados quedan limitados a los componentes informativos de estos módulos.

## Siguiente tanda (dos módulos)

1. **Motor de relaciones:** unificar vínculos, tipos, procedencia, validación y navegación entre registros.
2. **Centro experimental:** unificar los simuladores y laboratorios actuales, historial, comparación, exportación y registro de supuestos.

Después se realizará integración general, pruebas de rendimiento, accesibilidad, seguridad y uso móvil. La IA permanece como última fase.
