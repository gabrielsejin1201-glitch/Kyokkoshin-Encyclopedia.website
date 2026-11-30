#!/usr/bin/env python3
"""Integra de forma idempotente la ampliación del Atlas AURION en el repositorio."""
from pathlib import Path
import shutil
import sys
import tempfile

ROOT = Path(__file__).resolve().parent


def read(path: str) -> str:
    file = ROOT / path
    if not file.exists():
        raise FileNotFoundError(f"No encuentro {path}. Ejecuta este script desde la carpeta raíz del repositorio.")
    return file.read_text(encoding="utf-8")


def write(path: str, content: str) -> None:
    (ROOT / path).write_text(content, encoding="utf-8", newline="\n")


def replace_once(content: str, old: str, new: str, label: str) -> str:
    if new in content:
        print(f"[OK] {label}: ya estaba aplicado")
        return content
    if old not in content:
        raise RuntimeError(f"No pude localizar el punto exacto para: {label}. No hice cambios parciales a ese archivo.")
    print(f"[OK] {label}: aplicado")
    return content.replace(old, new, 1)


def main() -> int:
    required = ["index.html", "sw.js", "aurion-anatomy-atlas.js", "aurion-v275.js"]
    missing = [name for name in required if not (ROOT / name).exists()]
    if missing:
        print("Faltan archivos del repositorio: " + ", ".join(missing), file=sys.stderr)
        return 2

    backup_dir = Path(tempfile.mkdtemp(prefix="aurion-atlas-backup-"))
    modified = ["index.html", "sw.js", "aurion-anatomy-atlas.js"]
    for name in modified:
        shutil.copy2(ROOT / name, backup_dir / name.replace("/", "__"))

    try:
        html = read("index.html")
        html = replace_once(
            html,
            '  <link rel="stylesheet" href="aurion-3d-model.css">',
            '  <link rel="stylesheet" href="aurion-3d-model.css">\n'
            '  <link rel="stylesheet" href="aurion-anatomy-atlas.css">\n'
            '  <link rel="stylesheet" href="aurion-anatomy-atlas-plus.css">',
            "hojas de estilo del Atlas"
        )
        import_map = '''  <script type="importmap">\n  {\n    "imports": {\n      "three": "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js",\n      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"\n    }\n  }\n  </script>\n'''
        html = replace_once(html, "</head>", import_map + "</head>", "import map de Three.js")
        modules = ('  <script type="module" src="aurion-anatomy-atlas.js"></script>\n'
                   '  <script type="module" src="aurion-anatomy-atlas-plus.js"></script>\n')
        html = replace_once(html, '  <script src="aurion-v275.js"></script>\n</body>',
                            '  <script src="aurion-v275.js"></script>\n' + modules + '</body>',
                            "módulos del Atlas al final de index.html")
        sw = read("sw.js")
        sw = replace_once(sw,
            "aurion-archive-v30-anatomy-volume-r6-dom-guard",
            "aurion-archive-v30-anatomy-complete-r7",
            "renovación de caché del service worker")
        sw = replace_once(sw,
            '  "./aurion-3d-model.css",',
            '  "./aurion-3d-model.css",\n'
            '  "./aurion-anatomy-atlas.css",\n'
            '  "./aurion-anatomy-atlas-plus.css",',
            "precarga de CSS del Atlas")
        sw = replace_once(sw,
            '  "./aurion-3d-model.js",',
            '  "./aurion-3d-model.js",\n'
            '  "./aurion-anatomy-atlas.js",\n'
            '  "./aurion-anatomy-atlas-plus.js",',
            "precarga de JavaScript del Atlas")
        atlas = read("aurion-anatomy-atlas.js")
        atlas = replace_once(atlas,
            'renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));',
            'renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.2));',
            "límite inicial de resolución para equipos modestos")
        atlas = replace_once(atlas,
            '    activeViewer=viewer;\n\n    function resize()',
            '    activeViewer=viewer;\n    setPerformance(performanceProfile);\n\n    function resize()',
            "aplicar perfil gráfico al montar el visor")
        atlas = replace_once(atlas,
            '    const clock=()=>{if(disposed)return;controls.update();if(renderer&&scene&&camera)renderer.render(scene,camera);animation=requestAnimationFrame(clock);};',
            '    let lastRender=0;\n'
            '    const clock=(now=0)=>{if(disposed)return;controls.update();if(!document.hidden&&renderer&&scene&&camera&&now-lastRender>=1000/45){renderer.render(scene,camera);lastRender=now;}animation=requestAnimationFrame(clock);};',
            "límite de renderizado a 45 FPS y pausa en segundo plano")
        set_perf = '''  let performanceProfile='balanced';
  function setPerformance(profile='balanced'){
    performanceProfile=['low','balanced','high'].includes(profile)?profile:'balanced';
    const renderer=activeViewer?.renderer;
    if(!renderer)return false;
    const cap=performanceProfile==='low'?.85:performanceProfile==='high'?1.6:1.2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,cap));
    return true;
  }

'''
        atlas = replace_once(atlas,
            '  window.AurionAnatomyEnergy3D={render,version:VERSION,modelUrls:MODEL_URLS,catalogUrl:CATALOG_URL};',
            set_perf + '  window.AurionAnatomyEnergy3D={render,version:VERSION,modelUrls:MODEL_URLS,catalogUrl:CATALOG_URL,setPerformance};',
            "control de calidad gráfica")
        # Comprueba en memoria antes de escribir: evita dejar archivos a medias.
        assert 'aurion-anatomy-atlas-plus.js' in html and 'aurion-anatomy-atlas-plus.css' in html
        assert 'aurion-anatomy-atlas-plus.js' in sw and 'aurion-anatomy-atlas-plus.css' in sw
        assert 'setPerformance' in atlas and '1000/45' in atlas

        # Escritura transaccional: solo se escriben los tres archivos si todas las anclas existen.
        write("index.html", html)
        write("sw.js", sw)
        write("aurion-anatomy-atlas.js", atlas)
        print("\nIntegración aplicada correctamente.")
        print(f"Copia de seguridad de archivos modificados: {backup_dir}")
        print("Ahora revisa git diff, ejecuta las pruebas y publica los cambios en main.")
        return 0
    except Exception:
        print("\nLa integración se detuvo. Puedes restaurar los archivos desde:", backup_dir, file=sys.stderr)
        raise


if __name__ == "__main__":
    raise SystemExit(main())
