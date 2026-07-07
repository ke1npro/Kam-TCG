# Script para iniciar playit.gg tunnel
# Requiere tener playit instalado: winget install playit
# O descargar de: https://playit.gg/download
#
# Pasos:
# 1. Crea cuenta en playit.gg
# 2. Agrega TCP Tunnel → 127.0.0.1:3000
# 3. Playit te da IP:PUERTO pública
# 4. Tu amigo abre http://IP:PUERTO en su navegador

# Buscar playit.exe en ubicaciones comunes
$paths = @(
    "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\DevelopedMethods.playit_Microsoft.Winget.Source_8wekyb3d8bbwe\playit.exe",
    "$env:LOCALAPPDATA\Playit\playit.exe",
    "C:\Program Files\playit\playit.exe",
    "playit.exe"
)

$playitPath = $null
foreach ($p in $paths) {
    if (Test-Path $p) { $playitPath = $p; break }
}

if (-not $playitPath) {
    $playitPath = (Get-Command "playit" -ErrorAction SilentlyContinue).Source
}

if ($playitPath -and (Test-Path $playitPath)) {
    Write-Host "Iniciando playit.gg tunnel..." -ForegroundColor Green
    Write-Host "Asegúrate de que el servidor esté corriendo en localhost:3000" -ForegroundColor Yellow
    Write-Host "Servidor: npm run start" -ForegroundColor Yellow
    Write-Host ""
    & $playitPath
} else {
    Write-Host "playit no está instalado." -ForegroundColor Red
    Write-Host ""
    Write-Host "Instalalo con: winget install playit" -ForegroundColor Yellow
    Write-Host "O descargalo de: https://playit.gg/download" -ForegroundColor Yellow
}
