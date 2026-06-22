FROM node:20-alpine AS builder
WORKDIR /app
COPY packages/shared ./packages/shared
COPY services/product-service ./services/product-service
WORKDIR /app/packages/shared
RUN npm install && npm run build
WORKDIR /app/services/product-service
RUN npm install
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/services/product-service/dist ./dist
COPY --from=builder /app/services/product-service/node_modules ./node_modules
COPY --from=builder /app/services/product-service/package.json ./
COPY --from=builder /app/services/product-service/prisma ./prisma
ENV NODE_ENV=production
EXPOSE 3002
HEALTHCHECK CMD wget -qO- http://localhost:3002/health || exit 1
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
