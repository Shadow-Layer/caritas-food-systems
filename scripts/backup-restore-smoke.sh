#!/usr/bin/env bash
set -euo pipefail

container="${1:-caritas-postgres}"
restore_db="${2:-caritas_restore_smoke}"

podman container exists "$container" >/dev/null 2>&1 ||
  { echo "Refusing restore smoke: container $container is not running" >&2; exit 1; }

dump="/tmp/caritas-backup-restore-smoke.dump"
podman exec "$container" pg_dump -U caritas -d caritas -Fc -f "$dump"
podman exec "$container" dropdb -U caritas --if-exists "$restore_db"
podman exec "$container" createdb -U caritas "$restore_db"
podman exec "$container" pg_restore -U caritas -d "$restore_db" --clean --if-exists "$dump"
podman exec "$container" psql -U caritas -d "$restore_db" -tAc \
  "select count(*) || ':' || count(*) filter (where status='PUBLISHED') from listings;"
