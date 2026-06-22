#!/bin/sh
set -e

PORT="${SERVICE_PORT:-3000}"
export PORT

echo "==> Waiting for MongoDB at mongodb:27017 ..."
TRIES=0
until node -e "
  const net = require('net');
  const s = net.createConnection(27017, 'mongodb');
  s.on('connect', () => { s.destroy(); process.exit(0); });
  s.on('error', () => process.exit(1));
"; do
  TRIES=$((TRIES + 1))
  if [ "$TRIES" -gt 30 ]; then
    echo "ERROR: MongoDB did not become ready in time"
    exit 1
  fi
  echo "    MongoDB not ready yet... ($TRIES/30)"
  sleep 2
done
echo "==> MongoDB is ready"

echo "==> Pushing Prisma schema to MongoDB..."
npx prisma db push --accept-data-loss

if [ -f "prisma/seed.ts" ]; then
  echo "==> Running seed (if not already seeded)..."
  npx tsx prisma/seed.ts 2>/dev/null || true
fi

echo "==> Starting service on port ${PORT}..."
exec node dist/index.js
