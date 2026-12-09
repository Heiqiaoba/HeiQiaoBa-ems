#!/bin/bash
# 一键启动 HeiQiaoBa EMS 本地开发环境：Colima(Docker) → MongoDB → 后端 → 前端。
# 重复执行安全：已运行的服务会跳过；PID 记录到 .dev-pids 供 stop.sh 精确关闭。
# 对齐个人博客项目（HeiQiaoBa-personal-site）的脚本规范。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$ROOT/.dev-pids"
BACKEND_PORT="${BACKEND_PORT:-4000}"
FRONTEND_PORT="${FRONTEND_PORT:-5174}"
MONGO_CONTAINER="heiqiaoba-ems-mongo"
COMPOSE_FILE="$ROOT/server/docker/docker-compose.yml"

cd "$ROOT"

echo "==> [1/4] 检查 Docker 引擎 (Colima)"
if colima status >/dev/null 2>&1; then
  echo "    Colima 已在运行"
else
  echo "    启动 Colima..."
  colima start --cpu 2 --memory 4 >/tmp/colima-start.log 2>&1
  echo "    Colima 已启动"
fi

echo "==> [2/4] 启动 MongoDB"
docker compose -f "$COMPOSE_FILE" up -d mongo >/dev/null
for i in $(seq 1 40); do
  status="$(docker inspect -f '{{.State.Health.Status}}' "$MONGO_CONTAINER" 2>/dev/null || echo starting)"
  [ "$status" = "healthy" ] && break
  sleep 1
done
echo "    MongoDB: $status (localhost:27017)"

# 启动服务：若端口已有监听则跳过。
# 新启动的 PID 写入临时文件；若两个服务都已在运行，保留原 PID 文件不动，
# 避免重复执行 start.sh 把 stop.sh 依赖的 PID 记录清空。
NEW_PIDS="$(mktemp)"
trap 'rm -f "$NEW_PIDS"' EXIT
start_service() {
  local name="$1" dir="$2" port="$3" log="$4" script="$5"
  # Vite 在 macOS 上默认监听 IPv6 (::1)，同时检查 IPv4/IPv6，避免重复启动
  if nc -z -w 1 127.0.0.1 "$port" >/dev/null 2>&1 || nc -z -w 1 ::1 "$port" >/dev/null 2>&1; then
    echo "    $name 已在运行 (:$port)"
    return
  fi
  echo "    启动 $name (:$port)..."
  (cd "$dir" && nohup npm run "$script" >"$log" 2>&1 & echo $! >>"$NEW_PIDS")
}

# 首次运行：安装依赖（若 node_modules 不存在）
for dir in server client; do
  if [ ! -d "$ROOT/$dir/node_modules" ]; then
    echo "==> 安装 $dir 依赖..."
    (cd "$ROOT/$dir" && npm install --no-audit --no-fund)
  fi
done

echo "==> [3/4] 启动后端"
start_service "后端" "$ROOT/server" "$BACKEND_PORT" /tmp/heiqiaoba-ems-backend.log dev

echo "==> [4/4] 启动前端"
start_service "前端" "$ROOT/client" "$FRONTEND_PORT" /tmp/heiqiaoba-ems-frontend.log dev

# 只有新启动了服务才更新 PID 文件，否则保留原有记录
if [ -s "$NEW_PIDS" ]; then
  # 合并已有但仍在运行的 PID（避免丢失先启动服务的记录）
  if [ -f "$PID_FILE" ]; then
    while read -r old; do
      [ -n "$old" ] || continue
      kill -0 "$old" 2>/dev/null && echo "$old" >>"$NEW_PIDS"
    done <"$PID_FILE"
  fi
  cp "$NEW_PIDS" "$PID_FILE"
fi

echo "==> 等待服务就绪..."
for i in $(seq 1 30); do
  curl -sf "http://127.0.0.1:$BACKEND_PORT/api/v1/health" >/dev/null 2>&1 && break
  sleep 1
done
if curl -sf "http://127.0.0.1:$BACKEND_PORT/api/v1/health" >/dev/null 2>&1; then
  echo "    后端健康检查通过"
else
  echo "    ⚠️  后端可能未就绪，请查看日志 /tmp/heiqiaoba-ems-backend.log"
fi

echo ""
echo "✅ HeiQiaoBa EMS 启动完成"
echo "   前端:    http://localhost:$FRONTEND_PORT"
echo "   后端:    http://localhost:$BACKEND_PORT"
echo "   健康检查: http://localhost:$BACKEND_PORT/api/v1/health"
echo "   MongoDB: localhost:27017"
echo "   日志:    /tmp/heiqiaoba-ems-backend.log  /tmp/heiqiaoba-ems-frontend.log"
echo "   关闭:    ./scripts/stop.sh"
