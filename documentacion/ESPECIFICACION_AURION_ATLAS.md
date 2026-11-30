# AURION — Especificación del Atlas Anatómico 3D

## 1. Objetivo
Crear un atlas humano 3D interactivo, con capas anatómicas independientes y una simulación ficticia de energía sobrecargada. El usuario debe poder inspeccionar el cuerpo, activar/desactivar capas y ejecutar la simulación sin afectar el resto del sitio.

## 2. Composición del modelo

### A. Sistema óseo
- Esqueleto completo como capa independiente.
- Visibilidad independiente.
- Material claro y neutro, con contornos/realce al seleccionar estructuras.
- Debe permitir rotación, zoom y selección de regiones cuando se incorporen identificadores anatómicos.

### B. Sistema muscular
- Musculatura completa como capa independiente.
- Visibilidad independiente.
- Material rojo anatómico sobrio.
- Debe poder mostrarse junto al esqueleto para comparar inserciones y volumen corporal.

### C. Sistema nervioso
- Encéfalo, médula espinal y nervios periféricos como capa independiente, según lo que realmente esté modelado en la fuente.
- Visibilidad independiente.
- Material amarillo/dorado luminoso, sin ocultar por completo las otras capas.

### D. Esencia del alma (elemento ficticio AURION)
- No forma parte de la anatomía original de Z-Anatomy.
- Núcleo ubicado en el centro del abdomen, ligeramente por debajo del ombligo.
- Representación de fuego/energía: núcleo brillante, lenguas de llama suaves, partículas y halo.
- Debe existir como objeto/capa independiente para poder animarse, ocultarse y regular su intensidad.
- Su luz puede iluminar sutilmente los tejidos cercanos.

## 3. Controles del atlas
- Botón o interruptor independiente para Sistema óseo.
- Botón o interruptor independiente para Sistema muscular.
- Botón o interruptor independiente para Sistema nervioso.
- Botón o interruptor independiente para Esencia del alma.
- `Mostrar todo` y `Ocultar todo`.
- `Restablecer cámara`.
- Rotación orbital, zoom y desplazamiento controlados.
- La interfaz debe funcionar en escritorio y móvil; en móvil priorizar controles táctiles y limitar efectos costosos.

## 4. Simulación de energía — disponible en ambas vistas
Añadir un botón visible `Simulación de energía` en ambas vistas del atlas que utilicen este cuerpo. La simulación es una secuencia visual ficticia y reversible.

### Fases
1. **Reposo:** cuerpo estable; esencia del alma encendida tenuemente.
2. **Activación:** el núcleo abdominal aumenta su brillo y aparecen partículas.
3. **Sobrecarga:** pulsos luminosos recorren el cuerpo desde el núcleo.
4. **Impactos energéticos:** las regiones alcanzadas muestran destellos, ondas, vibración controlada y cambios de material.
5. **Pérdida de control:** pulsos irregulares, parpadeo, distorsión y respuesta visual progresivamente inestable.
6. **Fragmentación fantástica:** las zonas afectadas se descomponen en partículas/luz y se ocultan temporalmente. Sin sangre, heridas ni representación anatómica gráfica.
7. **Final:** pausa en el estado final y opción de reiniciar.

### Controles de simulación
- `Iniciar` / `Pausar`.
- `Reiniciar` para recuperar el cuerpo completo.
- Intensidad regulable (por ejemplo, 0–100%).
- Velocidad regulable.
- Efectos visuales activables/desactivables para equipos modestos.
- La simulación no debe ejecutarse automáticamente al abrir el atlas.
- Al salir de la vista, detener la animación y liberar recursos si ya no se necesitan.

### Comportamiento
- La energía nace visualmente en la esencia abdominal.
- Los pulsos se propagan hacia otras regiones.
- Las zonas impactadas reaccionan por separado, con progresión configurable.
- La fragmentación es una metáfora visual de pérdida de estabilidad, no una simulación médica.
- Reiniciar debe restaurar visibilidad, materiales, transformaciones y partículas a su estado inicial.

## 5. Organización técnica sugerida

```text
AURION-Atlas/
  models/
    skeleton.glb
    muscles.glb
    nervous-system.glb
  effects/
    soul-flame.js
    energy-overload.js
  atlas/
    atlas-controller.js
    anatomy-layers.js
    simulation-controls.js
```

Los nombres anteriores son nombres de salida sugeridos; no están incluidos como modelos GLB terminados en este paquete.

### Flujo de preparación
1. Abrir `Startup.blend` en Blender.
2. Inspeccionar colecciones/objetos y confirmar qué estructuras contiene realmente.
3. Separar mallas por sistema sin duplicar innecesariamente geometría.
4. Revisar nombres, pivotes, escala, normales y materiales.
5. Exportar a GLB por capa.
6. Optimizar geometría, texturas y tamaño; probar carga progresiva.
7. Implementar las capas en el visor Three.js existente de AURION usando GLTFLoader.
8. Añadir la llama procedural y la simulación como objetos/efectos independientes.

## 6. Integración con AURION existente
- Mantener autenticación, Supabase, permisos, políticas RLS, tablas, almacenamiento y sincronización existentes sin cambios.
- No ejecutar migraciones ni modificar el esquema de base de datos para añadir el atlas.
- Reutilizar el visor Three.js ya previsto por AURION cuando sea posible.
- Evitar dos funciones globales distintas que se sobrescriban para renderizar el atlas.
- Cargar el módulo del atlas de forma explícita y comprobar que la ruta `body-atlas` llama al renderer correcto.
- Actualizar la lista de caché del service worker cuando se incorporen archivos nuevos.
- Cargar modelos de forma diferida al entrar al atlas; mostrar estado de carga y error recuperable.
- Respetar `prefers-reduced-motion` y ofrecer modo de efectos reducidos.

## 7. Rendimiento y calidad
- No cargar las tres capas completas si están ocultas, salvo que la estrategia de memoria lo justifique.
- Preferir GLB comprimidos y geometría optimizada.
- Limitar partículas, postprocesado y luces dinámicas en dispositivos modestos.
- Pausar `requestAnimationFrame` cuando la pestaña no esté visible.
- Comprobar memoria GPU y liberar geometrías, materiales y texturas al desmontar la vista.
- Mantener controles de cámara accesibles y una alternativa sin efectos intensivos.

## 8. Criterios de aceptación
- Las cuatro capas se pueden activar y desactivar independientemente.
- La llama aparece en el centro del abdomen y no está fusionada con las mallas anatómicas.
- La simulación está disponible en ambas vistas solicitadas.
- Iniciar, pausar y reiniciar funcionan repetidamente sin acumular efectos ni dejar el cuerpo alterado.
- La progresión va del núcleo abdominal a las zonas afectadas.
- El final muestra fragmentación luminosa no gráfica.
- Salir y volver al atlas no duplica renderers ni animaciones.
- El sitio conserva intactos login, datos, permisos y funciones existentes.

## 9. Límites de este paquete
Este paquete contiene el archivo fuente de Blender y esta especificación. No contiene todavía los GLB separados, ni una integración desplegada en GitHub Pages. Esos pasos requieren procesar el `.blend` en Blender y después integrar/probar los archivos exportados en el repositorio AURION.
