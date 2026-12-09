#!/bin/bash
# 备份脚本：MongoDB 数据库（heiqiaoba_ems），打包成单个 tar.gz。
#
# 用法：
#   ./scripts/backup.sh [输出目录]
# 默认输出到 ./backups/。
#
# 恢复：
#   1. 解压：tar xzf backup-xxx.tar.gz -C restore/
#   2. 数据库：docker compose -f server/docker/docker-compose.yml exec -T mongo \
#        mongorestore --db heiqiaoba_ems --drop --archive < restore/database.archive
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="${1:-$ROOT/backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
CONTAINER="heiqiaoba-ems-mongo"
COMPOSE_FILE="$ROOT/server/docker/docker-compose.yml"

mkdir -p "$OUT_DIR"

echo "==> 导出 MongoDB..."
# 从 .env 读取库名（若存在），否则用默认值
DB_NAME="heiqiaoba_ems"
if [ -f "$ROOT/server/.env" ]; then
  set -a
  # shellcheck disable=SC1090
  source "$ROOT/server/.env"
  set +a
  DB_NAME="$(echo "${MONGODB_URI:-mongodb://127.0.0.1:27017/heiqiaoba_ems}" | sed 's#.*/##' | cut -d'?' -f1)"
fi

if ! docker ps --format '{{.Names}}' 2>/dev/null | grep -q "^$CONTAINER$"; then
  echo "    ⚠️  MongoDB 容器未运行，请先执行 ./scripts/start.sh"
  exit 1
fi

# 用 docker compose exec -T（禁用 TTY，便于重定向到文件）
docker compose -f "$COMPOSE_FILE" exec -T mongo mongodump --quiet --db "$DB_NAME" --archive >"$WORK/database.archive"
echo "数据库导出完成: $(wc -c < "$WORK/database.archive") bytes"

echo "==> 打包..."
tar czf "$OUT_DIR/backup-$STAMP.tar.gz" -C "$WORK" database.archive
echo "✅ 备份完成: $OUT_DIR/backup-$STAMP.tar.gz"
