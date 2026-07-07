# Script para iniciar todo: servidor + cliente
# Ejecuta esto desde la raíz del proyecto

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Kam TCG - Inicio Completo" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Paso 1: Compilando paquetes..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: La compilación falló. Revisa los errores." -ForegroundColor Red
    exit 1
}

Write-Host "Compilación exitosa." -ForegroundColor Green
Write-Host ""

Write-Host "Paso 2: Iniciando servidor (puerto 3000)..." -ForegroundColor Yellow

# Iniciar servidor en background
$serverJob = Start-Job -ScriptBlock {
    Set-Location -LiteralPath $using:PWD
    $env:PORT = 3000
    npm run dev --workspace=@kam-tcg/server 2>&1
}

Start-Sleep -Seconds 2

Write-Host "Paso 3: Iniciando cliente (puerto 5173)..." -ForegroundColor Yellow
Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Servidor: ws://localhost:3000" -ForegroundColor Green
Write-Host "  Cliente:  http://localhost:5173" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona Ctrl+C en ambas terminales para detener." -ForegroundColor Gray

# Iniciar cliente en foreground
npm run dev --workspace=@kam-tcg/client

# Limpiar job del servidor
Stop-Job $serverJob
Remove-Job $serverJob
