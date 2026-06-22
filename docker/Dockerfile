# Build any microservice: docker build --build-arg SERVICE_DIR=services/auth-service -f docker/Dockerfile .
ARG SERVICE_DIR=services/auth-service
ARG SERVICE_PORT=3001

FROM node:20-alpine AS builder
ARG SERVICE_DIR
WORKDIR /app

RUN apk add --no-cache openssl libc6-compat

# Build shared package
COPY packages/shared/package.json packages/shared/tsconfig.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src/
RUN cd packages/shared && npm install && npm run build

# Build microservice
COPY ${SERVICE_DIR} ./service/
WORKDIR /app/service
RUN npm install file:../packages/shared --legacy-peer-deps && npm install --legacy-peer-deps
ENV DATABASE_URL="mongodb://mongodb:27017/aura_build?directConnection=true"
RUN npm run build

FROM node:20-alpine
ARG SERVICE_DIR
ARG SERVICE_PORT
WORKDIR /app

RUN apk add --no-cache openssl wget
RUN npm install -g prisma@5.19.0 tsx@4.19.0

COPY --from=builder /app/service/dist ./dist
COPY --from=builder /app/service/node_modules ./node_modules
COPY --from=builder /app/service/package.json ./
COPY --from=builder /app/service/prisma ./prisma
COPY --from=builder /app/packages/shared ./packages/shared

COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENV SERVICE_PORT=${SERVICE_PORT}
EXPOSE ${SERVICE_PORT}

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:${SERVICE_PORT}/health || exit 1

ENTRYPOINT ["/entrypoint.sh"]
