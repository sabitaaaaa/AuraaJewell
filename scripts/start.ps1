# Aura Gems - Start script (Windows PowerShell)
# Usage: .\scripts\start.ps1

$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

function Test-DockerRunning {
    try {
        docker info 2>&1 | Out-Null
        return $LASTEXITCODE -eq 0
    } catch {
        return $false
    }
}

function Start-DockerDesktop {
    $paths = @(
        "${env:ProgramFiles}\Docker\Docker\Docker Desktop.exe",
        "${env:LocalAppData}\Programs\Docker\Docker\Docker Desktop.exe"
    )
    foreach ($p in $paths) {
        if (Test-Path $p) {
            Write-Host "Starting Docker Desktop..." -ForegroundColor Yellow
            Start-Process $p
            return $true
        }
    }
    return $false
}

Write-Host "=== Aura Gems - Starting ===" -ForegroundColor Cyan

if (-not (Test-DockerRunning)) {
    if (-not (Start-DockerDesktop)) {
        Write-Host "ERROR: Docker Desktop not found. Install from https://www.docker.com/products/docker-desktop/" -ForegroundColor Red
        exit 1
    }
    Write-Host "Waiting for Docker to start (up to 2 minutes)..." -ForegroundColor Yellow
    $ready = $false
    for ($i = 1; $i -le 24; $i++) {
        Start-Sleep -Seconds 5
        if (Test-DockerRunning) {
            $ready = $true
            Write-Host "Docker is ready." -ForegroundColor Green
            break
        }
        Write-Host "  ...still waiting ($i/24)"
    }
    if (-not $ready) {
        Write-Host "ERROR: Docker did not start. Open Docker Desktop manually and wait until it says Running." -ForegroundColor Red
        exit 1
    }
}

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example" -ForegroundColor Yellow
}

Write-Host "Building and starting containers (first run: 15-20 min)..." -ForegroundColor Green
docker compose up -d --build

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: docker compose failed. Try: docker compose logs auth-service" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Waiting for MongoDB and services (30s)..." -ForegroundColor Green
Start-Sleep -Seconds 30

Write-Host ""
Write-Host "=== Aura Gems is running ===" -ForegroundColor Cyan
Write-Host "  Store:     http://localhost:5173"
Write-Host "  API:       http://localhost/api"
Write-Host "  MongoDB:   mongodb://localhost:27017"
Write-Host "  RabbitMQ:  http://localhost:15672  (aura / aura_secret)"
Write-Host ""
Write-Host "  Admin:     admin@auragems.com / Admin@123"
Write-Host "  Customer:  customer@auragems.com / Customer@123"
Write-Host ""
Write-Host "Status:  docker compose ps"
Write-Host "Logs:    docker compose logs -f auth-service"
Write-Host "Stop:    docker compose down"
