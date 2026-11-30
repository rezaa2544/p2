# RELEASE GATE — ai-shipping (بستهٔ phuryn/product-engineering) — ردیف ۴۸ (PE-P2-RELEASE) — اجرای دوباره

- تاریخ: 2026-11-30 (برابر ۱۴۰۵/۰۹/۰۹)
- موضوعِ گیت (subject): HEAD ریپو p2 = `30c32229b7fe39f67e58dbc41ce7fa6f6d9468fa` (origin/main)
- اجرای قبلی: `docs/RELEASE_GATE_AISHIPPING_2026-11-29.md` بر subject `97181c9d` — این گذر، همان
  متدولوژی سه‌مهارته (ship-check / intended-vs-implemented / static-audit) را روی HEAD تازه تکرار می‌کند،
  چون از آن گزارش ۹ کامیت منتشر شده است. این گیت «کنار» گیت‌های فعلی p2 می‌نشیند و جایگزین هیچ گیت نیست.

## ۱) تعیین subject و بازهٔ تغییرات

```
$ git log --oneline 97181c9d..HEAD   → ۹ کامیت:
30c32229 chore(registry): rebind … b0e83bdf
b0e83bdf fix(db): test seam __setPoolForTests must not mint pgEverAttached posture …
e0c0b391 chore(registry): rebind … 0b68595f
0b68595f fix(truth-gate,db): G2 three-form tx policy …; db.js pgEverAttached posture …
4c7be481 chore(registry): rebind … 8ceb9535
8ceb9535 fix(ci,round4): CONCURRENTLY-aware psql routing in 4 chain-runners (25001) …
e57ea0b5 chore(registry): rebind … 9dc3b073
9dc3b073 fix(migrations,docs): 033.down deliberate no-op …
1218dd64 chore(registry): rebind … 2479bc6e
2479bc6e fix(ci,migrations): ledger runs CREATE INDEX CONCURRENTLY outside transactions …
850eebc4 chore(registry): rebind … 4eb4e05c
4eb4e05c fix(ci): re-freeze docs-stats after tracking wave11-cache-budgets suite …
```

- تولید هنوز هیچ نسخه‌ای سرو نمی‌کند (`docs/RELEASE_NOTES.md`: «هنوز انتشار عمومی نیست») ⇒ قانونِ
  ship-check: subject = HEAD کل تاریخچه با اولویت‌بندیِ مرزها (handlers، auth، دسترسی به داده، admin).
- عددِ نسخهٔ نهایی همچنان **BLOCKED — OWNER DECISION** (`docs/RELEASE_VERSION_CONTRACT.md`) — بستهٔ
  تصمیمِ تازه: `docs/OWNER_DECISIONS_GO_LIVE_2026-11-30.md`.

## ۲) ثباتِ مرزها از اجرای قبل — اثباتِ ماشینی

مرزهای بازبینی‌شده در ۱۱-۲۹ روی همین فایل‌ها بودند؛ ثباتِ محتوا با diff اثبات می‌شود:

```
$ git diff --stat 97181c9d..HEAD -- server/auth.js server/index.js server/sync.js server/admin.js \
      server/infrastructure/phase6-production-hardening.js
 4 files changed, 0 insertions(+), 0 deletions(-)
```

یعنی هیچ تغییرِ محتوایی در auth/index/sync/admin/hardening از اجرای قبلی تا HEAD جاری — نتیجهٔ B1..B11
گزارشِ ۱۱-۲۹ عیناً معتبر می‌ماند (منابع: B1 OTP-HMAC `auth.js:262` · B2 TTL `index.js:108-109` · B3 JWT
HS256 «alg هرگز معتبر» `auth.js:59,84` · B4 کوکی HttpOnly/SameSite=Lax `auth.js:202` · B5 payload کامل
`auth.js` · B6 constant-time ملی‌سنجی `auth.js:209,276` + PG-authority · B7 لیمیتِ چهارلایه با Redis
fail-closed `auth.js:332-341,400-416` · B8 DEV_OTP_BYPASS فقط dev+flag `auth.js:235,365` · B9 دولایه
tenant (`phase6…:150` + call-site `index.js:1430` + RLS migration 030، واقعی-PG سبز) · B10 admin
superadmin-only `admin.js:43` · B11 هدرها `index.js:829-836`).

تنها پروندهٔ متغیر از اجرای قبل: `server/db.js` (posture `pgEverAttached`) — خارج از مرزهای امنیتیِ
بالا؛ تغییرش رفتارِ نوشتنِ حینِ قطعی را فقط سخت‌گیرانه‌تر کرد (fail-closed) و با Production Truth Gate
44/44 روی CI واقعی اثبات شد (run @ 30c32229).

## ۳) static-audit [security] روی HEAD جاری — ابزارهای ماشینی

```
$ node tests/secret-scan.js        → secret-scan: 13/13 سبز ✅ (rc=0)
$ node tests/si013-secret-scan.js  → si013-secret-scan: 18/18 PASSED (rc=0)
$ node tools/config-audit.js       → ✅ هیچ متغیر کدی بی‌سند نیست (rc=0)
```

به‌علاوه lanesهای CI روی همین SHA: SAST/SCA/SBOM/DAST/Secret (Security Program)، CodeQL، Codacy،
SecurityCodeScan، gitleaks/zizmor — همگی SUCCESS (runهای @ 30c32229).

## ۴) یافته‌ها

- **F1 (Low / غیرِمسدودکننده) — carry-over:** بای‌پسِ OTP توسعه‌دهنده (`auth.js:235`) هنوز در
  `AUTH_FLOW.md` مکتوب نیست (grep = ۰). اثرِ تولیدی صفر (`!IS_PROD` + متغیرِ صریح؛ صراحتاً در
  Deep Eye pilot §۱ هم ثبت شد). **اقدام:** به بستهٔ تصمیمِ مالک (`OWNER_DECISIONS_GO_LIVE…` بند D)
  رفت — دو گزینه: مکتوب‌سازی در AUTH_FLOW، یا حذفِ مسیر با حذفِ ابزارِ دمو.
- **F2 (Info) — carry-over:** TTLها ثابتِ کدنویسی‌شده و منطبق بر قرارداد — اقدام ندارد.
- یافتهٔ تازه‌ای در مرزهای بازبینی‌شده ثبت نشد.

## ۵) حکم ship-check — «آیا امن است که منتشر شود؟»

مطابق اجرای ۱۱-۲۹ و بدون تغییر: p2 در فازِ پیش از انتشار است؛ مانع‌های انتشار زیرساختی/اجرایی و
BLOCKED-OWNER است (`GO_LIVE_PACKAGE.md` §8، `P0_BLOCKER_TRACKER.md`). **هیچ اختلافِ عبورکننده از
مرزِ trust/cost/data/tenant در مرزهای بازبینی‌شده وجود ندارد**؛ گاتِ CI کامل سبز (Node.js CI SUCCESS
+ Truth Gate 44/44) و STRICT GATE VERIFIED 32/32 بر همین SHA. انتشارِ واقعی با تصمیم مالک و مسیرِ
GO_LIVE خواهد بود (بستهٔ تصمیم: `docs/OWNER_DECISIONS_GO_LIVE_2026-11-30.md`).

## ۶) پیوست — محدودیتِ روش (صادقانه)

تک‌گذرِ دستی (بدون فن‌اوتِ موازی زیرعامل‌ها) — همان محدودیتِ ثبت‌شدهٔ ۱۱-۲۹. بازبینیِ عمیقِ همهٔ
مسیرهای sync همچنان «سؤال برای بازبینی بعدی» است، نه یافته.
