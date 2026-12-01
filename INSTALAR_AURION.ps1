$ErrorActionPreference = 'Stop'
$packageRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $packageRoot

if (-not (Test-Path (Join-Path $projectRoot 'index.html'))) {
    if (Test-Path (Join-Path $packageRoot 'index.html')) { $projectRoot = $packageRoot }
    else { throw 'Coloca la carpeta AURION_primera_tanda dentro de la carpeta principal del proyecto, junto a index.html.' }
}

$indexPath = Join-Path $projectRoot 'index.html'
$swPath = Join-Path $projectRoot 'sw.js'
$jsSource = Join-Path $packageRoot 'aurion-module-expansions.js'
$cssSource = Join-Path $packageRoot 'aurion-module-expansions.css'
if (-not (Test-Path $jsSource) -or -not (Test-Path $cssSource)) { throw 'Faltan los archivos JS o CSS dentro de la carpeta del paquete.' }
if (-not (Test-Path $swPath)) { throw 'No se encontró sw.js en la carpeta principal del proyecto.' }

$index = [System.IO.File]::ReadAllText($indexPath, [System.Text.Encoding]::UTF8)
$sw = [System.IO.File]::ReadAllText($swPath, [System.Text.Encoding]::UTF8)

$required = @(
    @{ Name = 'CSS base'; Text = '  <link rel="stylesheet" href="styles.css">'; Source = 'index' },
    @{ Name = 'CSS del visor 3D'; Text = '  <link rel="stylesheet" href="aurion-3d-model.css">'; Source = 'index' },
    @{ Name = 'JS de versión actual'; Text = '  <script src="aurion-v275.js"></script>'; Source = 'index' },
    @{ Name = 'CSS del caché'; Text = '  "./aurion-3d-model.css",'; Source = 'sw' },
    @{ Name = 'JS del caché'; Text = '  "./aurion-v275.js",'; Source = 'sw' }
)
foreach ($item in $required) {
    $sourceText = if ($item.Source -eq 'index') { $index } else { $sw }
    if (-not $sourceText.Contains($item.Text)) { throw "No se encontró el punto de integración '$($item.Name)'. No se modificó ningún archivo." }
}

$importMap = @'
  <script type="importmap">
    {"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}
  </script>
'@
if (-not $index.Contains('type="importmap"')) {
    $index = $index.Replace('  <link rel="stylesheet" href="styles.css">', $importMap + "`r`n  <link rel=`"stylesheet`" href=`"styles.css`">")
}
if (-not $index.Contains('aurion-module-expansions.css')) {
    $index = $index.Replace('  <link rel="stylesheet" href="aurion-3d-model.css">', '  <link rel="stylesheet" href="aurion-3d-model.css">' + "`r`n" + '  <link rel="stylesheet" href="aurion-module-expansions.css">')
}
if (-not $index.Contains('aurion-module-expansions.js')) {
    $index = $index.Replace('  <script src="aurion-v275.js"></script>', '  <script src="aurion-v275.js"></script>' + "`r`n" + '  <script src="aurion-module-expansions.js"></script>')
}

$newCache = "const CACHE = 'aurion-archive-v30-module-expansions-r7';"
if (-not $sw.Contains($newCache)) {
    $sw = [regex]::Replace($sw, "const CACHE = '[^']+';", $newCache, 1)
}
if (-not $sw.Contains('./aurion-module-expansions.css')) {
    $sw = $sw.Replace('  "./aurion-3d-model.css",', '  "./aurion-3d-model.css",' + "`r`n" + '  "./aurion-module-expansions.css",')
}
if (-not $sw.Contains('./aurion-module-expansions.js')) {
    $sw = $sw.Replace('  "./aurion-v275.js",', '  "./aurion-v275.js",' + "`r`n" + '  "./aurion-module-expansions.js",')
}

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
Copy-Item $indexPath "$indexPath.$stamp.bak"
Copy-Item $swPath "$swPath.$stamp.bak"
Copy-Item $jsSource (Join-Path $projectRoot 'aurion-module-expansions.js') -Force
Copy-Item $cssSource (Join-Path $projectRoot 'aurion-module-expansions.css') -Force
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($indexPath, $index, $utf8)
[System.IO.File]::WriteAllText($swPath, $sw, $utf8)

Write-Host ''
Write-Host 'AURION: primera tanda instalada en la carpeta del proyecto.' -ForegroundColor Green
Write-Host 'Se conservaron copias de seguridad de index.html y sw.js.'
Write-Host 'Archivos añadidos: aurion-module-expansions.js y aurion-module-expansions.css.'
Write-Host 'Cierra y vuelve a abrir AURION o recarga la página con Ctrl+F5.'
Write-Host 'La copia local queda actualizada; la versión pública cambia cuando el hosting recibe estos archivos.'
