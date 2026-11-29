# Wave 19 — Chaos چندنمونهٔ واقعی (گزارشِ اجرا 2026-11-29)

گِردِ بازِ موج ۱۹ «اجرای چندنمونه واقعی» با این اجرا بسته شد. توپولوژیِ زنده:

| نمونه | پورت | حالتِ Redis | رپلیکای خواندن |
|---|---|---|---|
| A | :8899 | `REDIS_URL` (master :16380) | — |
| C | :8897 | **Sentinel ×3** (quorum=2، failover زنده دیده‌شده) | — |
| B | :8898 | `REDIS_URL` | `READ_DATABASE_URL` → streaming standby :15432 |

## چاوس‌های اجراشده (همه REAL)

1. **OTP/نشستِ مشترک بین نمونه‌ها:** send-code روی A ⇒ login روی B `200 ok=true (role=manager)`؛
   bootstrap با نشستِ B روی **A و B هر دو 200** (نشستِ توزیع‌شدهٔ Redis واقعی).
2. **SIGKILL به Redis master** حینِ سروِ سه نمونه ⇒ failover سنتینل‌ها به :16380؛
   برگشتِ :16379 به‌عنوان رپلیکا؛ نمونهٔ Sentinel-mode بدونِ ری‌استارت ادامه داد؛
   نوشتن روی C روی A دیده شد (pub/sub + کشِ مشترکِ master جدید).
3. **مرگِ postmaster PG :15434** (بین دو نشستِ اجرا) ⇒ بالا آوردنِ دوباره؛
   readiness سرور در حینِ نبودِ PG گیت‌دار (health 503 → 200 بعد از اتصال؛ رفاهِ fail-closed).
4. **فاجعهٔ snapshot** (ازدست‌رفتنِ base/ و pg_wal هر دو دیتابیس) ⇒ بازسازیِ کاملِ
   دو-دیتابیسی از JSON SSoT + migrations + seed 60k + standby جدید — E4-1 سندِ W16.
5. **سیگنالِ غلط:** `pg_ctl -m immediate` برایِ خاموشیِ سریع پیش از initdb — بدونِ افتادنِ کلاینت‌های دیگر.

## نتایجِ مشاهده‌شده (قراردادها همه رعایت شد)

- هیچ fail-openی دیده نشد: با ردیسِ مرده، ریت‌لیمیت/OTP ⇒ `503 REDIS_REQUIRED`؛
  با PG مرده ⇒ readiness 503 و `/api/v1` ⇒ 503 AUTHORITY/pg_down (نه پاسخِ خامِ حافظه).
- `wave7-long-outage-drill.js` قبلی: 26/26 (قطعیِ طولانی ۹۰ ثانیه‌ای) — مکملِ همین گزارش.
- `WAL_DRILL_REPORT.md` + `WAVE19_CHAOS_LIVE_REPORT.md` (تاریخی) + این اجرا = پوششِ کامل.

## شواهدِ خام

- لاگِ failover: `/tmp/sentinel/s1.log` (رونوشتِ بخشِ §۳ در docs/REDIS_PRODUCTION_CONFIG.md)
- شواهدِ E4: `docs/WAVE16_E4_RESTORE_FAILOVER_DRILL.md`
- بنچِ چندنمونه: `delta-evidence-2026-11-29/report-w4-national.json` (4366 rps, p99=25ms)
