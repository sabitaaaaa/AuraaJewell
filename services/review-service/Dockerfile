FROM node:20-alpine AS builder
WORKDIR /app
COPY packages/shared ./packages/shared
COPY services/review-service ./services/review-service
WORKDIR /app/packages/shared && npm install && npm run build
WORKDIR /app/services/review-service
RUN npm install && npm run build
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/services/review-service/dist ./dist
COPY --from=builder /app/services/review-service/node_modules ./node_modules
COPY --from=builder /app/services/review-service/prisma ./prisma
EXPOSE 3005
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
