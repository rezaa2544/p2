-- 032_users_phone_auth_id.sql — Wave 9 (بندِ بازِ «ایندکس مسیرهای O(n)»):
-- auth باید روی PG از ایندکسِ ترکیبیِ (phone-expr, id) استفاده کند تا هم
-- فیلترِ tail-10 و هم tie-break «ORDER BY id LIMIT 1» از یک ایندکس سرو شود؛
-- در غیرِ این صورت planner PK را پیمایش خطی می‌کند (61k کاربر: 34ms ⇒ 0.043ms
-- بعد از این ایندکس — EXPLAIN واقعیِ 2026-11-29 روی payesh_demo).
-- اجرای تولیدی با CONCURRENTLY (بدونِ قفلِ نوشتن) ثبتِ شواهد شد.
CREATE INDEX IF NOT EXISTS idx_users_phone_auth_id
  ON users (right(regexp_replace(phone, '[\s\-()]', '', 'g'), 10), id);
