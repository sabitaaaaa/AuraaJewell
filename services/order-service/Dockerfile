FROM node:20-alpine AS builder
WORKDIR /app
COPY packages/shared ./packages/shared
COPY services/order-service ./services/order-service
WORKDIR /app/packages/shared && npm install && npm run build
WORKDIR /app/services/order-service
RUN npm install && npm run build
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/services/order-service/dist ./dist
COPY --from=builder /app/services/order-service/node_modules ./node_modules
COPY --from=builder /app/services/order-service/prisma ./prisma
EXPOSE 3003
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
