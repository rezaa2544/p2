# RELEASE GATE — ai-shipping (بستهٔ phuryn/product-engineering) — ردیف ۴۸ (PE-P2-RELEASE)

- تاریخ: 2026-11-29 (برابر ۱۴۰۵/۰۹/۰۸)
- تسک: صف کاری اجرایی Payesh p2 — ردیف ۴۸ «PE-P2-RELEASE»
- بستهٔ ابزار: `ai-shipping` از github.com/phuryn/product-engineering @ `fc9b200`
  (skills: `ship-check`، `intended-vs-implemented`، `static-audit [security]`)
- موضوعِ گیت (subject): HEAD ریپو p2 = `97181c9d4f220830eb1050b624cbee453044ba36`
- جایگاه (تصمیم مالک 1405/09/05): این گیت «کنار» گیت‌های فعلی p2 می‌نشیند و جایگزین هیچ گیت نمی‌شود.

## ۰) شفاف‌سازی روشِ اجرا (لازمِ صداقت)

بستهٔ ai-shipping یک متدولوژی skill-based است (plugin ماشین Claude Code/Codex + فن‌اوتِ زیرعامل‌های LLM).
در این محیط، ماشین plugin و فن‌اوت مدل در دسترس نیست؛ بنابراین **روشِ سه skill به‌صورت دستی و
تک‌گذر در همین نشسته اجرا شد** و این گزارش همان خروجی است. محدودیت‌ها صریح است:

- تک‌گذر (بدون فن‌اوت موازی) ⇒ recall محدود به سطوحِ اولویت‌دار (handlers، auth، دسترسی به داده، مسیرهای مدیریتی).
- یافته‌ها «نتایج بازبینی کد» هستند، نه اکسپلویت تأییدشده و نه تضمین امنیت (طبق خودِ مرجع static-audit).
- هر ادعا در این سند با «سندِ قصد + کدِ پیاده‌سازی» دوطرفه نقل شده است؛ جایی که نقلِ دوطرفه ممکن نبود،
  به‌عنوان «سؤال برای بررسی» ثبت شد، نه یافته.

## ۱) تعیین subject — آخرین انتشار چیست؟ (قانون ship-check: از «آنچه production سرو می‌کند»)

```
$ git tag -l 'v*' && git log --oneline -1 v1.0.1
v1.0.0
v1.0.1
522afe8f Rename package and update license in package-lock.json

$ sed -n '3,5p' docs/RELEASE_NOTES.md
**نسخه:** `v1.0.0-rc17` (کاندیدای انتشار ۱۷ — جاری)
**تاریخ:** ۲۰۲۶-۰۹-۱۱
**کانال:** پیش‌تولید — **هنوز انتشار عمومی نیست** (تصمیم نهایی: `docs/GO_LIVE_PACKAGE.md` §۵)
```

- production هیچ نسخه‌ای سرو نمی‌کند (`RELEASE_NOTES.md`: «هنوز انتشار عمومی نیست»؛ مانع‌ها زیرساختی/اجرایی).
- عددِ نسخهٔ نهایی: **BLOCKED — OWNER DECISION REQUIRED** (`docs/RELEASE_VERSION_CONTRACT.md` §عنوان — ثبت‌شده).
- قانون ship-check: «قبل از هر انتشار، subject = HEAD کل تاریخچه». با اولویت‌بندیِ
  `references/security.md` برای کل ریپو: **request handlers، auth، دسترسی به داده، background jobs**.
- ⚠️ محدودیت: clone این نشسته shallow است؛ شمارشِ `v1.0.1..HEAD` قابل‌اتکا نیست و استفاده نشد.
  subject برابر «HEAD با اولویت‌بندی» ثبت شد، نه «رنجِ عددی».

## ۲) موجودیتِ قصد (shipping-artifacts: مقایسه با آرتیفکت‌های مورد انتظار بسته)

| آرتیفکت مورد انتظار بسته | معادلِ موجود در p2 | وضعیت |
|---|---|---|
| permissions.md | `docs/WAVE5_AUTHZ.md` + `AUTH_FLOW.md` §2-§4 + `server/sync.js:291-299` (قرارداد PROTECTED_FIELDS در کد) | موجود و مشخص |
| architecture.md | `docs/ARCHITECTURE.md`, `BACKEND_PRODUCTION_ARCHITECTURE.md`, `M15_ARCHITECTURE_SIGNOFF.md` (گزینهٔ B — امضای مالک) | موجود |
| variables.md | `docs/CONFIGURATION_REFERENCE.md` §2 (نظارت ماشینی: `tools/config-audit.js` — سبز روی HEAD) | موجود |
| flows.md | `docs/AUTH_FLOW.md` (ممرد)، `CLIENT_OFFLINE_ARCHITECTURE.md` | موجود |

نتیجه: «اولین یافته = اسناد غایب/کهر» موضوعیت ندارد — قصدِ مکتوب برای مرزهای اصلی موجود است.

## ۳) intended-vs-implemented — مرز به مرز (هر دو طرف نقل شده)

| # | قصدِ مستند | پیاده‌سازی | حکم |
|---|---|---|---|
| B1 | OTP فقط hash ذخیره می‌شود (`AUTH_FLOW.md` §4) | `server/auth.js:251-262` — HMAC-SHA256 با OTP_PEPPER روی `code+phone`؛ خام هرگز در `otp.json` نمی‌رود | ✅ منطبق (پیاده‌سازی قوی‌تر: pepper) |
| B2 | TTL کد = ۵ دقیقه (`AUTH_FLOW.md` §4) | `server/index.js:109` `CODE_TTL_MS = 5*60*1000` + `auth.js:273` انقضا بر مبنای آن | ✅ منطبق |
| B3 | JWT HS256 (`AUTH_FLOW.md` §2/§2.2) | `auth.js:62` امضا HS256؛ `auth.js:76-77` «NEVER trust the alg field» — alg:none/alg-confusion مُرد | ✅ منطبق |
| B4 | کوکی HttpOnly; SameSite=Lax (`AUTH_FLOW.md` §2) | `auth.js:202` `Set-Cookie …HttpOnly; SameSite=Lax; Path=/; Max-Age=SESSION_TTL_S` (+`secure` روی https) | ✅ منطبق |
| B5 | payload `{sub,role,school_id,iat,exp,jti,sv,iss,aud}` (`AUTH_FLOW.md` §2) | `auth.js:197-200` (ساخت) و `auth.js:63` (iss/aud) | ✅ منطبق |
| B6 | national_id باید متعلق به «همین شماره» + user.active + school.active (`AUTH_FLOW.md` §2) | `auth.js:462` مقایسهٔ constant-time (S-73-5)؛ `auth.js:463` `inactive`؛ `auth.js:162-177` PG authority برای active بودن کاربر/مدرسه | ✅ منطبق |
| B7 | cooldown + سقف روزانه + سقف IP + سقف phone (`AUTH_FLOW.md` §4) | `auth.js:332-341` (send) و `auth.js:400-416` (login)؛ شمارنده‌های Redis اتمیک، خرابیِ Redis = fail-closed 503 | ✅ منطبق |
| B8 | — (در AUTH_FLOW مکتوب نیست) | `auth.js:235` `DEV_OTP_BYPASS = !IS_PROD && process.env.PAYESH_DEV_OTP_BYPASS==='1'`؛ `auth.js:365,390` | ⚠️ رفتارِ «پیاده‌سازی‌شده ولی بی‌مستند» — عبور از مرز ندارد (فقط محیط غیر تولیدی + متغیر صریح) — فاکتور F1 |
| B9 | جداسازی tenant: مدرسه A به دادهٔ مدرسه B دست ندارد (`M15_ARCHITECTURE_SIGNOFF.md` گزینهٔ B؛ `WAVE5_AUTHZ.md`) | لایهٔ اپ: `server/infrastructure/phase6-production-hardening.js:150-165` `assertTenantBoundary` (superadmin مستثنا) با call-site `server/index.js:1430`؛ لایهٔ DB: `migrations/030` FORCE RLS — **امروز روی PostgreSQL واقعی ۱۴/۰ سبز شد (ردیف ۵۲، docs/DRILL_LOG_R52_RLS_REALPG_PILOT_2026-11-29.md)** | ✅ منطبق (دولایه) |
| B10 | مسیرهای مدیریتی فقط نقشِ عالی (`AGENTS.md`/معیار ۴ برگه) | `server/admin.js:43` `if(s.role!=='superadmin') return …` روی export/backup؛ `payesh_admin NOLOGIN BYPASSRLS` در DB فقط برای مهاجرت/ابزار (بدون LOGIN) | ✅ منطبق |
| B11 | مرورگر نباید بتواند صفحه را embed کند / sniff کند (`BACKEND_PRODUCTION_ARCHITECTURE.md`) | `server/index.js:829-836` CSP + X-Frame-Options DENY + nosniff + Referrer-Policy + HSTS (فقط https) | ✅ منطبق |

**اختلافِ عبورکننده از مرز (trust/cost/data/tenant): یافت نشد** در مرزهای بازبینی‌شدهٔ بالا.

## ۴) static-audit [security] — یافته‌ها با رتبه و تریاژ

- **F1 (Low / اطمینان بالا) — شکافِ مستندسازی، نه عبور از مرز:** بای‌پسِ OTP توسعه‌دهنده
  (`server/auth.js:235`) در `AUTH_FLOW.md` مکتوب نیست. اثر امنیتی: صفر در تولید (دو شرط:
  `!IS_PROD` + متغیر صریح). اما اسنادِ کهر «بازبینی بعدی» را ضعیف می‌کند.
  **تریاژ:** واقعی اما غيرِمسدودکننده. **اقدام ثبت‌شده:** افزودن به AUTH_FLOW.md — تصمیم نهایی
  با مالک (طبق شرط تسک: «هر اختلاف یا resolve شده یا تصمیم مالک برایش ثبت شده»).
- **F2 (Info) — ثابت‌های TTL کدنویسی‌شده‌اند نه env:** `SESSION_TTL_S=28800` و
  `CODE_TTL_MS=300000` در `server/index.js:108-109` ثابت‌اند؛ مقدارشان با `AUTH_FLOW.md` §2/§4
  منطبق است و در کامنت به قرارداد ارجاع دارد. چون متغیر محیطی نیستند، خارج از دامنهٔ
  config-audit هستند و ناسازگاری ندارند. **تریاژ:** ثبتِ اطلاعاتی؛ اقدام لازم ندارد.
- مرزهای دیگر (فیلدگیت `server/sync.js:135` با PROTECTED_FIELDS/OWNERSHIP_KEYS و مسیرهای
  sync) — منطقِ «school_id از session مشتق می‌شود، نه از بدنهٔ درخواست» در کامنت قرارداد
  (`sync.js:291-299`) مکتوب و در `conflict-transaction.js:47` اعمال است؛ بازبینیِ عمیقِ همهٔ
  مسیرهای sync در این گذرِ تک‌مرحله‌ای انجام نشد — **ثبت به‌عنوان سؤال برای بازبینی بعدی**، نه یافته.

**هیچ یافته‌ای با شدت Medium+ در مرزهای بازبینی‌شده نیامد.** گزارشِ `security-guidance`-adapted
مطابق مرجع: این «نتایج بازبینی کد» است، نه اکسپلویت تأییدشده.

## ۵) حکم ship-check — «آیا امن است که منتشر شود؟»

- **پاسخ گیتِ ai-shipping:** «منتشر نکن — چون p2 اساساً در فازِ پیش از انتشار است و انتشار
  موضوع این گیت نیست.» مانع‌های انتشار، طبق اسناد خودِ p2 (`GO_LIVE_PACKAGE.md` §8،
  `P0_BLOCKER_TRACKER.md`)، زیرساختی/اجرایی و BLOCKED-OWNER هستند — همان وضعیتِ ثبت‌شدهٔ مالک.
- این گیت **هیچ گیتِ فعلی p2 را جایگزین نکرد** (تصمیم مالک، ردیف ۴۸) — صرفاً یک لایهٔ
  گزارشِ مستقلِ «قصد در برابر پیاده‌سازی» است که امروز سبزِ صادقانه ثبت شد.
- خروجی گیت: packet حاضر (همین سند) + هیچ اختلافِ بازِ عبورکننده از مرز. انتشارِ واقعی با
  تصمیم مالک و مسیر GO_LIVE خواهد بود.

## ۶) پیوستِ شواهد — فرمان‌ها و خروجی خام

```
$ git -C /home/user/p2 rev-parse HEAD
97181c9d4f220830eb1050b624cbee453044ba36

$ git -C /home/user/pe rev-parse HEAD
fc9b20033489afcd8205c7b8f91779161a270e0c

$ grep -n "randomInt|createHash|HttpOnly|HS256|jti" server/auth.js   (گزیدهٔ خطوط: 62,77,96-98,202,235,251-262,273,332-341,462-463)

$ sed -n '150,165p' server/infrastructure/phase6-production-hardening.js   → assertTenantBoundary با پیام «تخطی از حریم تننت»

$ grep -n "X-Frame|CSP|nosniff|HSTS" server/index.js → 829-836
```
(خطوطِ نقل‌شده در متن بالا verbatim از فایل‌ها گرفته شدند؛ SHA محیطِ اجرا = HEAD همین ریپو در
بخش «موضوعِ گیت».)
