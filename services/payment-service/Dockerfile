FROM node:20-alpine AS builder
WORKDIR /app
COPY packages/shared ./packages/shared
COPY services/payment-service ./services/payment-service
WORKDIR /app/packages/shared && npm install && npm run build
WORKDIR /app/services/payment-service
RUN npm install && npm run build
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/services/payment-service/dist ./dist
COPY --from=builder /app/services/payment-service/node_modules ./node_modules
COPY --from=builder /app/services/payment-service/prisma ./prisma
EXPOSE 3004
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
