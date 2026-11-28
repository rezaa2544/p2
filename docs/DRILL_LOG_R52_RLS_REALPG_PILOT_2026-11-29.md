# DRILL LOG — ردیف ۵۲ (RLS-REALPG-PILOT): جداسازیِ tenant روی PostgreSQL واقعی

- تاریخ: 2026-11-29 (برابر ۱۴۰۵/۰۹/۰۸)
- تسک: صف کاری اجرایی Payesh p2 — ردیف ۵۲ «RLS-REALPG-PILOT»
- دامنهٔ ثابت (تصمیم مالک): پایلوتِ محدودِ ۲–۳ سناریو روی PostgreSQL واقعی با مایگریشن ۰۳۰ — **نه مهاجرتِ کل تست‌ها**.
- وضعیت نهایی: **14 ✅ / 0 ❌ / 0 ⏭️ — «اطمینان حاصل شد»** (معیار توقفِ تسک برقرار؛ نشتِ واقعی یافت نشد)

## ۱) محیطِ اجرا

| مورد | مقدار |
|---|---|
| ماشین | ویندوز محلی (پل ngrok → powershell)، Docker Desktop دیمونِ فعال |
| ریپو | `C:\Users\R.M\p2-r52` — کلونِ تازهٔ main |
| HEAD کد | `c05c131d606e5e2f8a1ef729648787bb34719be1` |
| مایگریشن | `migrations/030_rls_tenant_isolation.sql` — **عیناً، بدونِ هیچ تغییر** |
| ماژول | `@testcontainers/postgresql@12.2.2` + `pg` (npm i --no-save — package.json دست‌نخورده) |
| ایمیج کانتینر | `postgis/postgis:16-3.4` (از طریق `RLS_PILOT_PG_IMAGE`؛ استانداردِ PostgreSQL 16) |
| server_version | `16.4 (Debian 16.4-1.pgdg110+2)` |
| Node | v24.21.0 |

مسیرِ اجرای کد: `tests/pilots/rls-realpg-pilot.js` (تاریخچهٔ کامیت: `4ea2372` ایجاد → `f1ed925` نامِ API → `a22c460` اصلاحِ strict-mode → `c05c131` GRANTِ نقشِ ادمین در setupِ پایلوت).

## ۲) فرمانِ اجرا

```
$env:RLS_PILOT_PG_IMAGE='postgis/postgis:16-3.4'
node tests\pilots\rls-realpg-pilot.js
```

کانتینر: Testcontainers `PostgreSqlContainer` — پایگاهِ دادهٔ `payesh_pilot`، نقشِ اپِ اتصال = `payesh_app` (نه سوپریوزر، نه BYPASSRLS — اثبات در R0d/R0e).

## ۳) خروجیِ خامِ نهایی (verbatim)

```
▸ RLS-REALPG-PILOT — ردیف ۵۲: جداسازیِ tenant روی PostgreSQL واقعی (Testcontainers)
  HEAD: c05c131d606e5e2f8a1ef729648787bb34719be1
  Migration: migrations/030_rls_tenant_isolation.sql (عیناً، بدونِ تغییر)
  Image: postgis/postgis:16-3.4 (@testcontainers/postgresql)
  Container started in 51.6s (mapped port 32771)
  server_version: 16.4 (Debian 16.4-1.pgdg110+2)

— R0: وضعیتِ RLS پس از مایگریشن ۰۳۰ —
  ✅ R0a: report_logs دارایِ ENABLE+FORCE RLS است
  ✅ R0b: schools بی‌RLS است (بدونِ ستونِ school_id ⇒ خارج از دامنهٔ مایگریشن — رفتارِ ثبت‌شده)
  ✅ R0c: policy «tenant_isolation» روی report_logs با USING و WITH CHECK ثبت شده است
  ✅ R0d: اتصالِ سناریوها با payesh_app است
  ✅ R0e: payesh_app نه سوپریوزر است و نه BYPASSRLS

— S1: fail-closed (بدونِ SET payesh.tenant) —
  ✅ S1a: SELECT بدونِ tenant = 0 سطر
  ✅ S1b: INSERT بدونِ tenant رد می‌شود (WITH CHECK ⇒ fail-closed)

— S2: جداسازیِ خواندن (tenant=1 ⇒ فقط A؛ tenant=2 ⇒ فقط B) —
  ✅ S2a: tenant=1 ⇒ فقط ۲ سطرِ مدرسهٔ ۱
  ✅ S2b: tenant=2 ⇒ فقط ۱ سطرِ مدرسهٔ ۲

— S3: جداسازیِ نوشتنِ متقاطع (WITH CHECK) —
  ✅ S3a: INSERT با school_id=2 تحتِ tenant=1 رد می‌شود
  ✅ S3b: UPDATE متقاطع اثری ندارد (سطرِ B تحتِ tenant=1 نامرئی)
  ✅ S3c: هیچ سطرِ تزریقی/به‌روزشده‌ای در پایگاه باقی نمانده (بررسی از مسیرِ مدیریتی)
  ✅ S3d: شمارشِ نهایی از دیدِ tenant=2: فقط ۱ سطرِ Bِ سالم

— S4: مسیرِ مدیریتی (payesh_admin NOLOGIN BYPASSRLS — از طریقِ SET ROLE) —
  ✅ S4: payesh_admin همهٔ ۳ سطرِ هر دو مدرسه را می‌بیند (مسیرِ مهاجرت/ابزار باز است)

RLS-REALPG-PILOT: 14 ✅ / 0 ❌ / 0 ⏭️ — PostgreSQL 16.4 (Debian 16.4-1.pgdg110+2) (image postgis/postgis:16-3.4, HEAD c05c131d606e5e2f8a1ef729648787bb34719be1)

اطمینان حاصل شد: هیچ نشتی بین‌مدرسه‌ای روی PostgreSQL واقعی یافت نشد؛ نقطه‌هایِ کورِ pg-mem ثبت شد — پایلوت در همین‌جا تمام است (معیارِ توقفِ تسک ۵۲).
PILOT_EXIT=0
```

(خطوطِ 📎 pg-mem در خروجیِ زنده نیز چاپ می‌شوند؛ برای اختصارِ این بخش، جدولِ §۴ را ببینید.)

## ۴) مقایسهٔ ۱:۱ با pg-mem@3.0.14 — اثباتِ تجربیِ نقطهٔ کور

اسکریپتِ مقایسه همان سناریوهای S1/S2/S3 را روی pg-mem (همان اسکیما، همان دادهٔ ۳ سطره) اجرا کرد:

```
— S1 (بدونِ SET tenant) —
S1a pg-mem: SELECT بدونِ tenant → 3 سطر        [PostgreSQL واقعی: 0 — fail-closed]
S1b pg-mem: INSERT بدونِ tenant → پذیرفته شد   [PostgreSQL واقعی: رد شد — WITH CHECK]
— S2 (SET payesh.tenant) —
S2  pg-mem: SET payesh.tenant → خطا: query failed to parse   [PostgreSQL واقعی: پذیرفته می‌شود]
S2a pg-mem: SELECT تحتِ tenant=1 → {"n":4,"mn":1,"mx":2}     [PostgreSQL واقعی: {"n":2,"mn":"1","mx":"1"}]
S2b pg-mem: SELECT تحتِ tenant=2 → {"n":4,"mn":1,"mx":2}     [PostgreSQL واقعی: {"n":1,"mn":"2","mx":"2"}]
— S3 (نوشتنِ متقاطع) —
S3a pg-mem: INSERT متقاطع → پذیرفته شد        [PostgreSQL واقعی: رد شد]
S3b pg-mem: UPDATE متقاطع → affected=2        [PostgreSQL واقعی: affected=0]
S3c pg-mem: سطرهایِ تزریقی/دست‌خورده → 3       [PostgreSQL واقعی: 0]
```

نتیجهٔ مقایسه: pg-mem (۱) حتی `SET payesh.tenant` را parse نمی‌کند، (۲) بدونِ tenant همهٔ سطرها را می‌بیند، (۳) نوشتنِ متقاطع را آزاد می‌گذارد — یعنی تست‌های pg-memِ موجود **نمی‌توانند** نشتِ RLS را ببینند؛ این پایلوت همان شکاف را روی PostgreSQL واقعی می‌بندد. (۴ سطر در pg-mem = ۳ سطرِ پایه + ۱ درجِ S1b که pg-mem پذیرفت — خودش بخشی از اثباتِ کوری است.)

## ۵) نکاتِ ثبت‌شده

- `schools` عمداً بی‌RLS است: مایگریشن ۰۳۰ فقط جداولِ دارایِ ستون `school_id` را می‌پوشاند (R0b — رفتارِ ثبت‌شده، نه نقص).
- دسترسیِ `payesh_admin` در setupِ پایلوت: `GRANT SELECT ON ALL TABLES` — در تولید این دسترسی از مسیرِ مالک/سوپریوزر می‌آید؛ مایگریشن ۰۳۰ دست‌نخورده ماند.
- Self-skip صادقانه (بدون Docker / بدون @testcontainers) بارها در طولِ توسعه تأیید شد: «NOT-RUN هرگز PASS نیست» — exit 0 با شمارشِ skip و پیامِ صریح (الگوی wave3-parity، قانونِ False-Green).
- پروندهٔ پایلوت در `tests/pilots/` است تا رانِرِ canonical (`ls tests/*.js`) و CI آن را گِیت نکنند — ارتقا به گِیت نیازمند تسکِ جدا است.

## ۶) نتیجه

معیار توقفِ تسک ۵۲ برقرار است: **هیچ نشتیِ بین‌مدرسه‌ای روی PostgreSQL واقعی (RLS واقعی، WITH CHECK واقعی، نقشِ غیرِسوپریوزر) یافت نشد** و رفتارِ کورِ pg-mem تجربیاً ثبت شد. پایلوت در همین‌جا تمام است — طبق تصمیم مالک، مهاجرتِ کل تست‌ها به PostgreSQL واقعی انجام نمی‌شود.
