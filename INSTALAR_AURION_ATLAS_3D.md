# Integración del Atlas anatómico-energético 3D — AURION V3.0.0

Este paquete añade un visor anatómico real de referencia con modelos masculino y femenino, siete capas, búsqueda de 147 referencias anatómicas, selección de estructuras, controles de cámara, una capa energética ficticia y un módulo didáctico de tejidos.

**No reemplaces `index.html`, `app.js`, `aurion-3d-model.js`, `aurion-v275.js` ni ningún archivo de Supabase.** Solo se agregan dos archivos y se insertan unas líneas concretas en archivos existentes.

## 1. Copiar los dos archivos nuevos

Coloca estos archivos en la raíz del repositorio, al mismo nivel que `index.html`:

- `aurion-anatomy-atlas.js`
- `aurion-anatomy-atlas.css`

## 2. Modificar `index.html`

### 2.1. Añadir el CSS y el import map dentro de `<head>`

Coloca el siguiente bloque después de los `<link rel="stylesheet">` de AURION y antes de `</head>`:

```html
<link rel="stylesheet" href="aurion-anatomy-atlas.css">
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"
  }
}
</script>
```

No debe existir otro `importmap` que vuelva a definir la clave `three`. Si ya existe uno, combina las dos rutas dentro del mismo objeto `imports`.

### 2.2. Añadir el módulo al final de los scripts

Deja intacto el orden actual de todos los scripts clásicos. Después del último script clásico (actualmente `aurion-v275.js`) y antes de `</body>`, añade:

```html
<script type="module" src="aurion-anatomy-atlas.js"></script>
```

El módulo se carga al final para que su función `renderBodyAtlas()` sustituya la vista anterior sin modificar el enrutador principal.

## 3. Actualizar la caché del Service Worker (`sw.js`)

Conserva todos los recursos que ya aparecen en `ASSETS`. Cambia únicamente la cadena de caché para forzar que el navegador detecte los archivos nuevos:

```js
const CACHE = 'aurion-archive-v30-dual-anatomy-r7';
```

Para permitir que el Service Worker guarde los recursos externos después de la primera descarga (sin obligar a descargar más de 15 MB durante la instalación de la caché), añade este bloque inmediatamente después del arreglo `ASSETS`:

```js
const REMOTE_ASSETS = [
  'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js',
  'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js',
  'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/controls/OrbitControls.js',
  'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/meshopt_decoder.module.js',
  'https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/catalog.json',
  'https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/models/anatomy-male.glb',
  'https://cdn.jsdelivr.net/npm/open-anatomy-3d@0.1.0/models/anatomy-female.glb'
];
```

No cambies el listener `install`: conserva la precarga local existente con `ASSETS`. Los recursos remotos se almacenarán de forma diferida desde el listener `fetch`, cuando el usuario los solicite por primera vez.

En el listener `fetch`, sustituye la comprobación inicial:

```js
if (url.origin !== self.location.origin) return;
```

por:

```js
const isRemoteAtlasAsset = REMOTE_ASSETS.includes(request.url);
if (url.origin !== self.location.origin && !isRemoteAtlasAsset) return;
```

No cambies la lógica restante de respuesta, fallback ni limpieza de cachés. La lista blanca se limita a los módulos y modelos del Atlas. La primera apertura descarga el modelo elegido; el otro modelo se descarga al seleccionarlo. Tras cada descarga correcta, la caché del navegador puede reutilizar el recurso en siguientes visitas.

## 4. Añadir las pruebas del nuevo atlas

Copia `tests/aurion-anatomy-atlas.integration.test.js` en la carpeta `tests/` del repositorio. En `.github/workflows/aurion-document-safety.yml`, agrega `actions/setup-python` e instala Pillow para que la prueba estática existente no falle por una dependencia ausente:

```yaml
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Install image test dependency
        run: python -m pip install Pillow
```

En el comando que ejecuta las pruebas, incorpora el archivo nuevo:

```yaml
      - name: Run AURION regression tests
        run: node --test tests/aurion-document-safety.test.js tests/aurion-3d-model.integration.test.js tests/aurion-anatomy-atlas.integration.test.js tests/integration-static.test.js
```

## 5. Actualizar la prueba de regresión de caché

En `tests/aurion-document-safety.test.js`, conserva las pruebas que protegen el elemento raíz `<html>` y cambia solo el nombre de caché esperado:

```js
assert.match(sw, /aurion-archive-v30-dual-anatomy-r7/);
```

El control de regresión de la raíz HTML debe seguir comprobando que `data-aurion-version` no se coloca sobre `<html>`. No cambies la función de versión en `aurion-v275.js`.

## 6. Prueba de integración

Después de subir los cambios, comprueba:

1. Abre AURION y entra en **Atlas anatómico-energético 3D**.
2. Espera a que aparezca `MODELO MASCULINO ACTIVO`.
3. Cambia a **Femenino** y confirma que aparece el modelo correspondiente.
4. Desactiva y reactiva las capas de piel, huesos, músculos, órganos, vasos, nervios y articulaciones.
5. Prueba las vistas frontal, posterior, lateral y superior; gira el modelo arrastrando y acerca con el control de zoom.
6. Busca `corazón`, `fémur`, `útero` o `pulmón`; al elegir una coincidencia, el visor debe centrar la pieza y mostrar su ficha.
7. Cambia entre los tres modos de anatomía/energía y prueba el simulador. Al alcanzar 100 %, debe detener el ciclo ficticio y permitir reiniciarlo.
8. Comprueba que el inicio, el acceso, la sincronización y las cargas de archivos de AURION siguen funcionando.

La primera carga requiere conexión a internet para descargar los dos modelos GLB y los módulos Three.js. Si la caché remota del navegador admite los recursos CORS, el Service Worker podrá conservarlos para visitas posteriores sin conexión. No ejecutes migraciones de Supabase.

## 7. Licencia y alcance

Los modelos y el catálogo proceden de `open-anatomy-3d` v0.1.0 y se distribuyen bajo CC BY 4.0. Se atribuyen los datos de BodyParts3D (DBCLS), los órganos femeninos del Human Reference Atlas / HuBMAP y la superficie corporal femenina de MakeHuman (CC0). La presentación azul translúcida, la interfaz y la simulación energética son modificaciones de AURION.

El atlas es educativo. No es un dispositivo médico, no ofrece mediciones clínicas y no debe utilizarse para diagnóstico o decisiones clínicas. La sección microscópica contiene esquemas didácticos de tejidos, no microfotografías reales.

**La versión visible de AURION continúa siendo V3.0.0.**
