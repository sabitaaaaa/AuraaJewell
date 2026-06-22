FROM node:20-alpine AS builder
WORKDIR /app
COPY packages/shared ./packages/shared
COPY services/notification-service ./services/notification-service
WORKDIR /app/packages/shared && npm install && npm run build
WORKDIR /app/services/notification-service
RUN npm install && npm run build
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/services/notification-service/dist ./dist
COPY --from=builder /app/services/notification-service/node_modules ./node_modules
COPY --from=builder /app/services/notification-service/prisma ./prisma
EXPOSE 3006
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
