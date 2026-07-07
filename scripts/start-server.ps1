# Script para iniciar el servidor de Kam TCG
param(
    [int]$Port = 3000,
    [switch]$Tunnel
)

$env:PORT = $Port

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Kam TCG - Iniciando Servidor" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Servidor WebSocket: ws://localhost:$Port" -ForegroundColor Green
Write-Host ""

# Iniciar servidor
npm run dev --workspace=@kam-tcg/server
