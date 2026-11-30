#!/usr/bin/env bash
# Checklist 3.3/3.6 — Soak: نرخِ خطا + شیبِ RSS در بازه؛ خروجی CSV: t,code,rss_kb
# production: DURATION=86400 (24h). اینجا: پیش‌فرض 900s (SIM).
set -uo pipefail
BASE="${BASE:-http://127.0.0.1:8899}"
DURATION="${DURATION:-900}"
INTERVAL="${INTERVAL:-5}"
PIDFILE="${PIDFILE:-/tmp/drill-soak-server.pid}"
CSVFILE="${CSVFILE:-/tmp/soak.csv}"
: > "$CSVFILE"
T0=$(date +%s); OK=0; FAIL=0
while [ $(( $(date +%s) - T0 )) -lt "$DURATION" ]; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "$BASE/api/health" || echo 000)
  if [ "$CODE" = "200" ]; then OK=$((OK+1)); else FAIL=$((FAIL+1)); fi
  RSS=$(ps -o rss= -p "$(cat "$PIDFILE" 2>/dev/null || echo 0)" 2>/dev/null | tr -d ' ')
  echo "$(( $(date +%s) - T0 )),$CODE,${RSS:-0}" | tee -a "$CSVFILE"
  sleep "$INTERVAL"
done
TOTAL=$((OK+FAIL))
ERRPCT=$(awk "BEGIN{printf \"%.3f\", $FAIL*100/$TOTAL}")
RSS_FIRST=$(grep -oE '^[0-9]+,[0-9]+,[0-9]+' "$CSVFILE" | head -1 | cut -d, -f3)
RSS_LAST=$(grep -oE '^[0-9]+,[0-9]+,[0-9]+' "$CSVFILE" | tail -1 | cut -d, -f3)
echo "DRILL soak: duration=${DURATION}s samples=$TOTAL ok=$OK fail=$FAIL err%=$ERRPCT rss_first=${RSS_FIRST:-?} rss_last=${RSS_LAST:-?} [SIM(duration) — گیت: 24h با خطای <0.1% و شیبِ افقی]"
