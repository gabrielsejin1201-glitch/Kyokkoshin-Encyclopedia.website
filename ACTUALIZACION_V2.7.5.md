# AURION V2.7.5 — Exploración ampliada y Atlas anatómico

## Qué cambia

- **Atlas anatómico monocromático:** seis sistemas (óseo, muscular, nervioso, circulatorio, respiratorio y digestivo), fichas didácticas ampliadas e ilustraciones vectoriales de mayor detalle.
- **Visor por capas:** controles de rotación horizontal e inclinación, vistas frontal/lateral/posterior y activación independiente de cada sistema. Es una representación vectorial con perspectiva, no una malla médica tridimensional ni una herramienta diagnóstica.
- **Red de interconexiones:** mapa vectorial seleccionable, filtros por tipo, buscador y listado completo de nodos con apertura de expedientes. Las menciones se distinguen de las relaciones canónicas explícitas.
- **Cronología:** filtros por categoría y estado, búsqueda por texto y personajes mencionados. Mantiene el orden documental cuando no existen fechas exactas confirmadas.
- **Cosmología interactiva:** mapa conceptual del origen, los siete dioses primordiales, el universo, la materia, entidades, dimensiones, regiones, estructuras y el vacío absoluto. Los aspectos no definidos se marcan como pendientes.
- **Buscador avanzado:** índice transversal, búsqueda sin distinción de tildes, filtros por tipo, libro y estado, y resultados relacionados.
- **Comparador:** comparación lado a lado de dos a cuatro expedientes del mismo tipo: personajes, habilidades, acontecimientos, libros, capítulos o armas y equipo. Los campos sin información se identifican como no registrados.

## Diseño y compatibilidad

La interfaz general conserva sus colores y estilos. La escala de grises se aplica solo al interior del Atlas anatómico. La actualización no modifica los diez libros ni los cien capítulos, no agrega hechos al canon y no incorpora servicios de IA.

No requiere migraciones SQL nuevas. La sincronización ya configurada permanece como estaba.

## Instalación

1. Descomprime este parche en la raíz del repositorio, al mismo nivel que `index.html`.
2. Reemplaza únicamente los archivos incluidos, conservando una copia local de los archivos que ya tengas.
3. Sube los cambios a la rama `main` y espera la publicación de GitHub Pages.
4. Abre el sitio y recarga con `Ctrl + F5`. Si permanece una versión anterior, cierra la pestaña instalada y vuelve a abrirla para renovar la caché.

El parche se construyó sobre el último paquete V2.5V y los parches incrementales disponibles en los archivos de trabajo. Si tu repositorio contiene modificaciones propias posteriores, compara `app.js`, `index.html` y `sw.js` antes de sobrescribirlos.
