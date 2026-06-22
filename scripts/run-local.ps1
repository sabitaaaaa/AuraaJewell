# Start JewelSync locally (no Docker) — opens separate terminal windows
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

if (-not (Test-Path "$Root\packages\shared\dist")) {
    Write-Host "Run setup first: .\scripts\setup-local.ps1" -ForegroundColor Red
    exit 1
}

$envBlock = @"
cd '$Root'
`$env:SKIP_REDIS='true'
`$env:SKIP_RABBITMQ='true'
`$env:JWT_SECRET='dev-jwt-secret-change-me-in-production'
`$env:JWT_REFRESH_SECRET='dev-refresh-secret-change-me'
"@

Write-Host "Starting JewelSync services in new windows..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; `$env:DATABASE_URL='mongodb://127.0.0.1:27017/aura_auth'; `$env:PORT='3001'; cd '$Root\services\auth-service'; npm run dev"
Start-Sleep 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; `$env:DATABASE_URL='mongodb://127.0.0.1:27017/aura_products'; `$env:PORT='3002'; cd '$Root\services\product-service'; npm run dev"
Start-Sleep 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\frontend'; npm run dev"

Write-Host ""
Write-Host "  Auth API:     http://127.0.0.1:3001/health" -ForegroundColor Green
Write-Host "  Product API:  http://127.0.0.1:3002/health" -ForegroundColor Green
Write-Host "  Storefront:   http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "  Admin: admin@auragems.com / Admin@123" -ForegroundColor Gray
