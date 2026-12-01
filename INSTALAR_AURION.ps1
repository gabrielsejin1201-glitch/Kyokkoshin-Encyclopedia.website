$ErrorActionPreference = "Stop"
$Project = (Get-Location).Path
$Index = Join-Path $Project "index.html"
$SW = Join-Path $Project "sw.js"
if (!(Test-Path $Index) -or !(Test-Path $SW)) {
  Write-Host "ERROR: coloca esta carpeta en la raiz del proyecto AURION, junto a index.html y sw.js." -ForegroundColor Red
  Read-Host "Presiona Enter para salir"; exit 1
}
$Package = Split-Path -Parent $MyInvocation.MyCommand.Path
$Files = @("aurion-atlas-soul-3d.js","aurion-atlas-soul-3d.css")
foreach ($File in $Files) {
  Copy-Item (Join-Path $Package $File) (Join-Path $Project $File) -Force
}
$Stamp = Get-Date -Format "yyyyMMdd-HHmmss"
Copy-Item $Index "$Index.backup-$Stamp"
Copy-Item $SW "$SW.backup-$Stamp"
$html = [IO.File]::ReadAllText($Index)
if ($html -notmatch 'aurion-module-expansions\.css') {
  $html = $html.Replace('<link rel="stylesheet" href="aurion-3d-model.css">', '<link rel="stylesheet" href="aurion-3d-model.css">' + "`r`n  " + '<link rel="stylesheet" href="aurion-module-expansions.css">')
}
if ($html -notmatch 'aurion-atlas-soul-3d\.css') {
  $html = $html.Replace('<link rel="stylesheet" href="aurion-module-expansions.css">', '<link rel="stylesheet" href="aurion-module-expansions.css">' + "`r`n  " + '<link rel="stylesheet" href="aurion-atlas-soul-3d.css">')
}
if ($html -notmatch 'type="importmap"') {
  $map = '<script type="importmap">' + "`r`n" +
    '{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js", "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/" } }' + "`r`n" +
    '</script>' + "`r`n  "
  $html = $html.Replace('  <script src="data.js"></script>', "  $map" + '<script src="data.js"></script>')
}
if ($html -notmatch 'aurion-module-expansions\.js') {
  $html = $html.Replace('  <script src="aurion-v275.js"></script>', '  <script src="aurion-v275.js"></script>' + "`r`n  " + '<script src="aurion-module-expansions.js"></script>')
}
if ($html -notmatch 'aurion-atlas-soul-3d\.js') {
  $html = $html.Replace('  <script src="aurion-module-expansions.js"></script>', '  <script src="aurion-module-expansions.js"></script>' + "`r`n  " + '<script src="aurion-atlas-soul-3d.js"></script>')
}
if ($html -notmatch 'aurion-module-expansions\.js' -or $html -notmatch 'aurion-atlas-soul-3d\.js' -or $html -notmatch 'aurion-atlas-soul-3d\.css') {
  throw "No se pudo insertar todas las referencias en index.html. Se conservaron los respaldos."
}
[IO.File]::WriteAllText($Index, $html, [Text.UTF8Encoding]::new($false))

$sw = [IO.File]::ReadAllText($SW)
$sw = [regex]::Replace($sw, "const CACHE = '([^']+)';", { param($m) "const CACHE = 'aurion-archive-v31-atlas-soul-3d';" }, 1)
foreach ($asset in @('./aurion-module-expansions.js','./aurion-module-expansions.css','./aurion-atlas-soul-3d.js','./aurion-atlas-soul-3d.css')) {
  if ($sw -notmatch [regex]::Escape($asset)) {
    $sw = $sw.Replace('  "./aurion-3d-model.css",', '  "./aurion-3d-model.css",' + "`r`n  " + '"' + $asset + '",')
  }
}
[IO.File]::WriteAllText($SW, $sw, [Text.UTF8Encoding]::new($false))
Write-Host ""
Write-Host "AURION: atlas anatómico 3D integrado en los archivos locales." -ForegroundColor Green
Write-Host "Se conectaron la biblioteca GLB, la extensión anatómica y el nuevo núcleo energético 3D."
Write-Host "Respaldos creados: index.html.backup-$Stamp y sw.js.backup-$Stamp"
Write-Host "Ahora publica/sincroniza estos cambios con tu hosting y recarga con Ctrl+F5."
Read-Host "Presiona Enter para cerrar"
