# Aura Gems — Architecture Documentation

## Overview

Aura Gems is a cloud-native luxury jewelry commerce platform built as a single storefront with modular backend components. The system keeps the customer experience unified while separating concerns internally through service layers, shared infrastructure, and background processing.

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Client
        FE[React Frontend]
    end

    subgraph Gateway
        NGINX[NGINX API Gateway<br/>Rate Limiting · Load Balance]
    end

    subgraph Backend
        APP[Modular Backend API]
        JOBS[Background Jobs & Queue Processing]
    end

    subgraph Data
        REDIS[Redis Cache]
        M[(MongoDB Data Stores)]
    end

    subgraph Observability
        PROM[Prometheus]
        GRAF[Grafana]
        ELK[ELK Stack]
    end

    FE --> NGINX
    NGINX --> APP
    APP --> REDIS
    APP --> M
    APP --> JOBS
    JOBS --> REDIS
    APP --> PROM
    PROM --> GRAF
```

## Design Decisions

### 1. Modular Backend Architecture
- **Why**: Easier delivery for a single product team, simpler local development, and a single storefront experience
- **Trade-off**: Less independent scaling than a distributed system, offset by clean boundaries and shared infrastructure

### 2. MongoDB Collections with Prisma ORM
- **Why**: Flexible schema for product metadata, fast iteration, Prisma type-safety
- **Relations**: Prisma models document-style relations while the application enforces cross-collection consistency

### 3. NGINX over Kong
- **Why**: Simpler local dev, proven load balancing, lower resource footprint for portfolio
- **Production**: Kong can replace NGINX for advanced plugins (OAuth2, ACL)

### 4. JWT + Refresh Tokens
- **Access token**: 15 min (stateless verification across services)
- **Refresh token**: Stored in sessions collection, rotatable on refresh

### 5. Circuit Breaker Pattern
- Implemented in `@aura-gems/shared` for outbound HTTP calls and third-party integrations

### 6. Clean Architecture by Domain
```
src/
├── controllers/   # HTTP layer
├── services/      # Business logic
├── repositories/  # Data access
├── middleware/    # Cross-cutting concerns
└── lib/           # Infrastructure (Prisma, clients)
```

## Security Architecture

| Layer | Protection |
|-------|------------|
| Gateway | Rate limiting, security headers, CORS |
| Services | Helmet, bcrypt passwords, JWT validation |
| Data | Prisma parameterized queries (NoSQL injection prevention) |
| Auth | RBAC (CUSTOMER, ADMIN, SUPER_ADMIN) |

## Scalability

- **Horizontal**: K8s HPA on CPU, multiple gateway replicas
- **Caching**: Redis for product listings, analytics dashboard
- **Async**: Order notifications, analytics via queue-based background jobs

## Real-Time Features

- WebSocket server for live order status updates
