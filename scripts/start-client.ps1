# Script para iniciar el cliente de Kam TCG
param(
    [int]$Port = 5173,
    [string]$ServerUrl = "ws://localhost:3000"
)

$env:VITE_SERVER_URL = $ServerUrl

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Kam TCG - Iniciando Cliente" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Cliente: http://localhost:$Port" -ForegroundColor Green
Write-Host "Servidor: $ServerUrl" -ForegroundColor Green
Write-Host ""

# Iniciar servidor de desarrollo de Vite
npm run dev --workspace=@kam-tcg/client
