#!/bin/bash
set -e

echo "Waiting for PostgreSQL..."
until pg_isready -h db -U vendorhub -d vendorhub > /dev/null 2>&1; do
  sleep 1
done
echo "PostgreSQL is ready."

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Running migrations..."
  python manage.py migrate --noinput
fi

exec "$@"
