# JewelSync (Aura Gems) ONLY - never run from another project folder
$ErrorActionPreference = "Stop"

$JewelSyncRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $JewelSyncRoot

Write-Host "=== JewelSync / Aura Gems ===" -ForegroundColor Cyan
Write-Host "Project folder: $JewelSyncRoot" -ForegroundColor Gray
Write-Host "Docker compose: $JewelSyncRoot\docker-compose.yml" -ForegroundColor Gray

if (-not (Test-Path "docker-compose.yml")) {
    Write-Host "ERROR: docker-compose.yml not found. You must run this from JewelSync." -ForegroundColor Red
    exit 1
}

# Verify this is Aura Gems (MongoDB), not another stack
$compose = Get-Content "docker-compose.yml" -Raw
if ($compose -notmatch "aura_auth" -or $compose -notmatch "mongodb://mongodb") {
    Write-Host "ERROR: docker-compose.yml does not look like JewelSync/Aura Gems." -ForegroundColor Red
    exit 1
}

function Test-DockerRunning {
    try { docker info 2>&1 | Out-Null; return $LASTEXITCODE -eq 0 } catch { return $false }
}

if (-not (Test-DockerRunning)) {
    $exe = "${env:ProgramFiles}\Docker\Docker\Docker Desktop.exe"
    if (Test-Path $exe) {
        Write-Host "Starting Docker Desktop..." -ForegroundColor Yellow
        Start-Process $exe
        for ($i = 1; $i -le 24; $i++) {
            Start-Sleep 5
            if (Test-DockerRunning) { break }
            Write-Host "  waiting for Docker ($i/24)..."
        }
    }
    if (-not (Test-DockerRunning)) {
        Write-Host "ERROR: Start Docker Desktop manually, then run this script again." -ForegroundColor Red
        exit 1
    }
}

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
}

# -p aura-gems isolates containers from your other projects
Write-Host "Starting Aura Gems stack (MongoDB)..." -ForegroundColor Green
docker compose -p aura-gems -f "$JewelSyncRoot\docker-compose.yml" up -d --build

Write-Host ""
Write-Host ""
Write-Host "Done. Open http://localhost:5173" -ForegroundColor Green
Write-Host "MongoDB (host): mongodb://localhost:27018  (JewelSync only)" -ForegroundColor Gray
Write-Host "Admin: admin@auragems.com / Admin@123"
Write-Host ""
Write-Host "Stop JewelSync ONLY (does not stop shadowtwin/other projects):" -ForegroundColor Yellow
Write-Host "  docker compose -p aura-gems down"
