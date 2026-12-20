# Restores portable Antigravity skills, GSD runtime, and root configs into $env:USERPROFILE\.gemini
$ErrorActionPreference = 'Stop'
$syncRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$gemini = Join-Path $env:USERPROFILE '.gemini'
$agy = Join-Path $gemini 'antigravity'

New-Item -ItemType Directory -Force -Path (Join-Path $gemini 'config\skills'), $agy | Out-Null

foreach ($fn in @('GEMINI.md', 'AGENTS.md')) {
    $src = Join-Path $syncRoot $fn
    if (Test-Path $src) { Copy-Item $src (Join-Path $gemini $fn) -Force }
}

Copy-Item (Join-Path $syncRoot 'config\skills\*') (Join-Path $gemini 'config\skills') -Recurse -Force

foreach ($sub in @('skills', 'agents', 'hooks', 'get-shit-done')) {
    $src = Join-Path $syncRoot "antigravity\$sub"
    if (Test-Path $src) {
        $dst = Join-Path $agy $sub
        New-Item -ItemType Directory -Force -Path $dst | Out-Null
        Copy-Item "$src\*" $dst -Recurse -Force
    }
}

foreach ($fn in @('custom_models.json', 'custom_model_identities.json')) {
    $src = Join-Path $syncRoot "antigravity\$fn"
    if (Test-Path $src) { Copy-Item $src (Join-Path $agy $fn) -Force }
}

Write-Host "Antigravity skills, GSD runtime, and root configs restored to $gemini" -ForegroundColor Green
