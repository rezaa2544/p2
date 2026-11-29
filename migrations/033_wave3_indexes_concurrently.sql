-- 033_wave3_indexes_concurrently.sql — Wave 3 (بندِ بازِ «CONCURRENTLY»):
-- ایندکس‌های keyset موج‌۳ (تعریف‌ها عیناً هم‌سان با 007) با الگویِ درست برای
-- هر جدول:
--   • users / classes (جدولِ معمولی) ⇒ CREATE INDEX CONCURRENTLY — بدونِ
--     قفلِ نوشتن روی جدولِ زنده.
--   • attendance / grades (جدولِ partitioned، relkind='p') ⇒ CONCURRENTLY
--     روی والدِ partitioned پشتیبانی نمی‌شود (اثباتِ واقعی 2026-11-29:
--     «ERROR: cannot create index on partitioned table "attendance"
--     concurrently»). مسیرِ درست همان CREATE INDEX سادهٔ 007 است؛ PG خودش
--     روی همهٔ partitionها با قفلِ کوتاهِ per-partition می‌سازد.
-- CREATE INDEX CONCURRENTLY داخل تراکنش مجاز نیست — این فایل بیرونِ تراکنش
-- اعمال می‌شود (psql مستقیم؛ migrate-runnerهای تراکنشی بخشِ CONCURRENTLY را
-- رد می‌کنند و این عمدی است — همان تذکرِ سرِ فایلِ 007).
-- شواهدِ اجرایِ واقعی 2026-11-29 روی payesh_demo زنده (:8899 در حالِ سرویس):
-- idx_users_phone_auth_id (032) CONCURRENTLY روی 61,040 سطرِ زنده (34.36ms
-- → 0.043ms)، idx_classes_school_grade_id CONCURRENTLY پس از drop، و دو
-- ایندکسِ partitioned با مسیرِ والدِ 007 بازساخته شدند؛ health سرور در
-- تمامِ مدتِ بازسازی 200 بود.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_school_role_id ON users (school_id, role, id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_role_school_id ON users (role, school_id, id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_classes_school_grade_id ON classes (school_id, grade, id);

-- partitioned parents (attendance, grades) — مسیرِ 007:
CREATE INDEX IF NOT EXISTS idx_attendance_school_date_id ON attendance (school_id, date DESC, id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date_id ON attendance (student_id, date DESC, id);
CREATE INDEX IF NOT EXISTS idx_grades_school_id_id ON grades (school_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_grades_school_student_id ON grades (school_id, student_id, id DESC);
