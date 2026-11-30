#!/usr/bin/env bash
# Checklist 2.1 — Restore Drill: pg_dump -Fc → drop → pg_restore، اندازه‌گیریِ زمان
# قرارداد: DATABASE_URL به دیتابیسِ admin اشاره می‌کند؛ SRC دیتابیسِ اهداف است.
set -euo pipefail
PGBIN="${PGBIN:-/usr/lib/postgresql/17/bin}"
DATABASE_URL="${DATABASE_URL:?DATABASE_URL لازم است}"
SRC="${SRC:-payesh_demo}"
DST="${DST:-payesh_drill}"
DUMP="${DUMP:-/var/tmp/restore-drill.dump}"
# پارسرِ URL ساده (بدونِ پسورد): postgres://user@host:port/db
if [[ "$DATABASE_URL" =~ ^postgres://([^@/]*)@([^:/]+):([0-9]+)/([^/?]+) ]]; then
  export PGUSER="${BASH_REMATCH[1]}" PGHOST="${BASH_REMATCH[2]}" PGPORT="${BASH_REMATCH[3]}"
fi
T0=$(date +%s)
"$PGBIN/pg_dump" "$SRC" -Fc -f "$DUMP"
T1=$(date +%s)
"$PGBIN/psql" "$DATABASE_URL" -q -c "DROP DATABASE IF EXISTS $DST" -c "CREATE DATABASE $DST"
"$PGBIN/pg_restore" -d "$DST" "$DUMP" -j 2 --no-owner > /dev/null 2>&1
T2=$(date +%s)
CNT=$("$PGBIN/psql" -d "$SRC" -tAc "SELECT count(*) FROM users" 2>/dev/null || echo 0)
CNT2=$("$PGBIN/psql" -d "$DST" -tAc "SELECT count(*) FROM users" 2>/dev/null || echo 0)
if [ "$CNT" != "$CNT2" ]; then echo "DRILL restore: FAIL (rows src=$CNT dst=$CNT2)"; exit 1; fi
if [ "$CNT" = "0" ]; then echo "DRILL restore: FAIL — منبع خالی است (SRC اشتباه؟)"; exit 1; fi
echo "DRILL restore: PASS — dump=$((T1-T0))s restore=$((T2-T1))s total=$((T2-T0))s rows(users)=$CNT2 dump_bytes=$(stat -c%s "$DUMP") [SIM — گیتِ واقعی روی دیتای ~50GB پایلوت]"
"$PGBIN/psql" "$DATABASE_URL" -q -c "DROP DATABASE IF EXISTS $DST" || true
