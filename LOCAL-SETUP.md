# JewelSync — Local Setup (MongoDB, No Docker)

## ShadowTwin — not modified

**Your ShadowTwin project was never changed.**  
Path: `Desktop\ShadowTwin` — still uses PostgreSQL + MongoDB (`shadowtwin` db) + Redis as before.

JewelSync uses **different** MongoDB databases only:

| Project    | MongoDB databases        |
|-----------|---------------------------|
| ShadowTwin | `shadowtwin` (and Postgres `shadowtwin`) |
| JewelSync  | `aura_auth`, `aura_products`, `aura_orders`, … |

Both can use the **same MongoDB server** on `127.0.0.1:27017` without mixing data.

---

## Prerequisites

1. **Node.js 20+** (you have this)
2. **MongoDB running on port 27017**
   - Install: https://www.mongodb.com/try/download/community  
   - Or if ShadowTwin’s MongoDB container is running, JewelSync can connect to `127.0.0.1:27017` too (data stays separate).

Redis and RabbitMQ are **optional** (`SKIP_REDIS=true`, `SKIP_RABBITMQ=true` in `.env`).

---

## One-time setup

```powershell
cd "c:\Users\ACER_\OneDrive\Desktop\JewelSync"
.\scripts\setup-local.ps1
```

This will:

- Create `aura_*` databases
- Run Prisma migrations
- Seed admin user and sample products

---

## Run the app (every time)

```powershell
.\scripts\run-local.ps1
```

Opens 3 windows: **auth** (3001), **product** (3002), **frontend** (5173).

Open: **http://localhost:5173**

| Login   | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@auragems.com     | Admin@123    |
| Customer| customer@auragems.com| Customer@123 |

---

## Manual run (single terminal per service)

```powershell
# Terminal 1
cd services\auth-service
$env:DATABASE_URL="mongodb://127.0.0.1:27017/aura_auth"
$env:SKIP_REDIS="true"; $env:SKIP_RABBITMQ="true"
npm run dev

# Terminal 2
cd services\product-service
$env:DATABASE_URL="mongodb://127.0.0.1:27017/aura_products"
$env:SKIP_REDIS="true"; $env:SKIP_RABBITMQ="true"
npm run dev

# Terminal 3
cd frontend
npm run dev
```

---

## Restore ShadowTwin Docker (if you use it)

From **ShadowTwin folder only**:

```powershell
cd "c:\Users\ACER_\OneDrive\Desktop\ShadowTwin"
docker compose up -d
```

JewelSync Docker is separate; stop it with:

```powershell
cd JewelSync
docker compose -p aura-gems down
```
