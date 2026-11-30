#!/usr/bin/env bash
# Checklist 2.3 — مهاجرتِ DDL بدونِ قفلِ طولانی: CREATE INDEX CONCURRENTLY روی جدولِ بزرگ
# سنجه: زمانِ ساخت + سالم‌ماندنِ خواننده‌های هم‌زمان (مسیرِ CONCURRENTLY قفلِ ACCESS EXCLUSIVE کلِ جدول ندارد)
set -euo pipefail
PGBIN="${PGBIN:-/usr/lib/postgresql/17/bin}"
ROWS="${ROWS:-2000000}"
DATA="${DATA:-/var/tmp/drill-ddl-data}"; PORT="${PORT:-15436}"
rm -rf "$DATA"; mkdir -p "$DATA"
"$PGBIN/initdb" -U postgres -D "$DATA" -A trust > /dev/null
"$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=/var/tmp" -w -l /tmp/drill-ddl.log start > /dev/null
URL="postgres://postgres@127.0.0.1:$PORT/postgres"
"$PGBIN/psql" "$URL" -q -c "CREATE TABLE hw_submissions(id bigserial primary key, school_id int, graded_by int, size int, created timestamptz default now())"
"$PGBIN/psql" "$URL" -q -c "INSERT INTO hw_submissions(school_id,graded_by,size) SELECT g%50, g%7, g%9999 FROM generate_series(1,$ROWS) g"
# خوانندهٔ هم‌زمان در پس‌زمینه: حلقهٔ SELECT + ثبتِ خرابی
( END=$((SECONDS+90)); FAILS=0
  while [ $SECONDS -lt $END ]; do
    "$PGBIN/psql" "$URL" -tAc "SELECT count(*) FROM hw_submissions WHERE school_id=3" > /dev/null || FAILS=$((FAILS+1))
    sleep 0.3
  done; echo "READER_FAILS=$FAILS" > /tmp/drill-ddl-reader.txt ) &
READER=$!
T0=$(date +%s)
"$PGBIN/psql" "$URL" -q -c "CREATE INDEX CONCURRENTLY idx_hw_school_created ON hw_submissions(school_id, created DESC)"
T1=$(date +%s)
wait $READER 2>/dev/null || true
RF=$(grep -o '[0-9]*' /tmp/drill-ddl-reader.txt 2>/dev/null || echo "?")
if [ "$RF" != "0" ]; then echo "DRILL migration-ddl: FAIL — خواننده $RF بار شکست خورد"; exit 1; fi
echo "DRILL migration-ddl: PASS — CREATE INDEX CONCURRENTLY روی $ROWS ردیف در $((T1-T0))s؛ خوانندهٔ هم‌زمان: صفر شکست [SIM(scale=$ROWS) — گیتِ واقعی روی ~50GB پایلوت]"
"$PGBIN/pg_ctl" -D "$DATA" -m fast -w stop > /dev/null
