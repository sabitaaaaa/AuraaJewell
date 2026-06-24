# Aura Gems — Luxury Jewelry E-Commerce Platform

A production-ready, cloud-native jewelry commerce platform built as a single storefront with modular backend components. Built with React, Node.js, MongoDB, Redis, Docker, and Kubernetes.

![Architecture](docs/architecture.md)

## Features

### Customer Experience

- Luxury responsive UI with dark/light mode
- Product catalog with advanced search & filters
- AI-powered product recommendations
- Wishlist & shopping cart
- Secure Stripe checkout
- Real-time order tracking (WebSockets)
- Product reviews & ratings
- Virtual try-on module
- Live gold price ticker

### Admin Dashboard

- Sales analytics & revenue charts
- Product & inventory management
- Order management with status updates
- Coupon management
- Reviews moderation
- Low stock alerts

### Platform Capabilities

- Single storefront with modular backend services
- Background jobs and event processing
- NGINX gateway with rate limiting & load balancing
- JWT + refresh token authentication with RBAC
- Redis caching
- Cloudinary image uploads
- Prometheus + Grafana monitoring
- ELK centralized logging
- Circuit breaker pattern
- CI/CD with GitHub Actions

## Tech Stack

| Layer          | Technology                                           |
| -------------- | ---------------------------------------------------- |
| Frontend       | React 18, Vite, Tailwind CSS, Zustand, Framer Motion |
| Backend        | Node.js, Express, TypeScript, Prisma                 |
| Database       | MongoDB (per service)                                |
| Cache          | Redis                                                |
| Message Broker | RabbitMQ                                             |
| API Gateway    | NGINX                                                |
| Payments       | Stripe                                               |
| Images         | Cloudinary                                           |
| Containers     | Docker, Docker Compose                               |
| Orchestration  | Kubernetes                                           |
| Monitoring     | Prometheus, Grafana                                  |
| Logging        | Elasticsearch, Logstash, Kibana                      |
| CI/CD          | GitHub Actions                                       |

## Project Structure

aura-gems/
├── frontend/ # React SPA
├── packages/shared/ # Shared utilities (redis, logger, messaging)
├── services/
│ ├── auth-service/ # Users, JWT, RBAC, wishlist
│ ├── product-service/ # Catalog, inventory, coupons, gold price
│ ├── order-service/ # Orders, invoices, WebSockets
│ ├── payment-service/ # Stripe integration
│ ├── review-service/ # Ratings & moderation
│ ├── notification-service/ # Email notifications and alerts
│ └── analytics-service/ # Dashboard metrics
├── infrastructure/
│ ├── nginx/ # API Gateway config
│ ├── kubernetes/ # K8s manifests
│ ├── prometheus/ # Metrics scraping
│ ├── grafana/ # Dashboards
│ └── elk/ # Log pipeline
├── docs/ # Architecture, API, deployment guides
├── docker-compose.yml
└── .github/workflows/ # CI/CD pipeline

````

## Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Node.js 20+](https://nodejs.org/)

### 1. Clone & Configure
```powershell
cd JewelSync
Copy-Item .env.example .env
````

### 2. Start Docker Desktop

Docker must be **running** (whale icon in system tray).

### 3. Start All Services

```powershell
.\scripts\start.ps1
# OR: docker compose up -d --build
```

Uses **one MongoDB** server with logical databases for each backend domain (`aura_auth`, `aura_products`, etc.).  
Seeds run automatically on first boot.

### 4. Access the Application

| Service                | URL                                                                 |
| ---------------------- | ------------------------------------------------------------------- |
| **Storefront**         | http://localhost:5173                                               |
| **API Gateway**        | http://localhost/api                                                |
| **MongoDB**            | mongodb://localhost:27017                                           |
| **RabbitMQ UI**        | http://localhost:15672 (aura / aura_secret)                         |
| **Grafana** (optional) | `docker compose --profile monitoring up -d` → http://localhost:3000 |

### Demo Login

- **Admin**: `admin@auragems.com` / `Admin@123`
- **Customer**: `customer@auragems.com` / `Customer@123`
- **Coupon**: `AURA10` (10% off orders over $500)

## Development (Without Docker)

```powershell
# Terminal 1 - Infrastructure only
docker compose up -d mongodb redis rabbitmq

# Terminal 2 - Shared package
cd packages/shared; npm install; npm run build

# Terminal 3 - Auth (set MongoDB URL to localhost)
cd services/auth-service
$env:DATABASE_URL="mongodb://127.0.0.1:27017/aura_auth"
npm install; npx prisma db push; npm run prisma:seed; npm run dev

# Terminal 4 - Product service
cd services/product-service
$env:DATABASE_URL="mongodb://127.0.0.1:27017/aura_products"
npm install; npx prisma db push; npm run prisma:seed; npm run dev

# Terminal 5 - Frontend
cd frontend; npm install; npm run dev
```

## Documentation

- [Architecture & Design Decisions](docs/architecture.md)
- [API Reference](docs/api.md)
- [Database ER Diagrams](docs/database-design.md)
- [Deployment Guide](docs/deployment.md)

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (15 min) + refresh tokens (7 days)
- Helmet security headers on all services
- Rate limiting at API Gateway (10 req/s auth, 30 req/s API)
- Role-based access: CUSTOMER, ADMIN, SUPER_ADMIN
- Prisma ORM prevents injection attacks

## Architecture Highlights

```mermaid
sequenceDiagram
    participant C as Customer
    participant G as API Gateway
    participant O as Order Service
    participant P as Product Service
    participant Pay as Payment Service
    participant RMQ as RabbitMQ
    participant N as Notification Service

    C->>G: POST /orders
    G->>O: Create order
    O->>P: Validate stock
    O->>RMQ: order.created
    RMQ->>N: Send confirmation email
    C->>G: POST /payments/checkout
    G->>Pay: Stripe session
    Pay-->>RMQ: payment.completed
    RMQ->>O: Confirm order
    O-->>C: WebSocket order_update
```

## License

MIT — Built for portfolio and educational purposes.

---

**Aura Gems** — _Where Brilliance Meets Artistry_
This is it.
