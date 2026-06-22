# Aura Gems — Deployment Guide

## Prerequisites

- Docker Desktop (with Compose v2)
- Node.js 20+
- (Production) Kubernetes cluster, kubectl, Helm optional

## Local Development

### 1. Environment Setup
```bash
cp .env.example .env
# Edit .env with Stripe, Cloudinary, SMTP credentials
```

### 2. Start Docker Desktop
Ensure Docker Desktop is running before continuing.

### 3. Start Infrastructure + Services
```powershell
docker compose up -d --build
```

This starts:
| Service | Port |
|---------|------|
| API Gateway | 80 |
| Frontend | 5173 |
| **MongoDB** (single instance) | 27017 |
| RabbitMQ Management | 15672 |
| Redis | 6379 |

Optional monitoring: `docker compose --profile monitoring up -d`

### 4. Seed Databases
Seeds run automatically via `docker/entrypoint.sh`. To re-seed manually:
```powershell
docker compose exec auth-service npx tsx prisma/seed.ts
docker compose exec product-service npx tsx prisma/seed.ts
```

### 4. Run Frontend Dev Server
```bash
cd frontend && npm install && npm run dev
```

### Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@auragems.com | Admin@123 |
| Customer | customer@auragems.com | Customer@123 |

## Production (Kubernetes)

### 1. Create Secrets
```bash
kubectl create namespace aura-gems
kubectl create secret generic aura-gems-secrets \
  --from-literal=JWT_SECRET=your-production-secret \
  --from-literal=AUTH_DATABASE_URL=mongodb://... \
  -n aura-gems
```

### 2. Apply Manifests
```bash
kubectl apply -f infrastructure/kubernetes/namespace.yaml
kubectl apply -f infrastructure/kubernetes/configmap.yaml
kubectl apply -f infrastructure/kubernetes/
```

### 3. Configure Ingress
Point your domain to the `api-gateway` LoadBalancer service.

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`):
1. Lint & TypeScript build on PR
2. Docker image build & push to GHCR on `main`
3. Kubernetes deploy (configure cluster credentials)

## Monitoring

- **Prometheus**: Scrapes `/metrics` from each service
- **Grafana**: Import dashboards from `infrastructure/grafana/`
- **ELK**: Logs shipped via Logstash TCP port 5000

## Stripe Webhooks

For local testing:
```bash
stripe listen --forward-to localhost/api/payments/webhook
```

## Health Checks

All services expose `GET /health`. Gateway: `GET /health`.
