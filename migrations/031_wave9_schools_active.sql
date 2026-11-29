-- ═══════════════════════════════════════════════════════════════════
-- 031_wave9_schools_active.sql — Wave 9 (باقیماندهٔ O(n) «مسیرهایِ
-- گران‌ق»): ایندکسِ جزئیِ فهرستِ مدارسِ فعالِ گزارشِ عمومی
--
-- server/public-report-sql.js گامِ اولِ گزارشِ عمومی را این‌طور می‌سازد:
--   SELECT id, name FROM schools WHERE active IS TRUE ORDER BY id
-- بدونِ ایندکس، Planner روی schools_pkey پایین می‌رود و **همهٔ ردیف‌ها**
-- را با فیلترِ active می‌سنجد (الگوی O(N) روی دیتاستِ ملیِ ~۱۰۰k مدرسه —
-- سنجشِ واقعیِ bench 2026-11-29: Execution 24.2ms، 1510 buffer،
-- «Rows Removed by Filter: 10000» در هر فراخوانی).
--
-- ایندکسِ جزئی فقط ردیف‌های فعال را نگه می‌دارد؛ ORDER BY id از خودِ
-- ترتیبِ کلید برمی‌آید ⇒ Index Scan بدونِ فیلتر و بدونِ heap fetch.
-- اندازه: فقط ردیف‌های فعال (~۹۰٪ اینجا)؛ در تولید به نسبتِ مدارسِ
-- فعالِ واقعی.
--
-- مسیرِ اعمال در تولید: CREATE INDEX CONCURRENTLY (بدونِ قفلِ نوشتن —
-- درِینِ موجِ 3). درونِ این مهاجرت به‌صورتِ معمولی ساخته می‌شود تا در
-- تراکنشِ مهاجرت معتبر بماند؛ on‌پایگاهِ زنده از نسخهٔ CONCURRENTLY با
-- همین نام استفاده شود (IF NOT EXISTS هر دو را پوشش می‌دهد).
--
-- Rollback: 031_wave9_schools_active.down.sql
-- ═══════════════════════════════════════════════════════════════════
BEGIN;
CREATE INDEX IF NOT EXISTS idx_schools_active_id
  ON schools (id)
  WHERE active IS TRUE;
COMMIT;
