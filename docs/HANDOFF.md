# HANDOFF — تحویلِ جاری (۲۰۲۶-۱۲-۰۱ · HEAD `95aecad5`)

> این بلوک، تحویلِ فعلی است؛ بلوک‌های تاریخ‌دارِ پایین، تحویل‌های پیشین‌اند و شواهدِ نقطه‌درزمانی می‌مانند.

## وضعیتِ تحویل‌شده

- **مخزن:** origin/main = `95aecad5` · درخت تمیز · STRICT GATE VERIFIED 32/32 · Node.js CI SUCCESS (باتری کامل + Truth Gate 44/44) · Security Program سبز (SBOM/بایلین بازتولیدشده پس از فیکس cross-spawn critical).
- **کد:** کارِ اجراییِ سمتِ مخزن بسته است — همهٔ M15های قابل‌اجرا DONE، صف Notion 28 DONE / 18 BLOCKED-OWNER، صفر PARTIAL/QUEUED.
- **مستندات:** خانهٔ docs = `docs/README.md` (جدول دسته‌ها) · نمایه = `docs/DOCS_INDEX.md` · نقشه = `docs/REPOSITORY_MAP.md` · راهنمای توسعه/تست به HEAD تازه همگام شدند.
- **GO-LIVE:** بستهٔ امضای مالک `docs/OWNER_DECISIONS_GO_LIVE_2026-11-30.md` (نسخهٔ پیشنهادی v1.1.0، چهار امضا، تعریف پایلوت، D1/D2) — منتظرِ تیکِ مالک؛ سناریوهای VALID در `docs/VALID_CAMPAIGN_SCENARIOS_2026-11-30.md`؛ drillهای پذیرش در `scripts/acceptance-drills/` (SIM-PASS روی PG 17.12).

## چیزی که برای ادامه لازم است (به‌ترتیب)

1. مالک: چهار تیکِ بستهٔ تصمیم (نسخه/امضاها/پایلوت/D1-D2) + secrets وندورها (Fortify/APIsec/Jscrambler) + مجوز App Issues:write.
2. مالک/زیرساخت: تأمینِ E4 staging (۷ گامِ RC-027-E4 سپس با `scripts/acceptance-drills/` اجرای واقعی) + سرویس هشدار واقعی.
3. اجرا: refresh گیت‌ها روی HEADِ لحظهٔ امضا (قانون Current HEAD) → امضای M15-01 با reviewer مستقل → کمپین VALID → M15-25 CERTIFIED.

## تحویلِ پیشین (تاریخچه)

# M15-01 current-head revalidation — مستندات و شواهد محلی — ۲۰۲۶-۱۰-۱۹

**Mission:** اجرای ترتیبِ صریحِ مالک، M15-01 سپس M15-02 · **HEAD مبنا:** `8f6e7d5f0a823a70a58f85f7803a4d956db350ab` · **شاخه:** `arena/c33a022c-p2`.

## وضعیت و شواهد

- بازپیوندِ ایستای معماری با HEAD و ممیزیِ hot pathها در `docs/audit/PAYESH_SYSTEM_SCALE_RELIABILITY_GAP_AUDIT_2026-10-05.md` ثبت است؛ این کار، اندازه‌گیری زنده نیست.
- شواهدِ route RPS، query plan روی schema جاری، observability/alerting مستقر، و DR restore/failover جاری **NOT RUN** هستند. محیطِ API+PostgreSQL+Redis ایزوله و قابل‌دسترسی از sandbox پیدا نشد؛ Production هدفِ بار نبود و هیچ ترافیکی به آن فرستاده نشد.
- بررسیِ محلیِ اخیر: `DATABASE_URL` و متغیرهای PG/Redis unset؛ Docker/Podman/PostgreSQL/Redis/k6 نصب نیستند. اجرای `npm test` از JSON/in-memory store استفاده می‌کند؛ نتیجه‌اش فقط regression code/harness است، نه evidence دیتابیس یا ظرفیت.
- ایرادهای مستنداتیِ پیدا‌شده بسته شدند: نمایه و release note موجودی ۲۶ مهاجرت (۰۰۱–۰۲۶) را از ادعاهای تاریخی جدا می‌کنند؛ قاعدهٔ ممیزیِ عددِ ۵ میلیون دیگر مقدار معتبر ۲٫۵ میلیون را false-positive نمی‌گیرد. اختلاف شمار وضعیت ریشه‌یابی شد: آمارگیر قبلی فقط ۴۴ فایلِ قفل را «منجمد» می‌شمرد و متادیتا به‌علت fallback نام‌پایه، سه README زیرپوشه را از README ریشه ارث‌بری می‌داد. اکنون مسیرهای زیرپوشه دقیق‌اند و هر دو ابزار با طبقه‌بندی کانونیک ۵۳۰ فعال / ۴۵ منجمد / ۳ زنده / ۲۰ آرشیو هم‌راستا هستند؛ شمارِ نمایهٔ جستجوی تولیدی ۴۰۰۱ توکن است (با ۷۸ سند روزانه)؛ گزارش هماهنگی صفر تعارض دارد.

## تصمیمِ وضعیت

**M15-01: BLOCKED / REVALIDATION_REQUIRED** — بازبینیِ ایستا تکمیل است، اما معیارهای عملیاتی بالا بازند؛ این مأموریت DONE/CERTIFIED نیست. **M15-02: NOT STARTED** — طبق ترتیبِ خواسته‌شده تا تکمیل M15-01 نگه داشته شد؛ هیچ عددِ synthetic/برآوردی به‌عنوان ظرفیتِ اندازه‌گیری‌شده ثبت نشد. برای ادامه، محیطِ staging ایزوله و دسترسیِ امنِ لازم باید در اختیارِ اجرا باشد؛ سپس command/input/output/exit/SHA/environment/run-count ثبت شود.

## کنترل‌های محلی

تست‌های مستنداتِ همان نوبت: docs index 75/75، map 23/23 با صفر یتیم، onboarding 30/30، maintenance 45/45، handoff 4/4، docs health 9/9، docs consistency 22/22، docs metrics 25/25، docs metadata 18/18 و freeze marker 14/14؛ `docs-stats-sync --check --freeze` صفر. `npm test` نیز exit 0 (suite اصلی 39/39، REST API suites 31/31، و smoke 547/547). این سبزی‌ها **هیچ‌یک** جایگزین E3 runtime evidence نیستند.

---

# بستنِ چهار آیتمِ باز + تثبیتِ مجوزِ دائمیِ push/merge (#454 · #443 · #441؛ #433/#434 باز ماندند) — ۲۰۲۶-۱۰-۱۶

**Mission:** رسیدگی/بستنِ Issueهای #454 · #443 · #434 · #433 و PR #441 · **Owner:** OpenCode (executor) · **Control Plane:** کاربر · **HEAD مبنا:** `origin/main` = `31010ebd` · **شاخه:** `docs/session-closeout-2026-10-16`.

## تصمیمِ حاکمیتی (به‌روزرسانیِ H1)

طبقِ دستورِ صریحِ مالک (۲۰۲۶-۱۰-۱۶): از این پس **push و merge به `main`** و **بستنِ issue/PR** بدونِ توقف برای تأیید مجاز است؛ همواره «درست‌ترین راه با کمترین ریسک». نگهبان‌های ضدِریسک دست‌نخورده: force-push ممنوع · بدون token · شواهد + جهش · تأییدِ انتشار با `ls-remote`.

## نتیجهٔ بستن (تصمیمِ کم-ریسک)

| آیتم | اقدام | دلیل |
|---|---|---|
| **#454** ممیزیِ دروازهٔ CI | **بسته** | اصلاحات با PR #465 روی `main@31010ebd` نشست؛ بندهای ۱·۳·۵·۶·۷·۸·۹ رفع/تأیید؛ بند۴ (۱۳ فایلِ skip) بازبینی و **false-positive** تشخیص داده شد؛ بند۲ دروازهٔ طراحی و بند۱۰ کارِ بهداشتی |
| **#443** اولویتِ Control-Plane | **بسته** | خروجی (تثبیتِ اولویت در مستنداتِ کانونیک) با PR #444 **ادغام‌شده** |
| **#441** PR «bounded reads» | **بسته (superseded)** | ۱۰ روز بی‌تغییر + CONFLICTING؛ **تست‌هایش در هیچ دروازه‌ای سیم‌کشی نشده** ⇒ شواهد هرگز در CI اجرا نمی‌شد؛ `n22-hydrate-cap` روی پورت ۵۴۳۳ قفل؛ بدنهٔ `server/db.js` و `server/sync.js` سطحِ ریسکِ tenant-isolation. بازنشانیِ تازه از `main` لازم است (شاخهٔ `m15-04` حفظ شد) |
| **#433** دروازهٔ طراحیِ کش M15 | **باز** + کامنتِ وضعیت | DESIGN ONLY؛ سندِ کانونیک موجود است ولی شاهدِ بازبینیِ مستقل ثبت نشده ⇒ ارتقای وضعیت بدونِ شاهد ممنوع (H14/H17) |
| **#434** اپیکِ M15 | **باز** + کامنتِ وضعیت | اپیکِ بلوغِ سیستم؛ گواهیِ current-head محقق نشده ⇒ بستن = false-green |

## یافتهٔ عملیِ کلیدی

دقیقاً همان الگویِ false-coverage که #465 رفع کرد در #441 زنده بود: تست‌ها **موجود ولی بی‌سیم** ⇒ «TEST EXISTS ≠ TEST RUNS». این باید معیارِ دروازهٔ بستن/ادغامِ PRهای آینده شود.

## عدد سنجیده‌شده (E3 — اجرای واقعی محلی + تأییدِ GitHub)

- `origin/main` = `31010ebd37680e5408e8076bede15354f8a4303f` (mergeِ #465، ادغام‌شده توسط مالک).
- وضعیت پس از اجرا در GitHub بازخوانی شد: #454=CLOSED · #443=CLOSED · #441=CLOSED · #433=OPEN · #434=OPEN.
- شواهدِ سبزِ #465 روی همان HEAD/شاخه: build:check=0 · npm test=0 (smoke ۵۴۷/۵۴۷) · lint=0 · docs-stats-sync --check=0 · migrate-helper --check=0 · docs-freeze-marker=۱۴/۱۴ · zero-suite=۴/۴.

## چه باز ماند

- #433 (بازبینیِ مستقلِ معماریِ کش)، #434 (گواهیِ M15) — عمداً باز.
- بند۴ #454: توصیهٔ registryِ متمرکز برای شمارنده‌های skip در سوئیت‌های بی‌سیم.
- بند۱۰ #454: مهاجرتِ `tools/ft/runs/payesh-sft-005/adapter/tokenizer.json` (۱۱٫۴MB) به artifact store.

## قدم بعدی

1. M15: بازنشانیِ #441 از `main` + سیم‌کشیِ تست‌ها به CI + پارامتریک‌کردنِ پورتِ n22.
2. بازبینیِ مستقلِ `docs/PAYESH_ADAPTIVE_CACHE_ARCHITECTURE.md` ⇒ بستنِ #433.
3. مهاجرتِ `tokenizer.json` به artifact store.

**Status:** `VERIFIED` برای اقدام‌های GitHub (وضعیت بازخوانی شد) · مستندات در همین نوبت به‌روز شد (H11/H12).

---

# Issue #454 — بازممیزی و اصلاحِ دروازهٔ CI/تست — ۲۰۲۶-۱۰-۱۶

**Mission:** بازممیزیِ ده‌بندیِ Issue #454 روی HEAD منجمد و رفعِ مواردِ باز، به‌صورتِ **شاخهٔ پیشنهادیِ ادغام‌نشده** · **Owner:** OpenCode (executor) · **Control Plane:** کاربر · **HEAD مبنا:** `0e389391` = `origin/main` · **شاخه:** `fix/454-ci-test-gate-remediation` (ادغام‌نشده — اصل هشتم §۰).

## چه انجام شد

| بند #454 | وضعیت روی HEAD | اقدام |
|---|---|---|
| ۱ decouple lint | از قبل رفع‌شده (lint آخرین گام، خط ۴۸۷) | بدون تغییر |
| ۲ cascade در strict-verification | **باز** | `if: always()` روی Core tests + `always() &&` روی truth gate |
| ۳ zero-suite در API runner | **باز** | گاردِ fail-closed + `runSuites()` + تستِ رگرسیون |
| ۴ شمارنده‌های skip (۱۳ فایل) | باز | **تعمداً دست‌نخورده** (نیازمند فهرستِ ممیزیِ خارجی؛ ریسک شکستن ۵۹ سوئیت) |
| ۵ ردیف مهاجرت `026` | **باز** | افزودن به `docs/MIGRATION_GUIDE.md` §۸ |
| ۶ صفر-سوئیت در `run-all-tests.sh` | **باز** | `[ "$GREEN" -eq 0 ] ⇒ exit 1` |
| ۷ lint سبز | از قبل سبز | بدون تغییر (۰ خطا · ۱۳۷۱ هشدار ≤ ۱۳۷۹) |

**VERIFIED on current HEAD (`0e389391` + تغییرات) — E3 (اجرای واقعی محلی):** `npm run build:check`=0 · `npm test`=0 (smoke ۵۴۷/۵۴۷) · `npm run lint`=0 · `node tools/docs-stats-sync.js --check`=0 · `node tools/migrate-helper.js --check`=0 (شمارهٔ بعدی ۰۲۷) · `node tests/zero-suite-fail-closed.test.js`=۴/۴ exit 0 · `bash -n scripts/run-all-tests.sh`=0.

**Negative proof (جهش):** حذفِ گاردِ صفر-سوئیت ⇒ تست **exit 1** با سطرِ قرمزِ «empty registry fails closed» و بازتولیدِ همان false-green اصلی (`0/0 سوئیت موفق — بدون خطا ✅`)؛ فایل بایت‌به‌بایت بازگردانده شد ⇒ **TEST VALID**.

**مستندات (H11):** `docs/AI_PROMPT.md` + `CONTRIBUTING.md` در همان نوبت به‌روز شدند.

**OPEN/NEXT:** بندِ ۴ و بندِ ۱۰ نیازمندِ تصمیمِ control-plane · گیتِ `strict-verification` تا بازسازیِ رژیم روی SHA نهایی **سرخ می‌ماند** (fail-closed طراحیی؛ علت: schema پین‌شدهٔ گیت A-30 — `status/requirement/head_sha/reviews/expected_ids/human_governance` — و `head_bound=e4584806`؛ سبزِ مصنوعی ساخته نشد) · یافتهٔ جانبی: `tests/handoff-integrity.js` **کهنه/بی‌سیم** است (به `HANDOFF.md` ریشه اشاره می‌کند که در `2f3b23c3` آرشیو شد؛ روی HEAD قرمز است و به `run.js` سیم‌کشی نشده) · تنها secret موجود `NOTION_API_KEY` است ⇒ `DATABASE_URL` نیست ⇒ truth-gate همواره skip.

**Status:** `FIXED-SCOPED` (نیازمندِ verification مستقل/CI و مجوزِ ادغامِ ناظر).

---

# OpenCode/Atria Bootstrap Reconciliation — 2026-10-06

**Mission:** P0 bootstrap reconciliation + current-head synchronization · **Owner:** Atria (executor) · **Control Plane:** ChatGPT · **HEAD:** `bb0b5fa6` = `origin/main`
**Before:** stale clone on `feat/a11y-rebuild` @ `24cc5e1` (old line; merge-base `458867e`; 977 local-only vs 3064 remote-only commits) → synced via `checkout main` + `reset --hard origin/main` (no tracked work lost; old line preserved on `feat/a11y-rebuild` + `feat/agents-md-activation` @ `081448a`).

**DONE:** `AGENTS.md` ← Atria operating model (roles · Current HEAD Rule · False-Green Law · negative proof · scope/parallel-session discipline · status vocabulary · task-observer activation · N-36 dual-identity warning) · `.claude/skills/payesh-mission/SKILL.md` added (10-phase mission protocol; 2 corrupted strings fixed) · `.gitignore` ← `skill-observations/` · experience memory live (`skill-observations/log.md`, Observations 1–3).

**Verified on current HEAD:** canonical docs ALL PRESENT · N-36 dual identity — original N-36 (API/Test-CI parity) = OPEN/NOT-RUN; N-36/M15-CACHE-PACMA/M15-05 durable invalidation = IMPLEMENTED + VERIFIED on live PG/Redis 2026-10-04 (60/60 tests, produce 511/s, consume 731/s, latency 5ms), completion commit = current HEAD · M15-01 discovery artifact present (scale/reliability gap audit 2026-10-05) · M15-02/03/04/06–09 OPEN · control-plane claim "M15-03 VERIFIED/FIXED-SCOPED" has NO evidence artifact on current main → **NOT VERIFIED** · task-observer activation VERIFIED behaviorally (session-start invoke + observations written this session).

**OPEN/NEXT:** M15-02 identified, NOT started (Control Plane decision) · M15-03 needs evidence or downgrade · parallel-session report `docs/REPORT_OPENCODE_BOOTSTRAP_2026-10-06.md` left untracked (not ours to commit).

---

# Wave 18 — National Load Testing — Handoff

**Date:** 2026-09-12
**Branch:** `feat/wave18-load-test` (بازسازی‌شده روی `main` @ `20ed3e8` — بدون دست‌زدن به شاخه‌های دیگر)
**PR:** [#94](https://github.com/rezaa2544/p2/pull/94) (باز؛ mergeable ✓ — پوش تأییدشده با `git ls-remote`: head `60d85c1`)
**Status:** هر ۵ سناریوی طرح روی محیط production-like سندباکس اجرا و مستند شد
**Author:** rezaa2544

---

## چه ساخته/اجراء شد

- **محیط:** PostgreSQL 17.11 (`payesh_w18`) + Redis 8.0.2 روی یک جعبهٔ ۲vCPU/۲GB؛ دیتاست ملی مقیاس ۰٫۳ (seed=20260912): ‏۳۰٬۰۰۰ مدرسه، ۳۰۰٬۰۰۰ کلاس، ۳٬۰۰۰٬۰۰۱ کاربر، ۱۵M سطر حضور، ۶M نمره (~۷٫۶GB)؛ بارگذاری با `tools/w18-load-pg.sh` (۸m10s)؛ k6 v2.2.0.
- **اجرا:** پنج سناریو (بار ۵۰۰/s، اوج ۲۰۰۰/s، فشار رَمپ ۱۰۰→۵۰۰۰/s، جهش ۵۰۰→۳۰۰۰، سوک ۱۰۰۰/s×۱۵m فشرده) با سوئیتِ ارتقایافتهٔ `tests/performance/suites/national-load-test.js`: استخر ۴۰ مدیر واقعی (`PAYESH_USERS=phone:nid,…`)، نوشتنِ حضور با idهای نشست/دیتاست (نسبت ۸:۱)، envهای `SPIKE_BASE`/`TIME_SCALE`/`MAX_VUS`/`SUMMARY_FILE`. اعداد کامل در `docs/WAVE18_LOAD_TEST_REPORT.md`.
- **سه یافتهٔ معماری (ریشه‌یابی کمّی + رفع/پیشنهاد):**
  1. بوتِ PG-live با هیدراتاسیون کامل جداول ⇒ OOM گارانتی‌شده (۲۴M سطر). رفعِ اعمال‌شده: envهای `PAYESH_PG_HYDRATE_LIMIT=tbl:cap` / `PAYESH_PG_HYDRATE_SKIP` در `server/db.js` (پیش‌فرض = رفتار قبلی؛ `server/index.js` لاگ capped/env-skipped).
  2. هزینهٔ حافظهٔ هر درخواستِ هم‌زمان ~۱MB (سنجش ۳۵۰-موازی: ۳۱→۳۴۶MB) — عاملِ اصلی: snapshotِ `JSON.parse(JSON.stringify(store[c]))` به‌ازای هر sync (O(collection) نه O(batch)). پیشنهادِ ثبت‌شده در گزارش §۵-۲.
  3. رشدِ نامحدودِ آینهٔ store در مسیرِ نوشتن (۱۰,۴۸۸B/نوشتن سنجیده شد) + auth با اسکن خطی و بدونِ ایندکس `users.phone`.
- **نتیجهٔ سلامت:** صفر خطای نوشتن در هر ۵ سناریو (۱۹٬۰۴۲ sync اتمیک؛ پس از هر مرگِ OOM، بازشماریِ PG سالم). سقفِ تک‌جعبه ~۶۳۰rps؛ مرگِ OOM فقط در فشارِ پایدار ۳×+ (exit 137، بازیابی با ری‌استارت).
- **تست‌ها:** `wave18-load` ‏38/38 · `wave18-stress` (جدید) ‏34/34 · `wave18-spike` (جدید) ‏22/22 · گیت‌های پایه پس از تغییرات: smoke ‏547/547 · check-authz ‏0 · secret-scan ‏11/11 · build --check ✓.

## محدودیت‌ها — ادعای سبز نشود

- سوکِ ۲۴h واقعی اجرا نشد (۱۵m فشرده زیر ۶٫۸× اضافه‌بار)؛ فشار ۵۰۰۰ به‌صورت iter/s عرضه با سقفِ مولد ۳۰۰ VU اعمال شد (۵۰۰۰ VU روی جعبهٔ مشترک بی‌معنا بود).
- مولد و سرور و PG روی یک جعبه بودند ⇒ اعداد، حدِ پایینِ سیستم‌اند؛ اعدادِ ۱۰M/۲۰k-rps نیازمند استیجینگِ مجزای چندنمونه‌ای طبق §21 طرح‌اند.
- `users.phone` هنوز ایندکس ندارد؛ `public-report` از آینهٔ مقیّد محاسبه می‌شود (تقریب) — هر دو در گزارش §۵ با پیشنهاد ثبت شد.
- واگرایی ابعاد مولد دیتاست با §۲.۱ طرح بار (قلم ۲ `docs/DOCS_CONSISTENCY_REPORT.md`) همچنان باز.
# Wave 10 (نوبتِ چهارم · ادامه) — مانورِ مقیاس ۲۵M + دو فیکسِ بحرانیِ ۰۰9 — Handoff

**Date:** 2026-09-12 · **Branch:** `feat/db-scale-wave10` · **Status:** همهٔ گیت‌ها سبز؛ تحویل کامل

## این ادامه چه شد

1. **مانورِ مقیاس (باقی‌ماندهٔ ردیفِ ۱۰):** بعد از تحویلِ نوبتِ چهارم، سندباکس
   ریست شد؛ PG 17.11 بازنصب، کلونِ مجدد، db اختصاصیِ `payesh_scale` با
   **۲۵M نمره + 600k حضور** (سقفِ دیسکِ ۲۵GB؛ ۵۰M در محاسبهٔ اولیه جا
   نمی‌شد — همین‌طور مستند شد). اجرای اولِ ۰۰9 رویِ آن **دو یافتهٔ سختِ
   جدید** بیرون کشید که در ۱.۸M سطر دیده نمی‌شدند:
   - **قفلِ FK رویِ جدول‌هایِ والد:** FKهایِ داخلِ CREATE داخلِ تراکنشِ کپی،
     `SHARE ROW EXCLUSIVE` رویِ users/schools/classes/subjects تا کامیتِ
     کپی نگه می‌داشتند ⇒ INSERT روی users **۵+ دقیقه بلاک** (و تفسیرِ
     «فشار WAL» استیجینگ هم اصلاح شد — §۹.۳). `NOT VALID` رویِ partitioned
     ممنوعِ PG 17 است. فیکس: **FK با ALTER رویِ جدولِ خالی قبل از کپی**
     (اعتبارسنجی آنی؛ چکِ سطربه‌سطر حینِ کپی با key-share سطری).
   - **OOMِ کپیِ تک‌تراکنشه:** ~۵۰B حافظهٔ bookkeeping به‌ازایِ هر سطر ⇒
     در ~۱۱M سطر بک‌اند با rss=1.3GB کشته شد. فیکس: **کپیِ chunk-commit با
     PROCEDURE** (هر ۱۵۰k سطر COMMIT؛ ~۷.۵MB حافظه) + **ازسرگیری از
     MAX(id)** — کرش وسطِ کپی ⇒ رانِ بعدی ادامه می‌دهد.
2. **اجرای دوم با ۰۰9 مقاوم‌شده — سبزِ کامل (۲ vCPU/۲GB RAM):**
   مهاجرتِ ۲۵.۶M سطر **۱۹.۶ دقیقه** (~۲۱.۸k سطر/s) · خواندن/نوشتن err=0
   (p50=۱–۲ms) · **نوشتنِ users حینِ کپی ۵.۲ms** · بدترین توقفِ هر دو =
   **پنجرهٔ swap ~۳۶s** (کچ‌آپِ ضدالحاق کلِ جدولِ قدیمی را زیرِ قفل اسکن
   می‌کند — با اندازهٔ جدول مقیاس می‌یابد؛ مسیرِ بهبود: پیشیکیتِ chg؛ ثبت شد)
   · راستی‌آزمایی همه صفر · countNew−countOld=۸۱ (نوشته‌هایِ post-swap) ·
   دفترِ ۱۴۹۵ سطریِ نویسنده کامل درست.
3. **رصدِ post-migration در ۲۵M:** فیدِ chg **۱ms** · واترمارکِ ۱۴ جدول
   ۴ms · اسکنِ سالِ هرس‌شده (۴.۲M سطر) ۱۴۰ms · فول‌اسکن ۶s · مسیرِ زمانی
   ۲.۲s برای ~۲.۱M سطر — فیدِ chg ~۲۰۰۰× سریع‌تر.
4. **تست‌ها:** `tests/partitioning.js` **۵۵ → ۶۱**: U8a/U8b (قراردادِ FK و
   chunk-commit در سورسِ ۰۰9) · L10 (۶ FK رویِ جدول‌هایِ نهایی validated) ·
   L11a/b/c (**قتلِ واقعیِ بک‌اند بعد از اولین چانکِ کامیت‌شده — با
   pg_terminate_backend، نه SIGKILLِ کلاینت که بک‌اند را نمی‌کشد — ⇒ رانِ
   مجدد از مرزِ MAX(id) ازسرگیری و سبز**) · رگرسیونِ نویسندهٔ نشت‌کرده و
   پاک‌سازیِ مستقل از وضعیتِ قبلی. `.down` هم قوی‌تر شد: بازیافت با معیارِ
   جفتیِ (id, created_at) (سطرِ هم‌id/created_at-متفاوت گم نمی‌شود).
5. **یادداشتِ عملیاتی:** کرشِ واقعی وسطِ ساختِ جدول‌ها ممکن است فایل‌های
   یتیمِ ~۷GB روی دیسک بگذارد (pending-deletes گم می‌شود) — روشِ پاک‌سازی
   در ران‌بوکِ §۹.۶ ثبت شد.

## گیت‌ها (همه سبز)

smoke **547/547** · check-authz **0** · secret-scan **11/11** ·
partitioning **۶۱/۶۱** · chg_id_cursor **33/33** · wave10-retention
**15/15** · wave10-chg-id **31/31** · wave10-db-scale **26/26** ·
migration-sequence ✓ · docs-consistency ✓ · build --check ✓

## محدودیت‌ها — سبز گزارش نشود

- ۲۵M سقفِ دیسکِ سندباکس بود؛ **۵۰M/۲۸۸M اجرا نشد** — برون‌یابیِ صادقانه:
  ۵۰M ≈ ~۴۰ دقیقه و ۲۸۸M ≈ چند ساعت رویِ همین هاردویر (I/O-bound)؛
  سخت‌افزارِ تولید بهتر است.
- پنجرهٔ swap در ۲۵M ≈ ۳۶s و با اندازهٔ جدول مقیاس می‌یابد (ضدالحاقِ
  کامل‌اسکن زیرِ قفل) — بهبودِ آینده: پیشیکیتِ chg برای کچ‌آپ.
- ازسرگیری در ۲۵M تست نشد (L11 در ۳۲۰k آن را اثبات می‌کند).
- استیجینگ/تولیدِ واقعی همچنان در دسترس نیست؛ همهٔ اعداد از PG 17.11
  محلیِ سندباکس است.

## پی‌آیندهای پیشنهادی نوبتِ بعد

- پیشیکیتِ chg برای کچ‌آپِ فاز C (پنجرهٔ swap را از «اسکنِ کلِ جدول» به
  «فقط سطرهایِ تغییرکرده از شروعِ کپی» می‌رساند).
- اجرای ۰۰9 + فعال‌سازیِ فلگ در تولیدِ واقعی وقتی در دسترس شد (ران‌بوکِ §۹.۶).
- بعد از bake: drop دستیِ `*_old` + پایشِ رشدِ default partition.

---

# Wave 10 (نوبتِ چهارم) — اجرای Partitioning در استیجینگ + Retention سالانه — Handoff

**Date:** 2026-09-12 · **Branch:** `feat/db-scale-wave10` · **Status:** همهٔ گیت‌ها سبز؛ تحویل کامل

## این نوبت چه شد

1. **اجرای ۰۰۹ در «استیجینگ» (۱.۸M سطر، ترافیکِ هم‌زمان):** جانشینِ
   استیجینگ = PG 17.11 خودِ سندباکس، دیتابیسِ اختصاصیِ `payesh_staging`
   (grades 1.2M چندساله + attendance 600k؛ seed ~۶۰s). هارنسِ
   `/home/user/staging/` (خارج از مخزن): `seed.sh` · `run-009.js` (خوانندهٔ
   120ms + نویسندهٔ واقعی persistOpsBatch با فلگ روشن، حینِ مهاجرت) ·
   `perf.js` (رصدِ post-migration). سه اجرای کاملِ سبز.
2. **سه یافتهٔ سختِ هم‌زمانی که فقط اجرای واقعی آشکار کرد — هر سه در ۰۰۹
   فیکس شد:**
   - کپیِ تک‌تراکنشه ⇒ نوشته‌های حینِ کپی در `*_old` اسیر + پنجرهٔ قفلِ بلند
     ⇒ **دو تراکنش + کچ‌آپِ ضدالحاق زیرِ ACCESS EXCLUSIVE کوتاه**.
   - تریگرِ chg حینِ کپی رویِ هر سطرِ کپی می‌پرید ⇒ کچ‌آپِ تمام‌جدول ⇒
     **DISABLE/ENABLE دورِ کپی** (chg_id کپی حفظ می‌شود — تستِ L3e).
   - **بازنویسیِ معکوس:** پیشیکیتِ تساویِ chg نوشتهٔ تازهٔ post-swap را با
     کهنهٔ `*_old` برمی‌گرداند (در استیجینگ wrong=1 واقعی دیده شد) ⇒ شرطِ
     تازگی **`p.chg_id >= o.chg_id`** در هر ۶ ضدالحاق (last-writer-wins).
3. **اعدادِ نهایی استیجینگ (run4/run5):** مهاجرت ۵۷–۶۵s · خواندن‌ها err=0،
   p50=۲–۳ms، p95=۸–۱۶ms، **بدترین توقف ۱.۸–۲.۲s** (پنجرهٔ swap) ·
   نوشتن‌ها err=0، p50=۷–۱۱ms، ولی **بدترین کامیت ۴۱–۴۷s** (فشار WAL حینِ
   کپی — توصیه: بازهٔ کم‌ترافیک؛ مستند در §۹.۳) · راستی‌آزمایی همه صفر ·
   ANALYZE داخلِ ۰۰9 بینِ تراکنش‌ها.
4. **رصدِ post-migration (perf.js):** فیدِ chg **۱–۲ms** · واترمارکِ ۱۴
   جدول ۴ms · مسیرِ زمانیِ v2 در پنجرهٔ حجیم ۸۱k سطری ~۱s (فیدِ chg
   ~۵۰۰× سریع‌تر) · اسکنِ سالِ هرس‌شده ۳۰ms.
5. **Retention سالانه (تحویلِ جدید):** `tools/partition-retention.js`
   (fail-closed: dry-run پیش‌فرض · فقطِ `*_y<YYYY>` · default هرگز · سالِ
   جاری/آینده هرگز · بایگانیِ pg_dump پیش از حذف، شکست ⇒ حذف نه) +
   `tests/wave10-retention.js` **۱۵/۱۵** + `infra/cron/partition-retention.cron`
   (ماهانه باِ بایگانی + پیشاهنگِ هفتگیِ dry-run؛ سیاست: ۵ سال).
6. **تست‌ها:** partitioning **۴۲→۵۵** (U7 خاموشیِ تریگر؛ L3e حفظِ chg_id؛
   L9 اسیر/کچ‌آپ/سرگردان؛ L9e-1/2 رگرسیونِ بازنویسیِ معکوس).

## گیت‌ها (همه سبز)

smoke **547/547** · check-authz **0** · secret-scan **11/11** ·
partitioning **55/55** · chg_id_cursor **33/33** · wave10-retention
**15/15** · wave10-chg-id **31/31** · wave10-db-scale **26/26** ·
wave10-pgbouncer **22/22** · migration-sequence ✓ · docs-consistency ✓ ·
build --check ✓

## محدودیت‌ها — سبز گزارش نشود

- **استیجینگِ واقعی از سندباکس قابل‌دسترس نیست** — همهٔ اعدادِ §۹ از
  PG 17.11 محلی باِ دادهٔ مصنوعیِ ۱.۸M سطری است؛ همین‌طور مستند شده.
- **۵۰M/۲۸۸M اجرا نشد** — نرخِ کپی ~۳۱k سطر/s ⇒ مرتبهٔ چند ساعت
  (I/O-bound)؛ برون‌یابیِ صادقانه در §۷.۴/§۹.۳.
- سنجهٔ «دلتای ۱h» باِ seed واقع‌گرایانه (updated_at=created_at + ۸۰۰
  ویرایشِ امروز) گرفته شد؛ پنجرهٔ حجیم ۸۱k سطری مصنوعِ تاریخ‌های آیندهٔ
  seed است و همین‌طور برچسب خورده (§۹.۴).
- read-replica همچنان fake-DB.
- PG محلی بین ترن‌ها ریست می‌شود؛ بازسازی: سربرگِ `tests/partitioning.js`
  و §۹.۱ هارنس.

## نکتهٔ اصلاحی نسبت به نوبتِ سوم

`PAYESH_PARTITIONED_TABLES` باید **پیش از** اجرای ۰۰۹ فعال شود (نه پس
از آن) — persistOp رویِ heap هم مسیرِ نو را می‌رود و همه‌چیز idempotent
است؛ در استیجینگ همین‌طور اجرا و تأیید شد (ران‌بوکِ §۹.۶).

## پی‌آیندهای پیشنهادی نوبتِ بعد

- اجرای ۰۰۹ + فعال‌سازیِ فلگ در استیجینگِ واقعی/تولید وقتی در دسترس شد
  (ران‌بوکِ آماده: §۹.۶).
- مانورِ مقیاس ۵۰M+ در محیطِ باِ I/O واقعی.
- پایشِ رشدِ `default` partition (سریع‌الرشد بودنش یعنی سطر خارجِ بازه).

---

# Wave 10 (نوبتِ سوم) — Partitioning زنده + chg_id↔Cursor v3 — Handoff

**Date:** 2026-09-11 · **Branch:** `feat/db-scale-wave10` · **Status:** همهٔ گیت‌ها سبز؛ تحویل کامل

## این نوبت چه شد

1. **محیطِ PG زنده:** PostgreSQL 17.11 در سندباکس + role/db `w10`/`payesh_w10`؛
   زنجیرهٔ `001→008` از صفر سبز شد.
2. **مهاجرتِ `012_partition_grades_attendance.sql` (+down):** پارتیشن‌بندیِ
   چهارفازیِ grades/attendance (RANGE(created_at) سالانه + default؛ PK ⇒
   (id, created_at)؛ کپیِ دسته‌ایِ ۵۰k؛ swap یک‌تراکنشی با حفظِ نام‌های
   ایندکس/سکوئنس؛ `*_old` برای rollback، `*_recovered` در down). سه اصلاحِ
   مهمِ دیباگ: حذفِ ۳ ستونِ غیرواقعیِ grades (زنجیرهٔ مهاجرت مرجع است، نه
   schema اپ) + دو ایندکسِ جاافتادهٔ ۰۰۲ (`school_class_date`،
   `school_student_subject`) + رقصِ rename کامل.
3. **رفعِ مسدودکنندهٔ persistOp** (`server/db.js`): جدولِ در
   `PAYESH_PARTITIONED_TABLES` ⇒ UPDATE→INSERT→23505→UPDATE-retry؛ مسیرِ
   legacy دست‌نخورده. خروجیِ `isPartitionedTable` هم export شد.
4. **اتصالِ chg_id به کرسرِ v3:** `cursor.js` (sign سه‌پارامتری + verify) ·
   `pull.js` (`captureChgWatermark` pre-read + مسیرِ byChg بدونِ time-guard +
   `chg_watermark` در پاسخ) · `syncdelta.js` (`CHG_TABLES`).
5. **دو باگِ coercion که تست‌ها گرفتند:** `sign(…,null)` می‌ساخت cw=0 (فیدِ
   chg از صفر!) و `verify` با `Number([1])`/`Number(true)` عبور می‌داد — هر
   دو فیکس + رگرسیون.
6. **تست‌ها:** `tests/partitioning.js` **۴۲/۴۲** (واحد ۱۶ + زندهٔ ۲۶ روی
   PG با فیکسچرِ 180k: پریتی، EXPLAIN pruning، وارون‌سازی) ·
   `tests/chg_id_cursor.js` **۳۳/۳۳** (جدید) · MR1/M17 فاز ۴ به v3+cw
   مهاجرت شد.

## گیت‌ها (همه سبز)

smoke **547/547** · check-authz **0** · secret-scan **11/11** ·
partitioning **42/42** · chg_id_cursor **33/33** · wave10-chg-id **31/31** ·
wave10-db-scale **26/26** · wave10-pgbouncer **22/22** · delta-phase4 **23/23**
(+ جهش **20/20**) · delta-sync-hardening **19/19** · contract-layers **18/18**
· pull-bootstrap **12/12** · pull-to-refresh **15/15** · wave3-keyset **13/13**
· migration-sequence ✓ · build --check ✓

## محدودیت‌ها — سبز گزارش نشود

- **۵۰M/۲۸۸M در سندباکس اجرا نشد** — فیکسچرِ 180k + زمان‌سنجی
  (~۳۵k سطر/s کپی) + برون‌یابیِ مستند (۵۰M ≈ ۲۴ دقیقه؛ فقط مرتبهٔ بزرگی).
  `docs/WAVE10_DB_SCALE.md` §۷.۴.
- read-replica همچنان fake-DB (تأییدِ نهایی موعودِ استیجینگ).
- ۰۰۹ روی استیجینگ/تولید هنوز اجرا نشده — پیش‌نیازِ فعال‌سازی: تنظیمِ
  `PAYESH_PARTITIONED_TABLES=grades,attendance` **فقط پس از** اجرای ۰۰۹.
- PG زندهٔ سندباکس بین ترن‌ها پاک می‌شود؛ راه‌اندازیِ تکرارپذیر در
  `tests/partitioning.js` سربرگ + `docs/WAVE10_DB_SCALE.md` §۷.

## پی‌آیندهای پیشنهادی نوبتِ بعد

- اجرای ۰۰۹ بر استیجینگ با دادهٔ واقعی + `ANALYZE` پس از کپی.
- فعال‌سازیِ `PAYESH_PARTITIONED_TABLES` در compose استیجینگ + پایشِ
  متریک‌های pool پس از تعویض.
- retention سالانهٔ پارتیشن‌ها (detach/drop سال‌های قدیمی با تأییدِ وزارتی —
  طراحی در §۳ نوبتِ دوم).
- کلاینت: نمایشِ سنجهٔ `chg_watermark` در پنل دیباگِ سینک (اختیاری).

---

# Bug Hunt Session 8 / Wave 9 — Handoff

**Date:** 2026-09-11
**Branch:** `feat/bughunt-session8-wave9`
**Status:** Performance fixes complete; delivery gates/documentation in progress
**Code-fix HEAD:** `685f935`
**Author:** rezaa2544

---

## Completed in this session

- Eight independent performance/resource fixes were completed with red regression, fix, mutation test, and separate Conventional Commit: `062fbe3`, `324eec8`, `8f45f54`, `d4fc168`, `6035028`, `dd2d7eb`, `6aeb5ba`, `e54b998`.
- Wave 8 outbox mutation-fixture drift was repaired in `685f935`; final `wave8-outbox` is 14/14 and its mutations are 5/5.
- Fast gates are green: smoke 547/547, authz exit 0, secret scan 11/11, build check pass, Wave 9 39/39.
- Session 8 regressions total 38/38 checks across the eight suites; all 16 Session 8 mutants were killed and every baseline was restored green.
- Detailed evidence: `docs/WAVE9_SESSION8_PERFORMANCE.md`; cumulative report: `docs/BUG_HUNT_REPORT.md`.

## Explicit limitations — do not report as green

- `tests/wave8-deep-audit.js` is missing from the repository; running it produced `MODULE_NOT_FOUND`.
- `scripts/run-all-tests.sh` did not reach a final total during the clean attempt because stale/overlapping runner processes were stopped after the tool window. Partial legacy reds remain unaccepted; no full-suite green claim is made.
- Local Node is v20.20.2 while the package engine requests >=22; the fast gates run but retain that environment warning.
- Ruflo is not installed in the sandbox. The requested key `bug_hunt_session8` is pending; no fabricated memory-write result exists.

## Delivery status

- Fast gates were repeated after the documentation commit: smoke 547/547, authz exit 0, secret scan 11/11, build check pass, Wave 8 outbox 14/14 + mutations 5/5, and Wave 9 39/39.
- With temporary authentication, `feat/bughunt-session8-wave9` was pushed successfully; the permanent remote remains credential-free.
- PR created: `https://github.com/rezaa2544/p2/pull/75` with title `fix: bug hunt session 8 (wave 9 performance)`.
- Fallback bundle remains verified at `/home/user/bandle/bug-hunt-session8-wave9.bundle`; 24 credential-free patches are in `/home/user/bandle/patches/`.
- Ruflo registration `bug_hunt_session8` is pending because `ruflo` is not installed; no fabricated memory result is recorded.

---

# Historical handoff — Wave 19 Chaos Residuals

**Date:** 2026-09-11
**Branch:** feat/wave19-residuals
**Status:** In Progress
**Author:** rezaa2544

---

## Session Summary

Wave 19 Chaos Residuals session: re-running C1-C6 checks with Redis 7.4.2, adding network-level chaos (AZ partition) and WAL-disk-full scenarios, running all tests, and creating PR.

## Infrastructure Limitations

- npm install times out: jsdom, ruflo not installed
- bash not available: Required for tools/chaos-test.sh and wave19-chaos.js C1-C3
- ruflo@3.39.2 does not exist on npm registry
- Linux-only tools: tc, netem, fallocate unavailable on Windows
- PostgreSQL/Redis not running as embedded instances

## Tests Status

| Test | Result | Notes |
|------|--------|-------|
| node tests/smoke.js | SKIPPED | jsdom not installed |
| node tools/check-authz.js | PASS | 385 actions, all authorized |
| node tests/secret-scan.js | 10/11 | 4 hits are false positives |
| node build.js --check | PASS | Bit-for-bit match |
| node tests/wave19-chaos.js | PARTIAL | C1-C3 fail (no bash) |
| node tests/wave16-dr.js | 73/75 | 2 pre-existing failures |

## Scenarios (Documented, DRY_RUN)

1. kill-api (SIGKILL)
2. redis-down
3. pg-down
4. net-latency
5. disk-full
6. AZ partition (added)
7. WAL-disk-full (added)

## Commits

1. feat: add Wave 19 chaos live report and HANDOFF.md
2. feat: add S6 AZ partition + S7 WAL-disk-full to Wave 19 plan
3. feat: link chaos playbooks in INCIDENT_RESPONSE.md

## PR

See gh pr create output below.

## Next Steps

1. Install dependencies on a machine with better network
2. Set up PostgreSQL 16 + Redis 7.4.2 via embedded-postgres
3. Install Git Bash/WSL for bash compatibility
4. Execute --live scenarios
5. Install ruflo from source or alternative registry
6. Run network-level chaos and WAL-disk-full drills on Linux

## Incident Reference

- incident: wave19-chaos-residuals
- See docs/INCIDENT_RESPONSE.md for process
- See docs/WAVE19_CHAOS_LIVE_REPORT.md for full report

**Date:** 2026-09-11
**Branch:** feat/wave19-residuals
**Status:** In Progress
**Author:** rezaa2544

---

## Session Summary

Wave 19 Chaos Residuals session: re-running C1-C6 checks with Redis 7.4.2, adding network-level chaos (AZ partition) and WAL-disk-full scenarios, running all tests, and creating PR.

## Infrastructure Limitations

- npm install times out: jsdom, ruflo not installed
- bash not available: Required for tools/chaos-test.sh and wave19-chaos.js C1-C3
- ruflo@3.39.2 does not exist on npm registry
- Linux-only tools: tc, netem, fallocate unavailable on Windows
- PostgreSQL/Redis not running as embedded instances

## Tests Status

| Test | Result | Notes |
|------|--------|-------|
| node tests/smoke.js | SKIPPED | jsdom not installed |
| node tools/check-authz.js | PASS | 385 actions, all authorized |
| node tests/secret-scan.js | 10/11 | 4 hits are false positives |
| node build.js --check | PASS | Bit-for-bit match |
| node tests/wave19-chaos.js | PARTIAL | C1-C3 fail (no bash) |
| node tests/wave16-dr.js | 73/75 | 2 pre-existing failures |

## Scenarios (Documented, DRY_RUN)

1. kill-api (SIGKILL)
2. redis-down
3. pg-down
4. net-latency
5. disk-full
6. AZ partition (added)
7. WAL-disk-full (added)

## Commits

1. feat: add Wave 19 chaos live report and HANDOFF.md
2. feat: add S6 AZ partition + S7 WAL-disk-full to Wave 19 plan
3. feat: link chaos playbooks in INCIDENT_RESPONSE.md

## PR

See gh pr create output below.

## Next Steps

1. Install dependencies on a machine with better network
2. Set up PostgreSQL 16 + Redis 7.4.2 via embedded-postgres
3. Install Git Bash/WSL for bash compatibility
4. Execute --live scenarios
5. Install ruflo from source or alternative registry
6. Run network-level chaos and WAL-disk-full drills on Linux

## Incident Reference

- incident: wave19-chaos-residuals
- See docs/INCIDENT_RESPONSE.md for process
- See docs/WAVE19_CHAOS_LIVE_REPORT.md for full report

---

# Handoff — Wave 18 National Load Testing

**Date:** 2026-09-12
**Branch:** `feat/wave18-national-load-test`
**Status:** Staging run complete; national capacity **not** measurable on this hardware
**Full report:** `docs/WAVE18_LOAD_TEST_REPORT.md`

---

## What was actually run

Five k6 scenarios (k6 v2.2.0) against a real staging stack — PostgreSQL 17 (90
tables), the Node API, and a regenerated `scale=0.001` national dataset:

| scenario | rps | p95 | HTTP fail | writes | write_errors |
|---|---:|---:|---:|---:|---:|
| load   | 106.3 | 248.8 ms | 0% | 533 | 0% |
| peak   | 20.3  | 147,345 ms | **19.07%** | 58 | 0% |
| stress | 357.3 | 1,417.9 ms | 0% | 8,119 | 0% |
| spike  | 236.9 | 1,596.6 ms | 0% | 855 | 0% |
| soak   | 81.9  | 270.8 ms | 0% | 467 | 0% |

Raw exports are committed at `tests/performance/results/w18-*.json` and are
reproducible via `tools/wave18-summarize-results.py`.

## Failure found — peak killed the server (OOM)

At a 60 rps target the API process was killed by the OOM killer
(`anon-rss ≈ 911 MB`). Symptoms observed in that session:

- `dmesg`: `Out of memory: Killed process (node) total-vm:13211364kB, anon-rss:911480kB`
- `api.log`: `[DB] Query execution error: timeout exceeded when trying to connect` (x9)
- k6: `Error: logi…` — `setup()` login failed because the API was already dead

**Provenance warning:** the sandbox rebooted afterwards (uptime ~101 s), so the
`dmesg` ring buffer and `/var/tmp` are gone. Those three lines were read and
recorded during the run but **cannot be re-verified today**. What remains
independently verifiable is the committed k6 JSON. Re-running peak requires
rebuilding staging via `infra/wave18-loadtest/staging-bootstrap.sh`.

## Explicit limitations — do not report as green

- **National capacity (20,000 rps) was not measured and cannot be on this box.**
  2 vCPU / 1984 MB, with the load generator, the API and PostgreSQL all sharing
  those 2 cores. Failure appeared around 60 rps — three orders of magnitude
  below target. The numbers above validate the harness, not the system.
- `write_errors = 0%` in **peak is not evidence of write-path resilience**: only
  58 writes reached the server before it died (vs 8,119 in stress).
- A prior interim report quoted **1099 as "interrupted iterations"**. That was
  wrong: 1099 is `vus_max`. The correct metric is `dropped_iterations = 2346`.
  The console figure itself is not persisted in the export.
- The dataset generator still emits **no `enrollments`** (0 rows) even though
  `server/policy.js` requires one for every teacher-scoped write. The loader
  derives them from `attendance × classes` as a workaround; the generator itself
  is still unfixed.
- Generator-vs-plan dimension divergence (item 2 of `docs/DOCS_CONSISTENCY_REPORT.md`)
  remains open.

## Two false greens fixed in the harness

1. `SCENARIO=peak` built **no scenario at all** — every condition was false, so
   `options.scenarios` was `{}` and k6 ran `setup()` once. It reported
   "40.3 rps, 1 write, all thresholds green" while measuring nothing. Proof:
   `k6 inspect -e SCENARIO=peak` → `"scenarios": {}`. Fixed by adding
   `peak_standalone` plus a guard that rejects unknown `SCENARIO` values.
2. `spike` never executed: `preAllocatedVUs=200` was fixed while
   `maxVUs = SPIKE_VUS * 2`, so any `SPIKE_VUS < 100` aborted with
   `maxVUs can't be less than preAllocatedVUs` (exit 104).

## Tests status (final, on the committed tree)

- `node tests/wave18-load-test.js` — 38/38, exit 0
- `node tests/secret-scan.js` — **12/12** (was 11; new negative control), exit 0
- `node tests/check-authz.js` — 6 checks, all green, exit 0
- `node build.js --check` — 394 actions (199 writers), full match, exit 0
- `node tests/smoke.js` — 547/547, exit 0

`secret-scan` initially failed 10 green / 1 red on six sha256 values in
`data/national/scale-0.001/stats.json`. Those are the dataset's own file
checksums (all 6 verified against real file hashes; the generator is
deterministic), and `T7d` of `tests/wave18-load-test.js` requires that field.
The allowance is narrow (`"<name>.csv": "` only), the logic now lives in a named
`hexAllowed()` shared by the scan loop and a 14-case negative control, and a
mutation check confirms the control exercises the same code path.

## Next steps

1. Re-run peak/stress on real staging with separate hosts for generator and DB
   before quoting any capacity number.
2. Fix `enrollments` in `tools/generate-national-dataset.js` itself.
3. Profile API memory growth under load (`anon-rss ≈ 911 MB` at OOM looks low
   for the target load, but this hardware cannot yield a trustworthy answer).

---

## Current checkpoint — 2026-10-18 (M15-01 / SI-013)

**Binding:** `rezaa2544/p2`, branch `arena/c33a022c-p2`, source HEAD `8f6e7d5f0a823a70a58f85f7803a4d956db350ab` (matched `origin/main` at review). Per the explicit user instruction, M15-01 precedes M15-02 for this session.

- **M15-01:** current-head static rebind documented in `docs/audit/PAYESH_SYSTEM_SCALE_RELIABILITY_GAP_AUDIT_2026-10-05.md`; status **BLOCKED / REVALIDATION_REQUIRED** because no live route-RPS run, current `EXPLAIN`, deployed-observability check, or current DR run was available. **M15-02 remains NOT STARTED**; no capacity-baseline work was represented as measured.
- **Artifact safety:** the five Wave 18 JSON files are redacted only in the local worktree; a programmatic structural comparison confirmed the metrics, root groups, and workload models were unchanged. These five JSON edits are excluded from the M15-01 publication to avoid re-emitting removed values in a Git patch. Their first tracked commit (`0069a23892323f8f45a1ed4386c3dc6129fb3862`, 2026-09-25) is reachable from the public repository history. The session credentials' expiry predated that commit, but user-identity provenance is unverified. No history rewrite or public notification was performed. Incident **SI-013** is provisionally P0 pending owner review; no credential or identity value is copied into this handoff.
- `gh api .../secret-scanning/alerts` returned HTTP 403 (“Resource not accessible by integration”); alert state is unknown. The current `node tests/secret-scan.js` run exits 1 (12 green / 1 red; 82 candidate hits) and is not a clean gate; no values were printed. A dedicated staging DB/Redis/k6 environment is absent, and the sandbox cannot reach arbitrary external staging hosts.
- Current workspace-only checks: `npm test` exit 0 (tests/run.js 39/39, API suites 31/31, smoke 547/547); `node tests/capacity-saturation-probe.js` 16/16; syntax checks for four probe/auth-delta files; `node tools/capacity-saturation-probe.js --validate`; `node tests/wave18-load-test.js` 38/38; `wave10-chg-id` 31/31; `chg_id_cursor` 33/33; change-ID mutation suite 8/8; `handoff-integrity` 4/4; JSON redaction integrity; docs-index 75/75; documentation-map 23/23 (zero orphans); onboarding 30/30; freeze marker 14/14; docs stats `--check --freeze` exit 0. These local checks do not establish E3.

**Owner follow-up:** confirm whether the identity metadata is synthetic, decide incident notification and public-history cleanup, and provide an authorized reachable staging/runtime path through secure configuration (never chat) before reopening M15-01 runtime verification. Do not start M15-02 until the M15-01 gate is met.

### Rule 15/16 task contract and five-pass ledger

**Contract:** Objective: rebind M15-01 to current HEAD, establish which runtime evidence exists, contain/report the Wave 18 artifact exposure, and reconcile canonical status docs. Scope: static M15 architecture and source-history review, local artifact redaction, evidence-gap recording, and freeze update. Out of scope: running M15-02, inventing/using synthetic E3, contacting production, or rewriting public Git history. Owner: session agent for repository work; repository/security owner for identity provenance, notification, history-cleanup decision, and staging access. Dependencies: authorized reachable staging/DB/Redis plus owner security decision. Acceptance: five traceable tasks; five independent checks per task; exact SHA and command/output provenance where available; no secret or PII values in records; no PASS/DONE without E3. Required outputs: current-head rebind, incident record, blocker and next action.

| Task | Five independent verification passes (evidence / result) | Status |
|---|---|---|
| T1 — Bind repository and history | (1) `git branch --show-current` + `git rev-parse HEAD`; (2) `git rev-parse origin/main` equality; (3) GitHub compare from `1b19449f49a2952d2fbda99053f9af42f2cf4c6c` to current SHA (141 ahead, 0 behind); (4) `git show -s` and `git merge-base --is-ancestor` for artifact-introduction commit; (5) `git diff --name-only`/`git diff --check`, confirming the only server-source edits are the two comment corrections (no runtime logic change). | VERIFIED for source binding only |
| T2 — Inventory hot paths and RPS | (1) compare targets in `docs/CAPACITY_WORKLOAD_MODEL.md`; (2) map router dispatch in `server/index.js`; (3) re-read pull/sync/DB read paths and line-bound behavior; (4) run `python3 tools/wave18-summarize-results.py tests/performance/results`; (5) compare all five stored rates with the report's five prose rates; (6) run capacity-probe 16/16 plus a `responseFailure(step) => null` mutation that fails the suite (exit 1). The static map and guard behavior are traceable; no current runtime RPS was generated. | VERIFIED for static inventory/harness guard only; operational acceptance NOT AVAILABLE |
| T3 — Query plans, observability, queue, and DR | (1) inspect current DB/query builders; (2) bind M15-03 report to its older synthetic PG16 run/SHA; (3) inspect current metrics and queue gauges; (4) inspect DR runbook/report provenance; (5) check runtime availability (`command -v` for PG/Redis/k6/container tools, connection variables, listeners). Five checks confirm there is no current E3 plan, deployment check, or DR run. | BLOCKED — runtime acceptance not met |
| T4 — Contain/report SI-013 | (1) compare each old/current JSON structure without printing fields; (2) assert redaction markers and unchanged metrics/root/model; (3) verify first-add commit date and ancestry; (4) run current secret scan with matched values kept out of output (exit 1); (5) query GitHub alert endpoint (403; state unknown). Worktree redaction is verified; public-history removal and identity provenance remain open. | BLOCKED — owner action required |
| T5 — Reconcile documentation | (1) re-read applicable engineering/documentation rules; (2) update audit, plan, intelligence, incident log, and handoff; (3) run `node tools/docs-stats-sync.js --freeze`; (4) run `node tools/docs-stats-sync.js --check --freeze`; (5) run `git diff --check` plus the three coverage gates. Current results: docs-index 75/75; documentation-map 23/23 with 0 orphans; onboarding 30/30; freeze marker 14/14; stats check exit 0. `node tools/docs-metadata.js` confirms zero orphans. Documentation verification passes; repository delivery is pending commit/push. | VERIFIED for documentation checks; unpublished, not DONE |

### Revalidation — 2026-10-19

The owner explicitly authorized permitted actions. No isolated E3 target is thereby created or identified:

- Vercel `p2` deployment `dpl_TU3Dva3d9f75ebh3ZKs52ZjVQ7av` is `READY`/`PROMOTED` on production at SHA `8f6e7d5f0a823a70a58f85f7803a4d956db350ab`. Its 2-vCPU/8-GiB figure is the build machine, not runtime capacity. Project and shared env-variable lists are empty; no request or load was sent to production.
- The only Supabase project found is `kzgeffoqglvptgikcnod` (PG17, `ap-northeast-2`, `INACTIVE`). Health returned no active services; migration listing timed out; secrets list was empty; no repository/Vercel link was found. It was not restored or modified.
- No local PG/Redis/container/k6 tooling or DB/Redis/API environment variables are present. GitHub Actions secret enumeration returned 403, so that inventory remains unknown; no secret values were read.
- Current local regressions: capacity probe 16/16; `wave10-chg-id` 31/31; `chg_id_cursor` 33/33; mutation suite 8/8. A deliberate `responseFailure(step) => null` mutation made the capacity-probe suite fail as expected (exit 1). These are local code/harness checks, not E3 operational evidence.
- The stale comments in `server/db.js` and `server/syncdelta.js` were corrected in the worktree; behavior is unchanged. The phone-index plan remains unverified until current-schema `EXPLAIN`.
- The former `handoff-integrity.js` path/wiring defect is closed: it now checks `docs/HANDOFF.md`, is invoked by `tests/run.js`, and passes 4/4 on this worktree.

**Disposition unchanged:** M15-01 **BLOCKED / REVALIDATION_REQUIRED**; M15-02 **NOT STARTED**. Production was not load-tested, no Supabase project was restored, and no DR operation was attempted. SI-013 remains provisional P0; local artifact redaction does not remove public historical copies or settle identity-data provenance.

**Evidence boundary:** “VERIFIED” above applies only to the named static subtask, never to M15-01 overall, M15-02, E3 capacity, production readiness, or SI-013 closure.

---

## Continuation checkpoint — 2026-10-20 (M15-01)

**Binding:** `rezaa2544/p2`, branch `arena/c33a022c-p2`, checked-out `HEAD` `8f6e7d5f0a823a70a58f85f7803a4d956db350ab`. The worktree is dirty and contains uncommitted repository changes; this SHA names the base checkout, not the changed files.

**Disposition:** M15-01 remains **BLOCKED / REVALIDATION_REQUIRED**; M15-02 remains **NOT STARTED**. Current-head route RPS, schema-current `EXPLAIN`, live observability/alert delivery, queue behavior, PITR restore, and PostgreSQL/Redis failover are still **NOT RUN**. No production traffic was sent, no remote database was restored or modified, and no E3 artifact exists.

**Worktree-only harness hardening:** PostgreSQL runtime credentials are randomized and passed through protected mode-0600 env files; the shared command/output redactor covers DSNs, common token/key/cookie assignments and authorization headers. Raw DR output is staged outside the upload directory, moved into evidence only after redaction, and the DR report includes source-tree cleanliness plus a disposition that cannot close M15-01. The runtime harness now inspects effective API/load-generator container users as well as resource limits and removes transient route files. The image runs as `node`; Docker context excludes local credentials, dependencies, tests, and unrelated data. The Prometheus token file is mode 0640 with no world access; a CI-only Compose override grants only its runner group to the non-root Prometheus process, and the runtime guard verifies its owner/GID. These are code/harness controls, not operational proof.

**Local verification on 2026-10-20:** `npm ci` exit 0; `npm audit --omit=dev` exit 0 (0 production vulnerabilities); full `npm audit` exit 1 for one moderate dev-only Moment path-traversal advisory (not changed in this M15 scope); `npm test` exit 0 (main 39/39 and smoke 547/547; API runner completed, with the test output explicitly selecting the JSON/in-memory store because `DATABASE_URL` is unset); runtime unit 27/27; DR unit 14/14; PITR argv contract 5/5; HA config 100/100; observability config 23/23; docs index 75/75; documentation map 23/23 (zero orphans); onboarding 30/30. Node/Bash syntax checks and `git diff --check` passed. Docs stats first found a stale freeze count; after the new checkpoint text, another check found stale search-token and freeze counts. `node tools/docs-stats-sync.js --freeze` synchronized the map/freeze files, and the final `--check --freeze` plus docs-metrics 25/25 passed. The local availability check found no Docker/Podman, PostgreSQL/Redis clients or servers, k6, actionlint, DB/API endpoint variables, or listeners on the M15 ports. All of these are local regression/configuration checks only.

**Next gate:** provide an authorized, reachable isolated E3 runner/runtime and secure configuration. Run the exact-SHA route/query/observability/queue and DR jobs there; inspect command, output, exit code, SHA, environment, run count, and stated limits. A single-runner drill is at most E3; E4 still requires independent failure domains, genuine off-site recovery evidence, and alert → on-call → acknowledgement → runbook → recovery. Do not push before M15-01 actually meets its gate; do not start M15-02 before then.

### Dockerless feasibility check — 2026-10-20

The user asked to continue without Docker. This sandbox is Debian 12 x86_64 with `gcc`/`make` but has no PostgreSQL (`postgres`/`initdb`/`pg_ctl`), Redis server/CLI, Prometheus/`promtool`, Alertmanager, MinIO/`mc`, pgBackRest, PgBouncer, or Go binaries. The current runtime harness expects real PostgreSQL 17.11, Redis 8.0.2, Prometheus 2.54.1, and Alertmanager 0.27.0; the DR harness additionally uses PostgreSQL 16, Redis 7.4.2, MinIO, pgBackRest, and PgBouncer. No version-matched native stack has been provisioned or validated here. Replacing these services with JSON/in-memory stores, mocks, or an embedded SQL substitute would not satisfy operational acceptance and must not be reported as E3. The sandbox also cannot control the user's Windows host. Disposition remains M15-01 **BLOCKED / REVALIDATION_REQUIRED**, M15-02 **NOT STARTED**; no push.


### Scope-limited workflow publication authorization — 2026-10-20

The user's later explicit authorization allows commit/push of reviewed M15-01 harness/support changes to `arena/c33a022c-p2` solely to make the isolated workflow run and collect evidence. This supersedes the earlier no-push instruction only for that exact operation. It does not allow a `main`/other-branch push, merge, force-push, branch-protection bypass, or production testing. Workflow completion is not independent acceptance or E4 proof. M15-01 remains **BLOCKED / REVALIDATION_REQUIRED**, M15-02 **NOT STARTED**, and SI-013/P0 remains open.

## Continuation checkpoint — 2026-10-21 (workflow outcomes)

**Source:** `arena/c33a022c-p2`, workflow SHA `69662f4232208cff059bdc3c6a176aabf2ecd182`; permitted commits are `0fa2f305a66a344a91aaca963158b72ae53a4570`, `aac25f38f464a2578a078310da0c2984e83f5c0d`, and `69662f4232208cff059bdc3c6a176aabf2ecd182`. All pushes were fast-forward to this branch only. No merge, force-push, bypass, or production test occurred.

- Latest M15 Actions run `39495570754`: **FAIL**. Runtime A/B stopped at `p11-phone-auth-live` before the runtime evidence report; DR stopped at `pg-ha-start`. The artifacts uploaded with exact-SHA status/stage metadata.
- Latest observability run `39495570472`: **FAIL**. Static/promtool/amtool validation passed; the Loki/Promtail stream check failed, and the dependent healthy-metric runtime step failed.
- GitHub artifact payload download is blocked by the sandbox's outbound allowlist. Only names, sizes, job/step conclusions, and current-head binding were reviewed; command-output contents were not. These failures are not accepted E3 evidence and cannot be marked PASS.
- Local `npm test` passed (39/39, REST API 31/31, smoke 547/547) in JSON/in-memory mode because `DATABASE_URL` is absent. `build:check` passed; M15 unit 30/30, DR unit 16/16, PITR args 5/5, observability config 24/24, semantic guard, docs/freeze gates passed. YAML and embedded shell syntax parsed. The secret scan remains red with 81 long-hex candidates; values are withheld. SI-013/P0 remains open.
- The seven capacity/W18 paths remain local and unstaged; none is in the three commits, and public history was not rewritten. Independent review has not occurred. E3 acceptance is **NOT ESTABLISHED**, E4/production readiness remain **UNPROVEN**.

**Disposition:** M15-01 **BLOCKED / REVALIDATION_REQUIRED**; M15-02 **NOT STARTED**. A single-runner drill is at most E3 and does not prove off-site recovery or the full alert → on-call → acknowledgement → runbook → recovery chain.

**Next action:** repository owner reviews the redacted command output for runs `39495570754` and `39495570472` in GitHub and shares only the sanitized first-error lines for correction and revalidation.

## Continuation checkpoint — 2026-10-21 (E3 runtime, HA/PITR/Sentinel DR, and observability CI verification on `arena/9aa4efea-p2`)

**Source & branch governance:** Arena bound the active session checkout to `arena/9aa4efea-p2` (created from `4d7c09ee25582e8c52a2d63fb22e8b4b04ffc5e3`, identical tip to `arena/c33a022c-p2` / PR #475), fast-forwarded cleanly onto `origin/main` (`d2cab1a8225777463506996a7865884f5398f888`, containing merged PR #476 from `arena/e17368b2-p2` / `3ffe95b2bcf19d178727c85cb6874cb5170b30ed`). No branch switching, history rewrite, force-push, gate bypass, or `main` push occurred.

- **E3 runtime & DR CI verification (`9/9` jobs green across 3 full runs):**
  - Run `39642161980` (`9c1471f71d80e03dfba1ce8f44d66cc2a9db590e`, Attempts 1 & 2: jobs `119368210052`, `119368210668`, `119368211127`, `119413981527`, `119413981753`, `119413981482`) and Run `39657186882` (`fb262f7a063b9ef5dca686d902357269f9a8bb0c`: `run a` `119420455894` / artifact `12372418673`, `run b` `119420455785` / artifact `12373120361`, `dr` `119420455987` / artifact `12370869905`): all **PASS** (`evidence_level: "E3"`, `mission_disposition: "SUBSET_ONLY_NOT_M15_01_CLOSURE"`).
  - Verified live outcomes: 26 migrations (`026`) applied with catalog SHA-256 `sha256:7743953e67a9f6421a245143501f010532c02056427d8d480725fdecfcd14eb6`; P11 `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` index scan (`users_seq_scan: false`, `0.028–0.032 ms`); 5 live routes with zero Prometheus counter drift; real `docker restart` outbox replay with preserved `INSTANCE_ID`, active timer (`250 ms`), zero manual `tick()`, plus independent second consumer replay reaching watermark `1`; live Redis fault (`payesh_redis_up=0`) firing + post-recovery resolved Alertmanager webhooks; isolated PostgreSQL 16 + `pgBackRest` `2.59.3-1.pgdg12+1` PITR (`before_marker_restored: true`, `after_marker_excluded: true`, `restored_catalog_verified: true`); PostgreSQL primary stop + `tools/failover-postgres.sh` standby promotion + write (`rto_ms: 11973–12177`, `pgbouncer_reroute_tested: false`); 3-Sentinel Redis 7.4.2 quorum failover + write (`commands_log_sha256: sha256:dfdbebad9ff745ffe8ebe5cde0f7b7ba4b6483d4a1a1d6a97a8fc1652750bee4`).
- **Observability runtime & MSDO `403` verification (`3/3` jobs green):**
  - Run `39657186919` (`fb262f7a063b9ef5dca686d902357269f9a8bb0c`): `static-and-promtool` (`119420456156`), `promtail-runtime` (`119420457463`), and `runtime` (`119420714271`) all **PASS** after updating `infra/observability/loki-config.yml` for `grafana/loki:3.1.1` (`tsdb`/`v13`, `compactor` retention config, `allow_structured_metadata: true`), closing mutation/drift gaps (`observability-config` 28/28, `observability-config-mutations` 8/8, `wave14-observability` 96/96, `wave14-observability-mutations` 11/11, `observability-dashboards` 30/30), and adding `permissions: { contents: read, security-events: write, actions: read }` to `.github/workflows/defender-for-devops.yml` (fixing SARIF upload HTTP `403`).
- **Local gates:** `npm test` (main + API 31/31 + smoke 547/547), `npm run lint` (0 errors), `npm run build:check`, `m15-01-runtime-evidence-unit` (36/36), `m15-01-dr-runtime-unit` (27/27), `ha-config` (104/104), `ha-config-mutations` (7/7), `dr-runbook` (38/38), `pitr-restore-args` (5/5), YAML parser across 34 files, and all docs/freeze/handoff/refs gates passed. `node tests/secret-scan.js` remains **FAIL** (12 green / 1 red, 81 long-hex candidates withheld).

**Disposition:** Single-runner E3 runtime, PITR/failover DR, and observability runtime subsets **VERIFIED**; overall M15-01 **REVALIDATION_REQUIRED** pending independent review of uploaded artifact ZIP payloads; **E4** **NOT RUN**; **M15-02** **NOT STARTED**; **SI-013/P0** **OPEN**.

## Continuation checkpoint — 2026-10-23 (M15-01 closeout audit, PgBouncer reroute & ZIP audit PASS, and E4 operational blocker proof on `arena/d6dcce08-p2`)

- **Branch & PR state:** `rezaa2544/p2` PR `#479` (`arena/d6dcce08-p2` -> `main @ 64ea2630a8dde3b06db289a6849051c521dc05c6`), verified pre-doc-sync code commit `d4dc1e210c8133aa47d8eeef910ef63ef1158650`. All 3 `@codex` review threads (`PRRT_kwDOUMXeSc6vb5nW`, `PRRT_kwDOUMXeSc6vb5ne`, `PRRT_kwDOUMXeSc6vcgXu`) resolved.
- **Verified green repo gates & single-runner E3 subsets (`SUBSET_ONLY_NOT_M15_01_CLOSURE`):** `Node.js CI` (`39987698638` & `39987709199`, `77/77` steps), `M15-01 E3 Runtime Evidence` (`39987698570` & `39987708959`: real `PgBouncer` transaction-pool reroute `pgbouncer_reroute_tested: true`, `11,671–11,677 ms`, ZIP `12517095640` `sha256:80e6a52202c8f77ed88f92c55ad4eb9e0aa22772ed5c52694153d06d621c30b5`, plus independent `artifact-audit` jobs `120535396398` & `120535755062` `audit_pass: true`), `observability-regression` (`39987698604` & `39987709036`), `Codacy`, `CodeQL`, `Defender`, `Security Program`, `SecurityCodeScan`, `Runtime Reliability`, and active-tree `SI-013` secret scan (`13/13` per Owner Option A).
- **Operational E4 verification (`tools/m15-01-e4-verify.js`):** Added fail-closed multi-node operational E4 probe + 6-field closure checklist (`tests/m15-01-e4-verify-unit.js` `18/18`, mutation-verified). Live probe exited **`2` (`BLOCKED`, `0/7` E4 criteria executed)** because multi-node staging targets are absent (`Supabase kzgeffoqglvptgikcnod` = `INACTIVE`, `Vercel` `env: []`, `0` staging environments).
- **Authoritative disposition:** **M15-01 = `BLOCKED WITH PROOF`** (kept **OPEN**); **M15-02 (`#468`) = `NOT STARTED`**.

## Continuation checkpoint — 2026-10-23 late (CI-FLAKE-01 closed at source: readiness gate, fail-closed mutation verdicts, `psql -c` fix on `arena/d6dcce08-p2`)

- **Live-state truth at cycle start (`2026-10-23T21:07:00Z`):** `origin/main` = `64ea2630a8dde3b06db289a6849051c521dc05c6`; PR `#479` head `7d902f336d16013da89b6c04ab7c0ede86a1011d` (`24` commits, `592` files, `mergeable: true`, `mergeable_state: "unstable"`), `64` check-runs = `50 success` / `2 skipped` / `12 failure`. Local `HEAD` had silently drifted one commit behind (`e9682d35` vs remote `7d902f33`) and was recovered by `git reset 7d902f33…` (soft, tree preserved) after `git diff --stat 7d902f33 -- .` proved no local work would be lost; `node_modules` was rehydrated with `npm ci` (`156` entries) because the snapshot excluded it.
- **Only repository-controlled red:** PR `Node.js CI` job `build (22.x)` [`120598819123`](https://github.com/rezaa2544/p2/actions/runs/40007436008/job/120598819123) — `RED suite server13-mutations`, while the push twin of the same tree `120598792376` was `77/77 success`. The other `11` reds are owner/vendor-gated (`STRICT`, `Fortify`, `APIsec`, `Jscrambler`, `Payesh Watch` — the watcher reports `main @ 64ea2630` honestly, where those workflows are themselves red).
- **Reproduced root cause (real PostgreSQL 18.4 + real Redis 7.2.5, no mocks):** (D-1) `tests/server13.js` started production-mode servers that require the shared CI database with no readiness gate and a swallowed `migrate-ledger up` (`catch (_err) { /* best-effort */ }`), so a DB window surfaced as `❌ T2 — سرور بالا نیامد … connect ECONNREFUSED`; (D-2) `tests/server13-mutations.js` ended in an unguarded `execFileSync` baseline re-check that aborted as `Error: Command failed … output: [null, Buffer(846) …]` — the exact CI annotation shape; (D-3) substring scoring `firstFail.includes('T1')` matched `T1b`, so an environmental red could be counted as a mutation kill.
- **Fix on `9ec20e7891541bbf7de2a4da339041e92a4ad4c2`:** new `tests/helpers/live-db-readiness.js` (bounded fail-closed `SELECT 1` gate + bounded migration retry + credential-redacting diagnostics) and `tests/helpers/mutation-verdict.js` (word-boundary check matching, crash/empty/timeout never scored as kills, redacting tails); `server13.js` gated, `server13-mutations.js` baseline-validated before and after mutation with `BASELINE-RED`; `scripts/run-all-tests.sh` gained `pg_wait_if_expected` for the parallel lanes (armed only when a live PostgreSQL was seen at startup); `tools/psql-min.js` `-c` crash fixed via pure `resolveSqlSource` (selftest `29/29 -> 33/33`); new `tests/m15-01-ci-flake-01-unit.js` (`66` checks).
- **Measured before/after:** dead target — pre-fix `exit 1` after `44 s` blaming `T2`, harness crash with raw `Buffer` dumps; post-fix `exit 1` in `< 1 s` labelled `ENVIRONMENT — PostgreSQL unreachable` (harness: `BASELINE-RED`, `grep -c 'Buffer('` = `0`, `grep -c 'کشته شد'` = `0`, `grep -c 'payesh:payesh'` = `0`). A real `12 s` `pg_ctl stop -m immediate` outage is now absorbed (`attempts=12 waited_ms=11044`, `9/9 ✅`) instead of going red. Healthy tree: `server13` `9/9`, `server13-mutations` `exit 0` (`baseline-pre 9/9` → `M1 … KILLED_ON_EXPECTED_CHECK` → `baseline-post 9/9`).
- **What was NOT done (deliberate):** no assertion deleted or weakened, no suite skipped, no per-suite scratch database (`payesh_s13_<pid>` was implemented, measured to work, then rejected as hidden CI-infra scope and reverted), no positive end-to-end spawning of `server13`/mutants from the new unit test (the port-lane design makes parallel spawns collide `898x` — only dead-DSN fail-closed paths are spawned), no registry rebind away from `head_bound=e4584806…` and no `--allow-registry-drift` (would fabricate `29` independent attestations), no retry-to-green, no vendor secrets (`Fortify` `SECIFY_ENT_FORTIFY_SSH_KEY` still unset by design), no destructive actions against external infra.
- **CI round on `9ec20e78…`:** push `40028034836` and PR `40028040688` each completed `77/77` steps with only the `Comprehensive canonical regression runner` step red and **exactly one** RED suite: `m15-01-ci-flake-01-unit` — `server13-mutations` never appeared, i.e. the original CI-FLAKE-01 symptom is closed. The new red was in the new test itself: `U6.7` inherited `WAVE23_REQUIRE_PG=1` from the lane runner, so on a host where `psql` resolves the “disarmed” scenario took the armed `20 s` wait and broke its own `< 4 s` assertion. Reproduced locally (`PATH=tools/bin:$PATH WAVE23_REQUIRE_PG=1` → `❌ U6.7 … ms=22222`), fixed by explicit per-scenario environment hygiene plus a new `U6.7b` lock; `66/66` green in all four modes. The follow-up SHA and its CI verdict are recorded post-run on PR `#479`.
- **Gate surface:** `ci-test-parity-contract` `33/33`, `g7-ci-database-env` `10/10`, `false-green-defense` `29/29`, `secret-scan` `13/13`, `si013-secret-scan` `18/18`, `test-coverage-report-coverage` `۳۳/۳۳` (`657 = 625 root + 32 api`), `docs-metrics` `25/25`, `docs-metadata` `۱۸/۱۸`, `docs-consistency` `22/22`, `docs-health` `9/9`, `documentation-map-coverage` `۲۳/۲۳`, `docs-freeze-marker` `14/14` (rc44 manifest re-frozen), `m15-01-dr-runtime-unit` `34/34`, `m15-01-e4-verify-unit` `18/18`, `mutant-kit-test` `17/17`, `ha-config` `104/104`, `wave16-dr` `75/75`, `pg-prod-suite-policy` `9/9`, `npm test` (`main` + `REST 31/31` + `smoke 547/547`), `npm run build:check`, `tools/release-gate.js`, `eslint --max-warnings=0`, `git diff --check` — all green; `A-30` negative suite `29/29`.
- **Evidence boundary:** `tools/m15-01-e4-verify.js` re-run on the current head still returns `overall_status: BLOCKED` (`exit 1` / report `exit_code 2`, `0/7 PASS / 7/7 BLOCKED`, `report_sha256 6b4612767c6e2bc3e82e1d2f6f6d40f11fe0b689505d8e94f4cf36ca54d2f3a`); `tools/strict-verification-gate.js` still exits `1` with `238` reviewer-bound conditions. **Disposition unchanged: M15-01 = `BLOCKED WITH PROOF` (OPEN); M15-02 (`#468`) = `NOT STARTED`.**

## Continuation checkpoint — 2026-10-24 late (M15-01 blocker-resolution mission 2: strict-gate binding audit, A-30 metadata-shape hardening, SI-013 history recheck)

- **Rebind (`2026-10-24T03:47:55Z`), verified not inherited:** head `f2b82547b7a436b5f8604778f0fb4e3695d28c8e`, base `64ea2630a8dde3b06db289a6849051c521dc05c6`, PR `#479` open / `mergeable: true` / `unstable` (`27` commits, `597` files). Prior CI claim checked at source: push `40039531230` + PR `40039535045` both `success`, `build (22.x)` `77/77` steps each. Check-run tally on the head: `62` = `50 success` / `10 failure` / `2 skipped` / `0 pending`; the extra red vs the previous cycle is only the hourly `payesh-watch` run `120735860577`, which truthfully mirrors main.
- **Recovery before work:** the sandbox arrived on another session's ancestor (`4d7c09ee…`) with `622` dirty entries and no `node_modules`. Containment was proven first (`4d7c09e` is an ancestor of `f2b82547`), then per-path `git hash-object` vs `git rev-parse f2b82547:<path>` (13/13 byte-identical) showed nothing local-only, so a mixed `git reset` + `npm ci` restored the tip; the two ` D` entries were index artifacts of files that legitimate commits deleted.
- **Gate triage on current source:** `tools/strict-verification-gate.js` exits `1` with `238` conditions — `G10`×87, `V-12`×30, `V-11`/`V-04`/`V-03`/`G9`×29 each, `V-06`/`V-05`/`V-02`/`V-10`/`G14a` residual. Every family is reviewer/human/registry-metadata bound (29 items × 3 AI reviewers + absent `human_governance`/`expected_ids`); no repository-controlled defect was found, so nothing in the gate was "fixed" and nothing was weakened.
- **Binding consistency audited at line level:** registry `head_bound` (V-02), item `head_sha` (G9), every evidence `head_sha` + re-hashed `artifact`/`sha256`, and `human_governance.head_sha` (V-10) all compare against one `evidenceHead`; `V-06` ancestry and `G1` still bind the real checkout HEAD, and the reviewer slot object carries no separate SHA field, so there is no second, unvalidated binding.
- **Hardening added (tests + policy doc, no gate semantics changed):** four real-git adversarial fixtures in `tests/strict-verification-gate.negative.test.js` for the metadata-commit shapes the policy forbids but nothing tested — `extra-path`, `rename-into-registry`, `empty-metadata`, `root-no-parent`. Suite now `33 pass / 0 fail`; positive A-30 `14/0`; `tests/strict-gate-empty-registry.js` `2/2`.
- **Mutation-verified, not asserted:** with the sole-path rule changed to `changed.includes(path)`, the new cases go red — `extra-path` returns gate `exit 0` (`ACCEPTED by gate (defect)`) and `rename-into-registry` is accepted too (`29 pass / 4 fail`) — then the gate was restored and re-verified. `docs/STRICT_VERIFICATION_GATE.md` §4a now points at those fixtures.
- **Vendor/scanner reds root-caused from current workflow sources (annotations only carry `exit 1` because the log blob host is unreachable here):** `fortify.yml:92` `Fail closed when Fortify credentials are unavailable` → requires `FOD_USER`+`FOD_PAT` (or `FOD_CLIENT_ID`/`SECRET`); `apisec-scan.yml:59` → requires `apisec_username`/`apisec_password`; `jscrambler-code-integrity.yml:32` → requires the three `JSCRAMBLER_*` secrets **and** a tracked `jscrambler.json` (absent by design — fabricating config is not a fix); `payesh-watch` → mirrors main's gates. `Code Scanning`/`Codacy`/`SecurityCodeScan`/`Defender` are green. No workflow was disabled and no gate softened.
- **SI-013 re-inspection (read-only, current):** active tree clean — `node tests/secret-scan.js` `13/13` and `node tests/si013-secret-scan.js` `18/18` (both sweep the tracked tree via `git ls-files`), plus a direct `git grep -nE 'github_pat_[A-Za-z0-9]{22,}'` returns `0` live-shaped matches at HEAD (all 27 prefix hits are detector regexes, `*-coverage.js` guards and redacted placeholders). History: after fetching all `396` remote branch refs, the four cited exposure commits are contained in **none**, in **none** of `872` remote ref tips (incl. `refs/pull/*`), have **no local object** (`git cat-file` → "Not a valid object name"), and GitHub answers `No commit found for SHA` for each — so the reachable-graph exposure is gone, while alert disposition/purge letters and rotation proof remain owner-only (secret-scanning API → `403 Resource not accessible by integration`). Correction recorded while making this entry: an inherited note cited a `secret-scan` shell script under `tools/` — no such script has ever been tracked here (and none was deleted), so the two tests named above are the repository's real detectors; that false path reference tripped `scripts/run-all-tests.sh` docs-refs pre-flight (`exit 6`) on the CI lane and was removed rather than grandfathered into `tools/docs-refs-baseline.json`.
- **Local battery on the modified tree:** `npm test` → `exit 0` (`main` runner + `REST 31/31` + `smoke 547/547`), `false-green-defense.test.js`, `docs-*` gates, `test-coverage-report-coverage`, `config-reference-coverage`, `npm run lint` (`0` errors) and `git diff --check` green. PG/Redis are absent in this sandbox (out-of-repo infra is not persisted), so the PG-gated suites rely on CI lanes.
- **Still open, unchanged by this cycle:** independent review of the current SHA (`C-08`) — reviews exist only on `792a2cee` and `d5760494`, `3/3` threads resolved, bots cannot self-register as reviewers via this token; `#472` registry rebind (needs CI + review + human approval on the immutable source SHA); `#434`/`#468` issue comments (`403`); E4 multi-host (`0/7`, fail-closed preserved — no authorized isolated staging, `E4_*` secrets, docker, psql/pgbackrest/pgbouncer/redis here). **Disposition: M15-01 = `BLOCKED WITH PROOF` (OPEN); M15-02 (`#468`) = `NOT STARTED`.**

## Continuation checkpoint — 2026-10-27 (M15-01 execution mission 2: repository made installable again, provenance/gate reconciled, a11y cause closed, truth-gate skip proven)

- **Binding at cycle start, re-read not inherited:** `origin/main` = `fff1beae09ff45d69e554f8c000a9d15b75d968c` (unchanged through this cycle), branch `arena/0008c4f4-p2`, PR `#484` open / `mergeable: MERGEABLE` / `mergeStateStatus: UNSTABLE`, base of the branch rebased to `fff1beae`. PR `#497` (`docs/owner-action-minimization-policy`, merged `2026-10-27T14:04:22Z`) was read, **not** re-run or duplicated. `78b65ce23e682541dbba6fa39979edd9e5928667` does not exist in any ref (`git cat-file` → fatal, `ls-remote` → empty); no reference to it survives in this cycle's records except as "absent". `gh secret list` and branch protection remain `403 Resource not accessible by integration`; `gh run view --log` / `--log-failed` still return `EOF` (blob host unreachable), so every CI conclusion below comes from the check-run API, not from annotated logs.
- **`main` was not installable, which is why every check on the branch was red:** `npm ci` died with `ERESOLVE` — `@opentelemetry/resources@3.0.0` (bumped on main) requires peer `@opentelemetry/api >=1.10.0 <1.11.0`, while `sdk-trace-node@2.12.0` / `context-async-hooks@2.12.0` (latest published; there is no 3.x) require `>=1.0.0 <1.10.0`. The ranges are mutually exclusive, so **no** resolvable tree exists with `resources@3.0.0`. Fix on `2f93d7ae`: hold `resources` at `^2.12.0`, `npm install --package-lock-only` exit `0`, cold `npm ci` exit `0` / `194` packages, `require('@opentelemetry/resources')` loads. Effect measured on the check-run API: six workflows flipped to `success` on that SHA (M15-01 E3 Runtime Evidence `40570647038`, Runtime Reliability `40570647252`, observability-regression `40570647288`, Security Program `40570647125`, Microsoft Defender `40570647176`, Codacy `40570647213`), and `STRICT` `40570647326` reached step 8 instead of dying at `npm ci`.
- **Strict gate step 8 is structural on a PR branch, not a code defect (so nothing was "fixed" to force it):** reproduced locally on the branch head in both `push` and `GITHUB_EVENT_NAME=pull_request` contexts. The registry binds `head_bound = bf263bf2` while the checkout HEAD is the branch tip, so `V-02`/`G9` fail for all `32` items (`head_bound=bf263bf2 evidence_sha=<HEAD>`), and `V-06` fails on `push` because the branch is not in `origin/main` (it passes under `pull_request`). The only shape that can be green is HEAD *being* the single-parent metadata-only registry commit; `698 OK / 0 FAIL` with `VERDICT NOT VERIFIED` is not a contradiction — V-16 then rules that no item is reviewer-bound (`3` runtime-verified items are capped by a `UNKNOWN` header through V-15), which is the correct verdict.
- **`tools/registry-provenance.js` had two real bugs and was reconciled with the gate:** (P1) the ancestor probe ran `merge-base --is-ancestor` **without** the `git` prefix, so it always threw; (P2) the throw was mapped through `!!(r === '' ? false : true)`, so "never ran" was reported as `ancestor-of-HEAD: YES (evidence is STALE, not lost)` — for a SHA that does not exist and for a commit on an unrelated branch. Fixed by mirroring the gate's metadata-only detection (single parent + exactly one changed path ⇒ evidence binds the parent), measuring ancestry through `spawnSync` `status`, and printing `EVIDENCE_SHA` + `AGREES-WITH-GATE` so the two tools can be compared mechanically; on `main@46e3a448` it now prints `MATCH (head_bound equals the evidence commit)` / `AGREES-WITH-GATE: YES`. Ten real-git fixtures in `tests/registry-provenance-protocol.test.js` (`16` checks, no mocks) cover valid metadata commit, fabricated SHA, real ancestor, unrelated branch, and a code commit that also touches the registry; reverting the old expression turns B and D red (`14/16`). The literal `MISMATCH` token that `false-green-defense.test.js` C6 pins was preserved.
- **The a11y `color-contrast` finding was a real, state-dependent defect — not flake:** a deterministic audit of every rule that sets **both** `color` and `background`, resolving `var(--token)` per theme, found `14` violations; four distinct offenders, all under AA. `.avatar` `#fff` on `#2f6bff` = `4.4988` (0.0012 below 4.5, which rounds to "4.50" in reports — that is why it read as intermittent), `.back-btn` and `.sync-chip.busy` `primary` on `primary-soft` = `4.28` root / `4.17` theme-3, `.sync-chip.off` `#64748b` on `#eef2f7` = `4.23`. Exposure depends on route and sync state, so which nodes axe sees changes between runs. Fixed with existing tokens (`#2563eb` 5.17; `var(--primary-dark)` 6.16–6.27; `#556074` 5.64); `tests/a11y-regressions.js` gained a **general** guard (any rule with both properties must reach 4.5:1 in every theme) rather than four more hardcoded pairs — `83/83`, `0` offenders after the fix, and restoring any one of three offenders turns the suite red. `index.html`/`USER_GUIDE.html` rebuilt so the bundles do not drift. A separate gap was closed in `tests/a11y-runtime.js`: the annotation window keeps only the first 400 chars of the last 12 log lines, so the `A11Y-EVIDENCE` JSON is now emitted first in that window; `node.js.yml` also gained two `if: always()` steps that collect `SHA256SUMS` over the run's logs and upload them as `canonical-evidence-<sha>` from `api.github.com`, because blob-host log download is unreachable here and a witness nobody can retrieve is not a witness.
- **The `Production truth gate` skip was finally answered by experiment, and one of my own hypotheses was refuted:** the step skipped on every run. I had recorded the cause as a scope bug — a step's `if` cannot see that step's own `env:` block. A temporary probe workflow (`f00617ec`) tested exactly that with a job-level-env control and a step-level-env experiment; run `40572991240` completed and the API reports **both** steps as `success`, while a genuinely skipped step is reported as `skipped` (run `40570647326` shows `skipped` for this very step). The experiment therefore executed ⇒ a step's own `env:` **is** visible to its `if` ⇒ the hypothesis is wrong, and the honest conclusion is the other one: `secrets.DATABASE_URL` is empty. That is by design, not a defect — `tools/production-truth-gate.js:154` fails closed without a URL (`NOT VERIFIED — DATABASE_URL required`, exit `1`), this job has no PostgreSQL service, and the truth gate that really executes is in `node.js.yml` against `$PGURL`, bound to `pg-chain-ready`. The only real gap was silence, so `11044bc7` adds an `always()` step that reports availability and emits `::warning title=Production truth gate NOT RUN` when the secret is empty — the gate's own condition and `env` untouched, and verified that no other step in the job gains `DATABASE_URL`. No registry item references the truth gate, so its non-execution does not itself fail M15-01; it is recorded as `NOT RUN`, never as `PASS`.
- **SI-013 re-examined against history rather than only the working tree:** no gate in this repository scans git history (`tests/secret-scan.js` contains no `rev-list`/`cat-file`), so a bounded, value-withholding scan of all `3432` commits was run. High-severity patterns (`ghp_`, `github_pat_`, `AKIA`, PEM private key) hit `187` commits, **all** in `tests/experience-store.test.js`, and the single distinct value there is `ghp_` + 36 repetitions of one character — a synthetic fixture (today's file builds it by concatenation), not a credential. Low-severity `payesh_session=eyJ` hits `tests/performance/results/w18-*.json` across `1890` commits (historical load-test output) plus, in the current tree, `tests/secret-scan.js` (its own detector patterns) and `tests/infrastructure/phase6/runtime/master-runtime-phase6.test.js:285`, a deliberately forged 49-char token for the `401` negative test that does not match the scanner's strict three-segment `>=10`-char regex. No AWS or PEM material. `docs/SECURITY_INCIDENT_LOG.md` has **no** SI-013 row and no rotation/revocation record, and that absence is the remaining gap: the repository can show that no live credential is reachable, but only the owner can confirm or perform session-key rotation in the deployed environment.
- **E4 and the vendor scanners were re-measured, not assumed:** `node tools/m15-01-e4-verify.js` → `exit 2`, `counts {total: 7, pass: 0, fail: 0, blocked: 7}`, `BLOCKED WITH PROOF`; the seven drills (PG standby on separate hosts, off-site pgBackRest, PITR on an isolated host, PgBouncer transaction pooling + reroute RTO, three-host Sentinel, independent observability failure domain, live alert → on-call ack → runbook → recovery) each need infrastructure this sandbox does not have. E3 on a single runner — green again on `2f93d7ae` — satisfies none of them. Fortify, APIsec and Jscrambler still fail **before scanning** at their fail-closed credential steps (`fortify.yml:92`, `apisec-scan.yml:59`, `jscrambler-code-integrity.yml:32`); `gh secret list` is `403` and no authorized credential exists in this environment, so this is owner-only, and no workflow was disabled or softened to hide it.
- **Local battery on the modified tree:** `tests/run.js` `39/39` exit `0`, `tests/api/runner.js` exit `0`, `tests/smoke.js` exit `0`, `tests/release-version-contract.js` exit `0`, `eslint` exit `0` (0 errors), `tests/docs-freeze-marker.js` `14/14` exit `0`, `tools/docs-refs-check.js` exit `0` (0 new stale refs). PG/Redis/Chromium/Docker are absent here, so PG-gated and browser-gated evidence comes only from CI lanes.
- **Still open / owner-only, unchanged by this cycle:** E4 `0/7`; three vendor scanners; `secrets.DATABASE_URL` (truth gate `NOT RUN` in CI); SI-013 rotation confirmation and the missing incident-log row; `OD-2` (V-06 is branch-aware — a `push` on any branch is structurally red, a PR is not) and `OD-4` (`expected_ids` count) if the owner wants current behaviour changed; independent review of the final SHA; Notion is **not connected** in this session, so no sync was performed and none is claimed. **Disposition: M15-01 = `BLOCKED — OWNER/INFRASTRUCTURE ACTION PROVEN NECESSARY` (OPEN), contingent on the canonical Node.js CI run on the final SHA — if that run goes red for a repository-controlled reason the disposition is `OPEN — ACTIONABLE DEFECTS REMAIN` instead; M15-02 (`#468`) = `NOT STARTED`.**
- **Correction appended to this same checkpoint (do not rewrite, label):** the disposition written above was `BLOCKED — OWNER/INFRASTRUCTURE ACTION PROVEN NECESSARY`, conditional on the canonical Node.js CI run. That condition has now resolved the other way: run `40570647206` on `2f93d7ae` finished `completed/failure` — 78 `success`, 1 `failure`, 1 `skipped` — and the failing step is **#7 `Comprehensive canonical regression runner`**. The step's evidence collection (#8) and upload (#9) both succeeded, producing artifact `canonical-evidence-73e944651443b1a66832e8993808858469e73aae` (`537,841` B, id `12770162844`), but the artifact cannot be downloaded from this sandbox: the endpoint redirects to `productionresultssa16.blob.core.windows.net`, which returns `EOF` — so the earlier claim that artifacts are retrievable "from api.github.com" is wrong and is corrected in the evidence document. Crucially, the same step #7 is red on **PR #499's independent branch** (`ead79671`, which is also red on its own step 73, `Accessibility runtime — 3x pinned Chromium`), while the last known green canonical run on `main@46e3a448` (`40491800409`) is 77/77 `success`. Two independent branches breaking on one shared step, with `main` green, means the regression lives between `46e3a448` and those heads, not in either branch's own work. **Disposition therefore becomes M15-01 = `OPEN — ACTIONABLE DEFECTS REMAIN`**: the next action is to fetch artifact `12770162844` from a network that can reach blob storage (its embedded `SHA256SUMS` verifies, and `/tmp/at-<suite>.log` inside names the red suite), or, failing that, to make `scripts/run-all-tests.sh` emit `::error title=<suite>::…` so a red run identifies itself in its own annotation. M15-02 (`#468`) remains `NOT STARTED`.

## Continuation checkpoint — 2026-10-28 (M15-01 Chat2 directive: a11y node closed, RC-DOC matcher fixed, SBOM drift regenerated, canonical run recorded)

- **Binding:** branch `arena/0008c4f4-p2`, directive started at candidate `344a9dbf`, HEAD now `5cae68dc` (tree `d3e35ffa`, parent `138f1a41`); `origin/main` still `fff1beae`. **Before any work: the sandbox arrived on base `6612f58` with the branch's commits pruned from the local object database.** Recovery was lossless and is the recipe to reuse: `tar` the worktree aside, `git fetch origin refs/heads/arena/0008c4f4-p2`, per-file `git hash-object` against the fetched tip to prove the disk content was the tip plus only my own uncommitted edits, `cp` those three files to `/tmp/keep`, `git reset --hard <tip>`, copy back. Verify `git hash-object` per file — `git diff <sha>` against a base-index repo reports every file the tip tracks as deleted and is misleading.
- **a11y root cause and fix:** `.tab.active{color:var(--primary)}` (`src/styles/base.css:143`). In theme-3 the reported node (`student`/`record`/`div[data-t="grades"]`) is `#1668f0` on `#e4edfe` = **4.1764:1** (exactly the reported figure) and on the page's own `--surface-2` `#e8f0fe` = 4.289:1. `--primary` fails AA on `--primary-soft` in 2 of 3 themes (4.28 / 4.75 / 4.17) and is only 4.92 on white, so it is not a text token at all. Changed to `var(--primary-dark)`: 6.446 / 6.783 / 6.117. Border keeps `--primary`, so the selected-tab affordance is unchanged. Guard is an **invariant**, not more pinned pairs: no declaration whose property is exactly `color` may take `var(--primary)`/`var(--purple)`. Two broader scopes were measured and rejected as false-positive factories (whole-rule × every-surface flags the dark sidebar; token-value × every-surface flags `--primary` itself). Added a point assertion for the exact reported node plus an assertion that the invariant is evidence-backed.
- **Runtime a11y could not run here, and that is recorded rather than papered over:** `cdn.playwright.dev` and `playwright.download.prss.microsoft.com` are blocked (`000`, SSL_ERROR_SYSCALL), no browser is installed and `apt` has no `chromium` package. `tests/a11y-runtime.js` therefore exits 3 (modules) or 2 (launch). Compensation is honest, not substitutive: a new `tests/a11y-state-matrix.js` enumerates **3 themes × 7 colour-sensitive nodes = 21 combinations** from the real stylesheet, prints `substitute_for_axe: false`, and is described everywhere as static. The real axe run is delegated to `node.js.yml`, which provisions Chromium itself and exports `CHROMIUM_PATH`.
- **`docs-refs-check` false red, root-caused:** `COUNT_RE` lived in the **test**, not the tool, and matched `۰ ارجاعِ کهنهٔ تازه` (a *fresh* count) as if it were the baseline claim, comparing 0 to 255. Matcher moved into `tools/docs-refs-check.js` as exported `countClaims()`; the «تازه» qualifier (with/without hamza, with/without markdown emphasis) is excluded, baseline claims stay in scope. Seven regression cases cover both directions, including a wrong baseline (118) that must still be caught and a line carrying both numbers. Suite 37/37; matcher-widened and matcher-gutted mutations both turn it red.
- **`supply-chain` SC-01/SC-05, proved legitimate before touching anything:** `resources@3.0.0` is unresolvable (`api >=1.10.0 <1.11.0` vs `sdk-trace-node@2.12.0`/`context-async-hooks@2.12.0` requiring `<1.10.0`; bumping `api` too still ERESOLVEs; there is no 3.x of `sdk-trace-node`). Regenerated **only** with `node tools/supply-chain-audit.js --write`; the diff is exactly `declared ^2.11.0 → ^2.12.0` with `resolved` unchanged and `package_count` 194 → 194. `--check` exit 0, suite 7/7, `npm audit --omit=dev` 0 vulnerabilities. The one moderate advisory (`moment`, dev-only) is reported, not hidden.
- **Full canonical run on the exact HEAD:** `bash scripts/run-all-tests.sh` → **exit 1, 5829 s, 561 GREEN / 66 RED**; full stdout retained at `docs/verification/evidence/m15-01-chat2-2026-10-28/canonical-full.log` with per-suite attribution and sha256s in `EXITCODES.txt`. A first attempt aborted in 6 s with exit 5 because the new test file changed the doc test count (660 → 661); fixed through `docs-stats-sync --freeze`, not by bypassing the pre-flight. All four suites this directive touched are GREEN in that run.
- **The 66 reds, every one attributed (none called flake):** 55 live-PostgreSQL/`psql` absent, 5 Chromium absent, 4 Redis absent, 1 clone-without-tags (`release-version-contract`, **proven green after `git fetch --tags`**), 1 **pre-existing on `main`** (`pull-bootstrap` test 6 — fails standalone identically on `fff1beae` and on `46c45041`), 1 **OPEN** (`strict-verification-gate-a30.test`: 21/21 standalone and 4× concurrent, red only in the runner's copy-mode lane where `.git` is symlinked to the real repository; not root-caused, next step is to instrument `scripts/run-all-tests.sh:400`).
- **CI on `5cae68dc`:** Codacy, M15-01 E3 Runtime Evidence and Microsoft Defender = `success`; Fortify/APIsec/Jscrambler = `failure` at their fail-closed credential steps (they never scan); Node.js CI = recorded with its API status only. `gh run view --log` and artifact downloads still hit the blocked blob host, so no CI log text is quoted as evidence anywhere in this checkpoint.
- **No merge, no registry promotion, no change to any gate's strictness;** V-02/V-15/V-16/V-17/V-18, N-11, SHA binding and the V-10 retirement are untouched. **Disposition: M15-01 = `OPEN — ACTIONABLE DEFECTS REMAIN`** (`pull-bootstrap` inherited from main, the a30 lane red, and CI verification of the axe scan still pending); **M15-02 (`#468`) = `NOT STARTED`**.

## Continuation checkpoint — 2026-10-29 (M15-01 Chat2: both repository-controlled reds fixed, CI green on final SHA)

- **Binding:** branch `arena/0008c4f4-p2`, **HEAD `d8eedc4f` (tree `bdd43bd0`)**, parents `a8057c2` ← `7c3e240` ← `3970f4c8` ← `03190d9c` ← `5cae68d` ← `138f1a4` ← `344a9dbf`; `origin/main` still `fff1beae`. The sandbox arrived again on base `6612f58` with this branch's objects pruned; recovery was `git fetch origin` + `git reset --hard origin/arena/0008c4f4-p2` after `tar`-ing uncommitted work aside. **Nothing was force-pushed and no history was rewritten.**
- **`pull-bootstrap` was a calendar time-bomb, not a product defect** (`3970f4c8`): the fixture pinned `since=2026-10-21T09:30Z` while `server/pull.js:376` escalates any `since` older than `PAYESH_DELTA_MAX_AGE_DAYS` (7) to a full snapshot (`reason: since_too_old`). The window closed **2026-10-28T09:30Z**, so the test began failing on its own with no code change — which is exactly why it also failed on `origin/main`. Proved by direct probe (`full_snapshot=true`, both grades returned), then fixed by anchoring the fixture to `Date.now()`. **Coverage rose 12 → 13**: new test ۶ب asserts the escalation itself. Mutations: `isDelta=false` → red (tests ۶/۷/۶ب); `forceFull=false` → red (۶ب). Treated as in-scope because it is a defective *test*, not a product change.
- **`strict-verification-gate-a30.test` root cause: `process.exit()` discarding async pipe stdout.** The two failing assertions read the gate's printed verdict; the gate *did* reach that verdict (proved with an unbuffered `fs.writeSync(2, …)` trace) but `console.log` writes still queued in libuv were dropped at exit, truncating the output at a constant point (G6c entry 158, 10,903 B, empty stderr). Reproduced 10/40 at 10-way concurrency; ruled out verdict logic (one `process.exit`, after the verdict), thrown errors (empty stderr), fd limits and process-table pressure (non-deterministic / green). **First fix attempt was wrong and CI said so:** replacing the exit line with `process.exitCode = …` deleted a literal that `tests/m15-01-registry-strict-verification.test.js` mutates (`FAIL M V-16 … occurrences=0` on `7c3e240`). Correct fix (`a8057c2`): output through `say()` = `fs.writeSync(1, …)`, **exit line restored verbatim**. After: 40/40 at 10-way, mutation suite `32/32`, forced-green gate still caught (a30 17 FAIL, mutations 14 FAIL), gate's own verdict byte-complete (85 KB, 67–68 FAIL before and after).
- **CI is the confirmation, and it discriminates:** step #7 `Comprehensive canonical regression runner` — **failure** on `5cae68d` (sole red suite `pull-bootstrap`), **failure** on `7c3e240` (the mutation literal), **success twice on `a8057c2`** (runs `40839674051` push / `40839682250` pull_request, 80/80 steps, artifacts `12886525695` / `12886397330`). Because step #7 runs `tests/a11y-runtime.js` with the workflow's own Chromium and is all-or-nothing, **the real axe scan passed on the exact candidate** — the runtime a11y proof the directive demanded, obtained without weakening anything.
- **Full local canonical runs:** run #3 on `3970f4c8` → exit **1**, **564 GREEN / 63 RED**, 5983 s, committed with its full stdout (2079 lines), 71 per-suite logs and per-log sha256 in `docs/verification/evidence/m15-01-chat2-2026-10-29/`; run #4 on `7c3e240` and a third on `a8057c2` both 564/63. Attribution of the 63: **44** live-PostgreSQL/`psql`/`pg` absent, **14** Redis absent, **5** Chromium absent, **0** repository-controlled.
- **`.gitignore` was silently hiding committed evidence:** the negation stopped at `docs/verification/evidence/*.log`, so subdirectory logs never entered `git add -A` and the V-02 "artifact at SHA" intent stated in that very comment was unmet. Added `!docs/verification/evidence/**/*.log` and committed 14 files (152 KB) — evidence added, no rule weakened.
- **Still open, unchanged and not mine to close:** SI-013 rotation (owner-exclusive; no incident-log row), Fortify/APIsec/Jscrambler (fail closed at credential steps — they never scan), registry re-binding (the gate's 67–68 FAILs are evidence bound to earlier SHAs; re-binding is **promotion**, which this directive forbids, so it is left failing on purpose and the gate's output is byte-identical proof the a30 fix changed no verdict). **Disposition: M15-01 = `OPEN — ACTIONABLE DEFECTS REMAIN`**; M15-02 (`#468`) = **NOT STARTED**; **nothing merged, no registry promotion, no check loosened.**
- **Final state of this cycle (2026-10-29, after CI read-back):** work HEAD `2a79173`, tree `0f6a55bf`, on `arena/0008c4f4-p2`; `origin/main` still `fff1beae`. **Node.js CI is green on `b95a568` for both events** — `40882783456` (push) and `40882793690` (pull_request), 80/80 steps with zero failures, step #7 (full canonical runner incl. `tests/a11y-runtime.js` under the workflow's Chromium) success, artifacts `12905074577` / `12906508521`. `30987fd` was green the same way before it, so the ledger reads `5cae68d` fail → `7c3e240` fail (my reverted mistake) → `a8057c2` green ×2 → `d19715b` fail (docs pre-flight exit 5, fixed in `2720562`) → `30987fd` green ×2 → `b95a568` green ×2. Across all workflows `b95a568` is 49 success / 9 failure / 3 skipped, and the five failing contexts are all accounted for in the report (`§5.5`): three credential-gated scanners that never scan, the STRICT gate's `V-06`+registry-SHA contract (OD-2 plus the promotion this directive forbids), and the Payesh `watch` monitor that fails on `main` too (19 runs on `fff1beae`, only cancelled/failure). The STRICT workflow independently confirms the gate fix — its steps #5/#6/#7 (negative fixtures, a30 contract suite, M15-01 registry mutation suite) are `success`; only #8, the registry contract, fails. **A commit cannot contain its own CI result**, so the ledger terminates at the last commit whose runs were read back (`b95a568`); every commit after it is documentation-only and is labelled that way. Branch-protection/required-check enumeration is still `403` with this token, so "required checks" is not claimed anywhere. **Disposition unchanged: M15-01 = `OPEN — ACTIONABLE DEFECTS REMAIN`** — only SI-013 (owner), the three credential-gated scanners, and the forbidden promotion remain; **no merge, no registry promotion, nothing loosened**; M15-02 (`#468`) = NOT STARTED.
- **Operational lesson (learned twice in one cycle — `d19715b` and `c775db5`):** the canonical pre-flight runs `node tools/docs-stats-sync.js --freeze --check`, **not** plain `--check`. Editing `HANDOFF.md` changes the freeze manifest's `HANDOFF.md` hash, so a cycle that runs only `--check` looks green locally and then dies in CI at step #7 with exit 5 ("DOCS STATS STALE"). The safe pre-commit order is: edit docs → `node tools/docs-stats-sync.js --freeze` → run the **whole** battery and make **`--freeze --check` the last command**, after every tool that writes files (`docs-health.sh`, `docs-metadata.js`), because those rewrite their reports and can change the counts again. Verify with a second `--freeze --check` and an otherwise-clean `git status`.

## Continuation checkpoint — 2026-10-30 (M15-01 closure pass: live PostgreSQL/Redis/Chromium in the sandbox, full canonical run, two repository-controlled defects fixed, registry re-bound)

- **Binding:** branch `arena/474f9c0b-p2`, cut from `origin/main` = `aa16c62b6ce64dc8c99068945e762caf82d4e934`; nothing merged. Work commits `b24970ad` (psql surface + migration-012 isolation), `aa6c0501` (createdb shim), `bf72d6f9` (G7 shape fix), then a documentation commit and a registry-only commit.
- **The environment sentence that had been true for five sessions stopped being true.** The sandbox now runs a real PostgreSQL 18.4 (`@embedded-postgres/linux-x64`), a real Redis 6.2.14 (`redislite` wheel from PyPI) and a real Chromium 153 (`@sparticuz/chromium` + `playwright`), all from the two registries this environment can reach. Versions differ from CI (PG 18 vs 17, Redis 6.2 vs 8) and that delta is stated in the report rather than smoothed over. Docker, the PostgreSQL *client* package and any second host are still absent, and that remains the boundary of what can be proven here.
- **`tools/psql-min.js` refused the surface five live suites actually use** — `-h/-p/-U/-d`, `-t`, `-A`, clustered `-tAq`, `-f -`, SQL on stdin with no `-f`/`-c`, and `sslmode=prefer` against a TLS-less server. `n21-schema-drift`, `n22-hydrate-cap`, `a35-regression`, `migration-012-crash-recovery-live`, `wave23-norm-edge-mutations`, `phase2-occ-multi`, `phase2-outbox-failover` and `chaos-suite` all died in that gap and were recorded as environment reds for five passes. Widened at the cause; every guard untouched; `--selftest` **33/33 → 48/48** (+P22..P31, +N13..N17); the one deviation (prefer connects plaintext first) is written down in `tools/PSQL_SHIM_GUIDE.md` §4a.
- **`tests/migration-012-crash-recovery-live.js` mutated the shared database and depended on its contents.** It rolled the shared DB down to `011` and left it there; on a database any earlier suite has seeded, migration `025`'s fail-closed down step refuses (`value too long for type character varying(255)`) — the migration behaving correctly, the test's precondition being wrong. It now runs the same real chain on `payesh_m012_crash` and drops it.
- **A `createdb` shim was the difference between "INFRA" and chaos evidence.** `@embedded-postgres` ships no client tools, so `chaos-drill-lib.js` died at `spawnSync createdb ENOENT` in **seven** suites. `tools/createdb-min.js` + `tools/bin/createdb` implement `createdb` (maintenance-db connect, `CREATE DATABASE`, quoted identifiers, G7 precedence, unknown options fail hard), `--selftest` 17/17. Measured effect: `chaos-drill-api-kill` **PASS** with 15 real checks (real SIGKILL of a live node process, detect 6 ms, recover 510 ms, PG state read back after restart), `chaos-suite` **19/19**.
- **The repository immediately caught a defect in my own fix, which is the point of the guard:** `tests/false-green-defense.test.js` went 43/44 because `tools/createdb-min.js` ended paths with a hardcoded successful exit (the G7 false-green class). Fixed by flowing the exit code through `process.exitCode`; gate 7/7 G7 classes OK, false-green-defense 44/44.
- **`PGDATA` and one missing directory were the last two environment obstacles.** `tests/pg-outage-control.js` honours `PGDATA`; with `PGDATA=/tmp/pgdata`, `phase65-runtime-truth` reaches **37/37 exit 0** (RT-06 "PostgreSQL really stopped" passes via `pg_ctl`) and `chaos-suite`'s S2 stop/restart works — but only after `mkdir -p /var/tmp/local-services`, because that suite restarts PostgreSQL with a hardcoded `-l /var/tmp/local-services/pg.log` and cannot start it otherwise (it then fails S3 with `ECONNREFUSED 5432`, which is what happened on the first attempt).
- **Canonical runs, in the order they were measured:** `aa16c62` → **exit 1, 609 GREEN / 18 RED, 4833 s**; `b24970a` → **exit 1, 618 / 9**; `bf72d6f9` → interrupted by a mid-run fix (the G7 catch), discarded; **final run on `a1a9e80c` → exit 1, 626 GREEN / 1 RED of 627, 5075 s**, stdout `sha256 da719393…1a44` in `docs/verification/evidence/m15-01-closure-2026-10-30/`. The single red is `wal-disk-full` at exit 2 (five scenarios NOT-RUN: the drill needs a `postgres`-owned data directory and `pg_isready`; `chown` is refused for uid 1001) — the drill's own honest verdict, described in `RED-ATTRIBUTION.md`, not a pass and not a product failure. Every red in every run is attributed from its own log; none is called flake.
- **Registry:** the gate's 66 failures were all one class — evidence bound to `bf263bf2` while the tree is elsewhere (`V-02` ×33, `G9` ×32). Re-bound through the repository's own builder (`--collect` then `--emit --head <source SHA>`), landed as a single-parent registry-only commit. After that the gate reports **0 FAIL** and still refuses to certify: `V-16` (nothing verified) plus the 29 `UNKNOWN` legacy items capping the headline through `V-15`. No item was promoted and no status was invented to clear it.
- **Still open, unchanged and not closable here:** C-03/C-04/C-05 (Docker E3 subsets), E4-01..07 (`0/7`, `tools/m15-01-e4-verify.js` exit 2), GOV-01 (independent reviewer), GOV-02 vendor scanners (fail closed on absent secrets), SEC-01 (owner rotation), ADMIN-01 (403 on all four admin endpoints re-measured today). Two suites stay red for the same reason and are labelled rather than hidden: `wal-disk-full` and `chaos-drill-disk-pressure` need `sudo mount -t tmpfs`, which a non-root sandbox cannot do.
- **Disposition: `M15-01 = OPEN — OWNER/INFRASTRUCTURE BOUND`.** Every repository-controlled criterion now has executed evidence; what remains needs Docker, a second host, a scanner subscription, a credential rotation and one independent review. **M15-02 (`#468`) = NOT STARTED.** Nothing merged, nothing promoted, nothing loosened.
