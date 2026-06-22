# ShadowTwin — Confirmation: No Changes Made

During JewelSync (Aura Gems) work, **no files in the ShadowTwin project were edited**.

## ShadowTwin (unchanged)

- **Location:** `C:\Users\ACER_\OneDrive\Desktop\ShadowTwin`
- **Stack:** PostgreSQL, MongoDB, Redis, FastAPI, Next.js
- **Config:** `docker-compose.yml`, `backend/.env.example` — original ShadowTwin settings

## JewelSync (separate project)

- **Location:** `C:\Users\ACER_\OneDrive\Desktop\JewelSync`
- **Database:** MongoDB databases `aura_*` only
- **Run without Docker:** `.\scripts\setup-local.ps1` then `.\scripts\run-local.ps1`

## If ShadowTwin Docker acts strange

Restart from the ShadowTwin folder (not JewelSync):

```powershell
cd "C:\Users\ACER_\OneDrive\Desktop\ShadowTwin"
docker compose down
docker compose up -d
```

Default URLs from ShadowTwin `.env.example`:

- Postgres: `postgresql+asyncpg://postgres:password@localhost:5432/shadowtwin`
- MongoDB: `mongodb://localhost:27017` / db `shadowtwin`
- Redis: `redis://localhost:6379`

Nothing to revert in ShadowTwin from JewelSync work.
