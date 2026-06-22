# JewelSync local setup — MongoDB only, NO Docker for this project
$ErrorActionPreference = "Stop"
$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $Root

Write-Host "=== JewelSync Local Setup (MongoDB, no Docker) ===" -ForegroundColor Cyan
Write-Host "ShadowTwin was NOT modified. JewelSync uses aura_* databases only.`n" -ForegroundColor Gray

# Load .env
if (Test-Path ".env") {
    Get-Content ".env" | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
            [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), 'Process')
        }
    }
}

Write-Host "[1/5] Installing mongodb driver for init script..." -ForegroundColor Yellow
npm install mongodb --no-save 2>&1 | Out-Null

Write-Host "[2/5] Creating Aura Gems MongoDB databases..." -ForegroundColor Yellow
node scripts/init-mongo-databases.js
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "[3/5] Building shared package..." -ForegroundColor Yellow
Set-Location "$Root\packages\shared"
npm install
npm run build
Set-Location $Root

Write-Host "[4/5] Auth service — Prisma + seed..." -ForegroundColor Yellow
Set-Location "$Root\services\auth-service"
$env:DATABASE_URL = "mongodb://127.0.0.1:27017/aura_auth"
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed

Write-Host "[5/5] Product service — Prisma + seed..." -ForegroundColor Yellow
Set-Location "$Root\services\product-service"
$env:DATABASE_URL = "mongodb://127.0.0.1:27017/aura_products"
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed

Set-Location $Root
Write-Host "`n=== Setup complete ===" -ForegroundColor Green
Write-Host "Run: .\scripts\run-local.ps1"
Write-Host "Then open: http://localhost:5173"
