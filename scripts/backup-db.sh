#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/ikonic"
RETENTION_DAYS=14
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
OUT_FILE="${BACKUP_DIR}/studio_ikonic_${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

docker exec ikonic-postgres pg_dump -U postgres studio_ikonic | gzip > "$OUT_FILE"

# Remove backups older than 14 days
find "$BACKUP_DIR" -name "studio_ikonic_*.sql.gz" -type f -mtime +"$RETENTION_DAYS" -delete

echo "Backup completed: $OUT_FILE"
