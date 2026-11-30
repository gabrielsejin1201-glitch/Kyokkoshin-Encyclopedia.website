# AURION — Integración del Atlas anatómico ampliado

Este paquete integra el Atlas 3D nuevo y añade un explorador educativo más completo. No cambia Supabase, autenticación, tablas, RLS, datos editoriales ni el número de versión pública (se mantiene V3.0.0).

## Qué incluye

- `aurion-anatomy-atlas-plus.js`: directorio de estructuras, filtros por sistema y región, fichas extendidas, rutas anatómicas, guía de sistemas y biblioteca de tejidos.
- `aurion-anatomy-atlas-plus.css`: estilos adaptables para escritorio y móvil.
- `apply_aurion_atlas_patch.py`: modifica de forma idempotente `index.html`, `sw.js` y `aurion-anatomy-atlas.js` para cargar el Atlas y añadir perfiles gráficos.
- `.github/workflows/aurion-document-safety.yml`: workflow correcto; instala Pillow y ejecuta las pruebas.
- Pruebas actualizadas de seguridad e integración.

## Cómo aplicarlo

1. Descarga y extrae el ZIP directamente en la carpeta raíz de tu repositorio `Kyokkoshin-Encyclopedia.website` (la misma donde están `index.html`, `sw.js` y `aurion-anatomy-atlas.js`). Acepta reemplazar el workflow y el test `tests/aurion-document-safety.test.js`.
2. Abre una terminal en esa carpeta y ejecuta:

   ```bash
   python apply_aurion_atlas_patch.py
   ```

3. Revisa los cambios con `git diff`. El script crea una copia temporal de los tres archivos que modifica y no toca ningún archivo de Supabase.
4. Ejecuta las pruebas en un entorno con Node.js 22 y Python 3.12:

   ```bash
   python -m pip install Pillow
   node --check aurion-v275.js
   node --check aurion-3d-model.js
   node --input-type=module --check < aurion-anatomy-atlas.js
   node --input-type=module --check < aurion-anatomy-atlas-plus.js
   node --check sw.js
   node --test tests/aurion-document-safety.test.js tests/aurion-3d-model.integration.test.js tests/aurion-anatomy-atlas.integration.test.js tests/aurion-anatomy-atlas-plus.integration.test.js tests/integration-static.test.js
   ```

5. Sube los cambios a `main`. GitHub Actions debe completar correctamente y GitHub Pages publicará la integración.

## Qué verás en el atlas

- Modelos 3D masculino y femenino del paquete abierto ya incorporado.
- Piel azul translúcida, capas anatómicas, modos anatomía/energía y selección por clic.
- Directorio de estructuras con búsqueda y filtros por sistema y región; fichas que llevan al objeto del visor.
- Resúmenes de once sistemas, seis rutas funcionales simplificadas y biblioteca de cinco grupos de tejidos con subtipos.
- Ajuste de calidad gráfica: rendimiento, equilibrada y alta. El perfil equilibrado limita la resolución del render; el visor reduce el trabajo en segundo plano y limita la frecuencia a 45 FPS.

## Dependencias y límites

Three.js 0.180.0, sus módulos auxiliares y los modelos de `open-anatomy-3d` se descargan desde jsDelivr. Por ello, la primera carga del visor 3D requiere conexión a internet; el service worker almacena los archivos locales, pero no guarda esos recursos externos. El directorio ampliado depende del catálogo remoto.

La atlasología es material educativo general, no una herramienta diagnóstica. Las láminas microscópicas son esquemáticas, no microfotografías. El campo energético es ficción y no representa fisiología humana.

Atribución de los modelos: `open-anatomy-3d` v0.1.0, CC BY 4.0; conserva el crédito que ya aparece en el atlas original. No elimines esa sección.
