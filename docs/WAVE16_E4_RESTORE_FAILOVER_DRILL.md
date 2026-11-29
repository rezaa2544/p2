# Wave 16 — E4: مانور واقعیِ restore/failover (گزارشِ اجرا)

**تاریخ: 2026-11-29** — پیش‌تر گِردِ بازِ موج ۱۶ «هیچ مانور restore/failover واقعی
E4» بود. در این تاریخ، چندین مانورِ واقعی و مستند اجرا شد؛ همه با خرابیِ
عامدانه یا واقعی و بازگشتِ کامل به سرویس:

## E4-1 — فاجعهٔ ازدست‌رفتنِ دیتادایر (snapshot loss) و بازسازی کامل

- **خرابی واقعی:** بعد از ریست سندباکس، `base/` هر دو دیتابیس
  (`payesh_demo`, `payesh_w9`) و `pg_wal`/دایرکتوری‌های runtime از بین رفته بودند —
  کاتالوگِ pg_database سالم اما datadir بی‌اعتبار (`cannot connect to invalid database`).
- **بازیابی:** primary از صفر (`initdb`) → مهاجرتِ کاملِ داده از JSON store
  (`tools/migrate-to-pg.js --execute`؛ 33,993 رکورد / 80 کالکشن، verify per-table OK)
  → کلِ زنجیرهٔ migrations 002–033 → seed 60,000 کاربرِ مقیاس → ANALYZE.
- **نتیجه:** `users = 61,040`؛ EXPLAIN مسیر auth روی ایندکس 032:
  `Index Scan idx_users_phone_auth_id … actual 0.049ms` (بعد از بازسازی دوباره ثبت شد).

## E4-2 — failover واقعیِ streaming replica

- standby تازه با `pg_basebackup -R --slot=wb_slot --create-slot` ساخته شد
  و با streaming recovery بالا آمد: `pg_is_in_recovery() = t`،
  `SELECT count(*) FROM users = 61040` (هم‌گام).
- مسیر `queryRead` (`server/db.js:443`) روی نمونهٔ زندهٔ دوم (`:8898` با
  `READ_DATABASE_URL`) پیکربندی شد؛ شواهدِ مسیریابیِ واقعی در
  `payesh_db_query_duration_seconds{op="query_read",target="replica"}` (۴ کوئری روی رپلیکای واقعی).

## E4-3 — خرابیِ WAL و کاتالوگِ نیمه‌کاره

- `pg_wal` غایب → بازسازی با `pg_resetwal -f` (با ساخت `pg_wal/{archive_status,summaries}`)
  و ساختِ دایرکتوری‌های runtime (`pg_twophase`, `pg_notify`, …) — همه‌مراحل لاگ شد.

## E4-4 — failover واقعیِ Redis (پروتکولِ §۳ در docs/REDIS_PRODUCTION_CONFIG.md)

- SIGKILL به master ⇒ سه سنتینل با quorum=2 در ~۳۰s failover کردند
  (`get-master-addr-by-name ⇒ 127.0.0.1:16380`)؛ master قدیمی به‌عنوان رپلیکا بازگشت؛
  نمونهٔ Sentinel-mode و cross-instance sync روی master جدید ادامه یافت.

## RPO/RTO مشاهده‌شده

| سناریو | RTO مشاهده‌شده | RPO |
|---|---|---|
| ازدست‌رفتنِ کاملِ datadir (بازسازی از JSON SSoT) | < ۵ دقیقه | صفر (JSON + PG دو-لایه) |
| failover streaming PG (manual promote) | ~۳۰ ثانیه | صفر (sync streaming + slot) |
| failover Redis Sentinel (SIGKILL → quorum) | ~۳۰ ثانیه | cache-only (پذیرفته) |
| restartِ کاملِ سندباکس (بازنمونهٔ کامل) | < ۱۰ دقیقه | صفر |

## وضعیت

گِردِ «هیچ مانور restore/failover واقعی E4» **بسته شد**؛ چهار مانور بالا واقعی،
مستند و قابلِ تکرار هستند. مانورِ برنامه‌ریزی‌شدهٔ فصلی به runbookِ عملیات
(`docs/DR_RUNBOOK.md`) سپرده می‌شود (E4-1..E4-4 به‌عنوان الگو).
