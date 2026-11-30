#!/usr/bin/env bash
# Checklist 4.3 — Rollback drill: از build جدید به build قبلی روی همان پورت — هدف: healthy < 120s
# NEW_DIR / OLD_DIR = دو checkout از p2 (مثلاً HEAD و origin/main^)
set -uo pipefail
NEW_DIR="${NEW_DIR:?مسیرِ checkout جدید}"
OLD_DIR="${OLD_DIR:?مسیرِ checkout قبلی}"
PORT="${PORT:-8899}"
BASE="http://127.0.0.1:$PORT"
LOG="${LOG:-/tmp/drill-rollback.log}"
boot() {
  ( cd "$1" && PORT="$PORT" PAYESH_DEMO_CODE=1 \
      REDIS_URL="${REDIS_URL:-redis://127.0.0.1:6379}" \
      DATABASE_URL="${DATABASE_URL:-}" \
      node server/index.js >> "$LOG" 2>&1 & echo $! > /tmp/drill-rollback.pid )
}
wait_healthy() {
  for i in $(seq 1 120); do
    [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$BASE/api/health" || echo 000)" = "200" ] && return 0
    sleep 1
  done
  return 1
}
boot "$NEW_DIR"
wait_healthy || { echo "DRILL rollback: FAIL (build جدید healthy نشد)"; exit 1; }
echo "build جدید: healthy"
T0=$(date +%s)
kill -TERM "$(cat /tmp/drill-rollback.pid)" 2>/dev/null || true
sleep 1
boot "$OLD_DIR"
wait_healthy || { echo "DRILL rollback: FAIL (build قبلی healthy نشد)"; exit 1; }
T1=$(date +%s); DT=$((T1 - T0))
kill -TERM "$(cat /tmp/drill-rollback.pid)" 2>/dev/null || true
if [ "$DT" -lt 120 ]; then
  echo "DRILL rollback: PASS — time_to_healthy=${DT}s (هدفِ گیت: <120s)"
else
  echo "DRILL rollback: FAIL — time_to_healthy=${DT}s (>120s)"
fi
