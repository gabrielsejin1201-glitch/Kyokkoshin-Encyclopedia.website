#!/usr/bin/env python3
"""Integra la primera tanda de AURION en una copia local del repositorio.

Ejecuta este archivo desde la raíz del repositorio o colócalo allí junto con
los archivos JS y CSS incluidos. Hace copias .bak antes de modificar archivos.
"""
from pathlib import Path
from datetime import datetime
import argparse
import shutil
import sys

SCRIPT_DIR = Path(__file__).resolve().parent
# Permite ejecutar el instalador desde la carpeta extraída dentro del repo.
ROOT = SCRIPT_DIR if (SCRIPT_DIR / "index.html").is_file() else SCRIPT_DIR.parent
INDEX = ROOT / "index.html"
SW = ROOT / "sw.js"
JS_IN = SCRIPT_DIR / "aurion-module-expansions.js"
CSS_IN = SCRIPT_DIR / "aurion-module-expansions.css"
JS_OUT = ROOT / "aurion-module-expansions.js"
CSS_OUT = ROOT / "aurion-module-expansions.css"
IMPORT_MAP = '''  <script type="importmap">\n    {"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}\n  </script>\n'''

def read_required(path: Path) -> str:
    if not path.is_file():
        raise FileNotFoundError(f"No se encontró {path.name} en {ROOT}")
    return path.read_text(encoding="utf-8")

def main() -> int:
    parser = argparse.ArgumentParser(description="Integra la primera tanda de AURION")
    parser.add_argument("--dry-run", action="store_true", help="comprueba los cambios sin escribir archivos")
    args = parser.parse_args()
    index = read_required(INDEX)
    sw = read_required(SW)
    read_required(JS_IN); read_required(CSS_IN)
    anchors = [
        ('index styles', '  <link rel="stylesheet" href="styles.css">'),
        ('atlas stylesheet', '  <link rel="stylesheet" href="aurion-3d-model.css">'),
        ('module script', '  <script src="aurion-v275.js"></script>'),
        ('service worker css asset', '  "./aurion-3d-model.css",'),
        ('service worker js asset', '  "./aurion-v275.js",'),
    ]
    for label, anchor in anchors:
        source = index if label.startswith('index') or label in ('atlas stylesheet','module script') else sw
        if anchor not in source:
            raise ValueError(f"No se encontró el punto de inserción esperado: {label}. No se modificó ningún archivo.")
    if 'type="importmap"' not in index:
        index = index.replace(anchors[0][1], IMPORT_MAP + anchors[0][1], 1)
    if 'aurion-module-expansions.css' not in index:
        index = index.replace(anchors[1][1], anchors[1][1] + '\n  <link rel="stylesheet" href="aurion-module-expansions.css">', 1)
    if 'aurion-module-expansions.js' not in index:
        index = index.replace(anchors[2][1], anchors[2][1] + '\n  <script src="aurion-module-expansions.js"></script>', 1)
    old_cache = "const CACHE = 'aurion-archive-v30-anatomy-volume-r6-dom-guard';"
    new_cache = "const CACHE = 'aurion-archive-v30-module-expansions-r7';"
    if new_cache not in sw:
        if old_cache not in sw:
            raise ValueError("No coincide la versión esperada del caché de sw.js. No se escribió ningún archivo.")
        sw = sw.replace(old_cache, new_cache, 1)
    if './aurion-module-expansions.css' not in sw:
        sw = sw.replace(anchors[3][1], anchors[3][1] + '\n  "./aurion-module-expansions.css",', 1)
    if './aurion-module-expansions.js' not in sw:
        sw = sw.replace(anchors[4][1], anchors[4][1] + '\n  "./aurion-module-expansions.js",', 1)
    if args.dry_run:
        print(f"Comprobación correcta para el repositorio: {ROOT}")
        print("Se integrarían Three.js, CSS, JS y el nuevo caché. No se ha escrito ningún archivo.")
        return 0
    stamp = datetime.now().strftime('%Y%m%d-%H%M%S')
    (ROOT / f"index.html.{stamp}.bak").write_text(read_required(INDEX), encoding='utf-8')
    (ROOT / f"sw.js.{stamp}.bak").write_text(read_required(SW), encoding='utf-8')
    if SCRIPT_DIR != ROOT:
        shutil.copy2(JS_IN, JS_OUT)
        shutil.copy2(CSS_IN, CSS_OUT)
    INDEX.write_text(index, encoding='utf-8')
    SW.write_text(sw, encoding='utf-8')
    print("Integración local completada. Copias .bak creadas de index.html y sw.js.")
    print("Revisa los cambios y haz commit/push al repositorio.")
    return 0

if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
