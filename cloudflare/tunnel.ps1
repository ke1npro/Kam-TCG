# Script para iniciar Cloudflare Tunnel
# Ejecutar desde PowerShell como Administrador

Write-Host "Iniciando Cloudflare Tunnel para Kam TCG..." -ForegroundColor Green

# Asegúrate de que el servidor local esté corriendo primero
Write-Host "Requisito: Asegúrate de que el servidor esté corriendo en localhost:3000" -ForegroundColor Yellow
Write-Host "Ejecuta en otra terminal: npm run dev --workspace=@kam-tcg/server" -ForegroundColor Yellow

Write-Host ""
Write-Host "Iniciando tunnel..." -ForegroundColor Green

# Iniciar tunnel
cloudflared tunnel run kam-tcg
