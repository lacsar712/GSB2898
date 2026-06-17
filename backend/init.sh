#!/bin/bash
set -e

echo "Waiting for database..."
until python - <<'PY'
import os
import sys
import psycopg2

try:
    psycopg2.connect(
        dbname=os.environ.get("DB_NAME", "warehouse_db"),
        user=os.environ.get("DB_USER", "postgres"),
        password=os.environ.get("DB_PASS", "postgres"),
        host=os.environ.get("DB_HOST", "db"),
        port="5432",
    ).close()
except psycopg2.OperationalError:
    sys.exit(1)
PY
do
  echo "Database is unavailable - sleeping"
  sleep 2
done
echo "Database is up"

echo "Applying migrations..."
python manage.py migrate

echo "Creating superuser if not exists..."
python manage.py shell <<'EOF'
from django.contrib.auth.models import User
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', '123456789')
    print("Superuser created.")
else:
    print("Superuser already exists.")
EOF

echo "Starting server..."
exec python manage.py runserver 0.0.0.0:8000
