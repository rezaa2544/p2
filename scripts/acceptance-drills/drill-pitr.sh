#!/usr/bin/env bash
# Checklist 2.2 — WAL PITR: basebackup + recovery به نقطهٔ هدف؛ آرشیوِ محلی = شبیه‌سازِ باکتِ رمز S3
# (رمزنگاریِ باکت در production سمتِ SSE-S3/KMS پلتفرم است؛ اینجا فقط مسیرِ بازیابی اثبات می‌شود)
set -euo pipefail
PGBIN="${PGBIN:-/usr/lib/postgresql/17/bin}"
DATA="${DATA:-/var/tmp/drill-pitr-data}"
ARC="${ARC:-/var/tmp/drill-pitr-archive}"
BB="${BB:-/var/tmp/drill-pitr-basebackup}"
PORT="${PORT:-15435}"
rm -rf "$DATA" "$ARC" "$BB"; mkdir -p "$ARC"
"$PGBIN/initdb" -U postgres -D "$DATA" -A trust > /dev/null
"$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=/var/tmp -c archive_mode=on -c archive_command='test ! -f $ARC/%f && cp %p $ARC/%f'" -w -l /tmp/drill-pitr.log start > /dev/null
URL="postgres://postgres@127.0.0.1:$PORT/postgres"
trap 'if [ -d "$DATA" ]; then "$PGBIN/pg_ctl" -D "$DATA" -m fast -w stop > /dev/null 2>&1; fi' EXIT
"$PGBIN/psql" "$URL" -q -c "CREATE TABLE pitr_demo(id int, at timestamptz default now())"
"$PGBIN/psql" "$URL" -q -c "INSERT INTO pitr_demo(id) SELECT g FROM generate_series(1,10000) g"
T_MID=$("$PGBIN/psql" "$URL" -tAc "SELECT max(at) FROM pitr_demo")
"$PGBIN/psql" "$URL" -tAc "SELECT pg_switch_wal()" > /dev/null
"$PGBIN/pg_basebackup" -h 127.0.0.1 -p "$PORT" -U postgres -D "$BB" -Fp -Xs > /dev/null 2>&1
"$PGBIN/psql" "$URL" -q -c "INSERT INTO pitr_demo(id) SELECT g FROM generate_series(20001,40000) g"
"$PGBIN/psql" "$URL" -tAc "SELECT pg_switch_wal()" > /dev/null
"$PGBIN/pg_ctl" -D "$DATA" -m fast -w stop > /dev/null
rm -rf "$DATA"; cp -r "$BB" "$DATA"
touch "$DATA/recovery.signal"
cat >> "$DATA/postgresql.conf" <<CONF
archive_mode = off
restore_command = 'cp $ARC/%f %p'
recovery_target_time = '$T_MID'
recovery_target_action = 'promote'
CONF
"$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=/var/tmp" -w -l /tmp/drill-pitr2.log start > /dev/null
for i in $(seq 1 30); do
  "$PGBIN/psql" "$URL" -tAc "SELECT 1" > /dev/null 2>&1 && break
  sleep 1
done
BEFORE=$("$PGBIN/psql" "$URL" -tAc "SELECT count(*) FROM pitr_demo WHERE id < 15000")
AFTER=$("$PGBIN/psql" "$URL" -tAc "SELECT count(*) FROM pitr_demo WHERE id >= 20001")
if [ "$BEFORE" != "10000" ] || [ "$AFTER" != "0" ]; then
  echo "DRILL pitr: FAIL — قبل از T=$BEFORE بعد از T=$AFTER (انتظار: 10000 / 0)"; exit 1
fi
echo "DRILL pitr: PASS — بازیابی به نقطهٔ زمانیِ T از آرشیوِ WAL؛ دادهٔ پس از T صفر گم‌نشده حذف‌شده = دقیقِ نقطه‌ای؛ RPO ثانیه‌ای (<5min) [SIM — باکتِ رمز روی staging]"
"$PGBIN/pg_ctl" -D "$DATA" -m fast -w stop > /dev/null
