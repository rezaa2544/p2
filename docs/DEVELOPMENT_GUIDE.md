# راهنمای توسعه

## قبل از هر تغییر

1. Current HEAD را ثبت کنید.
2. [ENGINEERING_EXECUTION_AND_VERIFICATION_POLICY.md](ENGINEERING_EXECUTION_AND_VERIFICATION_POLICY.md) را بخوانید.
3. [ROADMAP.md](ROADMAP.md) و Master Schedule را بررسی کنید.
4. architecture، dependency و owner تغییر را مشخص کنید.
5. برای task، Objective / Scope / Out of Scope / Acceptance Criteria / Evidence / Verification Plan تعیین کنید.
6. نقطهٔ rollback را برای تغییرات حساس مشخص کنید.

## نصب و اجرا

پیش‌نیاز اصلی Node.js نسخهٔ 22 یا بالاتر است.

```bash
npm ci
npm test
npm run build
npm run build:check
```

برای backend:

```npm
npm start
```

تنظیمات محیطی را از `.env.example` بررسی کنید و secret واقعی را commit نکنید.

## چرخهٔ تغییر

```
Understand → Plan → Change → Test → Adversarial Verify → Regression → Document → Reconcile → Commit/Push → Re-verify
```

### تغییر client

منبع `src/` است. خروجی `index.html` artifact است. ترتیب ماژول‌های JS در `src/js/_order.json` بخشی از قرارداد build است.

### تغییر server

از entrypointها و routeها شروع کنید، dependencyهای PG/Redis/external را بررسی کنید، سپس behavior را در runtime اثبات کنید.

### تغییر API

کد route + `docs/openapi.yaml` + API reference + drift tests باید هم‌زمان بررسی شوند.

### تغییر schema

migration جدید، مسیر rollback، اثر روی queryها و evidence runtime لازم است. تغییر مستقیم schema تولید بدون migration و rollback contract پذیرفته نیست.

## خروجی هر مأموریت

گزارش باید حداقل شامل این موارد باشد:

- Current HEAD و SHA نهایی
- تغییرات دقیق فایل‌ها
- تست‌ها و commandهای دقیق
- Functional / Boundary / Negative / Concurrency-or-Resilience / Independent Regression evidence
- یافته‌های جدید و وضعیت آن‌ها
- blocker و owner
- roadmap reconciliation
- commit/push verification

## چیزی که نباید انجام شود

- ادعای VERIFIED بر اساس گزارش قدیمی
- skip یا fake-green برای عبور CI
- تغییر معماری بدون نیاز و دلیل
- refactor نامرتبط در کنار bugfix
- مخلوط کردن historical evidence با current truth
- معرفی E3 به‌عنوان E4

## محیط کامل اجرا (سوئیت‌های زنده)

باتریِ کامل علاوه بر JSON/in-memory store، مسیرهای PostgreSQL/Redis زنده را هم می‌سنجد:

```bash
npm ci
# PostgreSQL 17 + Redis:
DATABASE_URL=postgres://postgres@127.0.0.1:5432/payesh REDIS_URL=redis://127.0.0.1:6379 npm test
```

- نمونهٔ دمو: `node server/seed.js` سپس `npm start` (`PAYESH_DEMO_CODE=1` فقط dev — اکوی کد OTP؛ در production ممنوع).
- سوئیت‌های live-PG مستقل: `tests/wave10-pg-live.js`، `tests/wave23-reports-pg.js`، `tests/p11-phone-auth-live.js` (نیازمند `PG_LIVE_BIN`/psql برای مهاجرت‌های CONCURRENTLY).
- هیچ secret واقعی در env/repo — `.env.example` مرجع است.

## npm scripts (واقعیِ package.json)

| script | کار |
|---|---|
| `npm test` | باتری کانونی: `tests/run.js` + `tests/api/runner.js` + `tests/smoke.js` |
| `npm run test:all` / `test:smoke` | باتری کامل با live / فقط smoke |
| `npm run dev` | سرور توسعه (`scripts/dev-server.js`) |
| `npm start` | `node server/index.js` |
| `npm run build` / `build:check` | ساخت client (artifact تک‌فایلی) و صحت‌سنجی |
| `npm run truth-gate` | Production Truth Gate (44 بررسی) |
| `npm run strict-verification` | گیت سخت‌گیرانهٔ registry (32 آیتم، VERIFIED لازم) |
| `npm run cover:core` | coverage هستهٔ امنیتی |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run build:android` | مسیر Android |

## گیت‌های docs (بخشی از چرخهٔ هر تغییر مستندات)

```bash
node tools/docs-stats-sync.js --freeze     # بعد از هر افزودن/ویرایش سند — الزامی
node tools/docs-refs-check.js              # ارجاع کهنهٔ تازه = قرمز
bash tools/docs-consistency-check.sh       # سازگاری سندهای کانونیک
node tests/docs-metadata.js                # یتیم/قطب/نمایهٔ جستجو — سند یتیم ممنوع
node tests/documentation-map-coverage.js   # ادعاهای DOCUMENTATION_MAP با دیسک
```

## تغییر وابستگی‌ها (supply-chain)

بعد از هر تغییرِ `package.json`/lockfile: `node tools/supply-chain-audit.js --write` (بازتولید SPDX SBOM، فهرست لایسنس‌ها و بایلین drift در docs/) — وگرنه SC-01/SC-05 قرمز می‌شود. `npm audit` با level بالا گیت است (SCA).

## drillهای پذیرش GO-LIVE

`scripts/acceptance-drills/` — شش drill نگاشت‌شده به `docs/RELEASE_GATE_CHECKLIST.md` (restore/pitr/migration-ddl/soak/spike/rollback)؛ روی staging همان دستورها اجرا می‌شود.
