# Guía de inicio — Archivo del Equilibrio V2.0.0

## Abrir la aplicación

1. Extrae el ZIP completo en una carpeta normal. No abras `index.html` directamente.
2. En Windows, ejecuta `iniciar-local.bat`.
3. Mantén abierta la ventana negra del servidor. El navegador abrirá `http://127.0.0.1:8000`.
4. Para cerrar la aplicación, vuelve a la ventana del servidor y pulsa `Ctrl + C`.

Si Windows no encuentra Python, instala Python 3 desde su sitio oficial y vuelve a ejecutar el archivo. Como alternativa, abre una terminal en esta carpeta y ejecuta `python -m http.server 8000 --bind 127.0.0.1`; luego abre la dirección local.

## Primera sesión recomendada

1. Entra en **Centro de operaciones** y recorre el menú principal.
2. Abre **Museo virtual** para revisar los ocho retratos activos.
3. Abre **Centro de investigación** y examina los expedientes de continuidad precargados.
4. Abre **Explorador integral** para buscar nombres, conceptos, libros y relaciones.
5. Prueba **Asistente editorial** con un párrafo de trabajo. Su preanálisis local no requiere conexión externa.
6. Abre **Versiones y respaldo** y descarga una copia antes de iniciar cambios grandes.

## Qué se guarda localmente

Los registros nuevos, borradores, investigación, atlas, civilizaciones, escenarios, preferencias y progreso se guardan en el navegador de ese dispositivo. Exporta respaldos JSON periódicamente para conservarlos o moverlos a otro equipo. La rutina inicial de datos no reemplaza colecciones que ya contengan información.

## Conectar servicios externos

La sincronización multidispositivo requiere Supabase. La revisión semántica requiere desplegar la Edge Function y configurar una clave de IA como secreto del servidor. Sigue `SUPABASE_SETUP.md`; no pegues una clave `service_role` ni una API key privada en JavaScript.

## Material de referencia

- `README.md`: descripción general y límites de la compilación.
- `V2.0_RELEASE.md`: alcance de la entrega.
- `V2.0_ESTADO_COMPLETO.md`: estado funcional.
- `V2.0_FINAL_QA.md`: 32 pruebas automatizadas y límites de certificación.
- `SUPABASE_SETUP.md`: instrucciones de conexión externa.
- `MATRIZ_100_REQUISITOS_RECONSTRUIDA_V2.0.md`: requisitos reconstruidos, no transcripción literal del cuestionario.

La escritura editorial de los diez libros permanece bajo tu control. El asistente ayuda a revisar y proponer, pero no cambia ni aprueba automáticamente el canon.
