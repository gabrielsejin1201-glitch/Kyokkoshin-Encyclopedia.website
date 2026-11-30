# AURION — Paquete del Atlas Anatómico 3D

Este paquete reúne el modelo fuente de Z-Anatomy y la especificación funcional para integrarlo en el Atlas Anatómico de AURION.

## Contenido
- `modelo/Startup.blend`: archivo principal del modelo anatómico. Extraído de `Z-Anatomy.zip`.
- `soporte/`: scripts y configuración incluidos en el paquete original de Z-Anatomy.
- `documentacion/ESPECIFICACION_AURION_ATLAS.md`: diseño completo de las cuatro capas, controles y simulación.
- `documentacion/INVENTARIO_MODELO.txt`: inventario y tamaños comprobados del ZIP recibido.

## Importante
`Startup.blend` es un archivo fuente de Blender, no un modelo GLB listo para cargar directamente en una página web. Para AURION habrá que abrirlo en Blender, revisar/organizar las mallas, separar los sistemas anatómicos y exportar cada capa a glTF/GLB. Este paquete no afirma que esos GLB ya estén generados.

La llama del alma es un elemento ficticio que se añadirá como geometría/efecto independiente; no pertenece al modelo anatómico original.

## Fuente y atribución
Z-Anatomy — Models of human anatomy: https://github.com/Z-Anatomy/Models-of-human-anatomy
El proyecto declara CC BY-SA 4.0 para el material principal, con componentes incorporados que pueden tener condiciones adicionales (incluidas licencias no comerciales). Antes de publicar o redistribuir modelos exportados, revisar el `License.txt` del repositorio oficial y las atribuciones/licencias específicas de cada componente. Mantener atribución a Z-Anatomy y compartir adaptaciones bajo los términos aplicables.

## Uso recomendado
1. Extraer el paquete.
2. Abrir `modelo/Startup.blend` en Blender.
3. Identificar y separar: sistema óseo, muscular y nervioso.
4. Exportar cada sistema como GLB independiente y optimizado.
5. Crear la esencia del alma como una capa independiente.
6. Integrar las cuatro capas en el visor Three.js de AURION.
