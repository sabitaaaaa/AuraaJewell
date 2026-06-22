# JewelSync Docker — Use THIS Project Only

## Important: Separate from other projects

Your **JewelSync / Aura Gems** stack is **only** in this folder:

```
c:\Users\ACER_\OneDrive\Desktop\JewelSync\
├── docker-compose.yml    ← JewelSync (single-app backend stack)
├── docker/Dockerfile
├── .env                  ← Aura Gems MongoDB URLs only
└── scripts/start-jewelsync.ps1
```

**No files from other projects (e.g. Next.js / shadowtwin) were changed.**

If Docker Desktop shows `shadowtwin-*` containers, that is a **different project** — not JewelSync.

---

## Start JewelSync only

```powershell
cd "c:\Users\ACER_\OneDrive\Desktop\JewelSync"
.\scripts\start-jewelsync.ps1
```

This uses project name `aura-gems` so containers are named like `aura-gems-mongodb-1`, not mixed with other apps.

---

## Ports (JewelSync vs other projects)

| Service   | JewelSync (host) | Notes                          |
|-----------|------------------|--------------------------------|
| MongoDB   | **27018**        | Other apps often use 27017     |
| Redis     | **6380**         | Other apps often use 6379      |
| Website   | 5173             |                                |
| API       | 80               |                                |
| RabbitMQ  | 5672, 15672      |                                |

Inside Docker, services still use `mongodb:27017` and `redis:6379` on the **aura-gems** network.

---

## Stop JewelSync without touching other projects

```powershell
cd "c:\Users\ACER_\OneDrive\Desktop\JewelSync"
docker compose -p aura-gems down
```

## Stop another project (example shadowtwin) — only if YOU choose

```powershell
# Run from THAT project's folder, not JewelSync
docker compose -p shadowtwin down
```

---

## Database: MongoDB only (Aura Gems)

- `aura_auth`
- `aura_products`
- `aura_orders`
- `aura_payments`
- `aura_reviews`
- `aura_notifications`
- `aura_analytics`

No PostgreSQL / Next.js database in this project.
