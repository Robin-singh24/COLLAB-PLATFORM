#!/bin/sh
echo "Waiting for database..."
# Wait for database to be ready
while ! npx prisma db push --skip-generate; do
  echo "Database not ready, waiting..."
  sleep 2
done

echo "Running migrations..."
npx prisma migrate deploy
npx prisma generate

echo "Starting application..."
exec "$@"