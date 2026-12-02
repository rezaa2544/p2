# PAYESH — هوش پروژه / Project Intelligence Snapshot

**Status:** CANONICAL / ACTIVE  
**Date:** 2026-12-01  
**Repository:** `rezaa2544/p2`  
**Branch:** `main`  
**Documentation baseline before this synchronization:** `f74ec223874cd8bbd44dcfbf7365a98100ecb549`

## 0. همگام‌سازیِ ۲۰۲۶-۱۲-۰۲ — موجِ امنیتیِ کامل: PR/issue/alert صفر (HEAD `9915fab6`)

- **موجِ امنیتی:** هر ۴۴ هشدارِ CodeQL triage شد — ۵ فیکسِ واقعی روی کد (stack-exposure در gdpr/auth، polynomial-ReDoS در Bearerِ metrics، double-unescape در excel-import + rebuild، CSPRNG در a04، …) و ۳۹ دیسمیسِ مستند (تست‌ها/آرشیو reza/گزارش‌های ایستا/ابزارهای first-party) — تحلیلِ CodeQL روی HEAD = **0 هشدار**. ۳ هشدارِ Dependabot با ارتقای وابستگی صفر شد (ws ^8.23.1 · ioredis ^6.1.1 · overrideِ glob ^14.0.6/minimatch ^11.0.8 — GHSA-qxr8-q827-836c، GHSA-c859-jr93-m5j4، GHSA-g3hv-75wg-m249)؛ SBOM/لایسنس/بایلین (۲۳۴ پکیج) بازتولید شد؛ `npm audit` = 0 vulnerabilities. ۱ هشدارِ secret-scanning resolved (پاک‌شده در 271e9e83/S7-9b؛ مالک باید ابطالِ توکن را تأیید کند). **PR باز ۰ · issue باز ۰** (PRهای dependabot #518/#519 با کامیتِ مستقیم روی main اعمال و بسته شدند؛ issue #468 به بستهٔ مالک/Notion منتقل شد).
- **CI:** Node.js CI سبز (باتری کامل + Truth Gate 44/44) روی 22.x/24.x — دو flakeِ یک‌بارهٔ TLS در این دوره (server4@22.x روی 95aecad5، server17 T4a@24.x روی 9915fab6) هر دو با rerun سبز و سبزِ محلیِ کامل تأیید flake شدند. قرمزهای باقی‌مانده فقط ۴ لِینِ ثالثِ owner-blocked.
- **همگام‌سازیِ قبلی (۲۰۲۶-۱۲-۰۱):** CI تمام‌سبز، supply-chain تمیز، housekeeping مستندات، GO-LIVE آمادهٔ امضا — جزئیات در §0-1.

## 0-1. همگام‌سازیِ ۲۰۲۶-۱۲-۰۱ — CI تمام‌سبز، supply-chain تمیز، GO-LIVE آمادهٔ امضا (HEAD `95aecad5`)

- **Node.js CI: SUCCESS** — باتری کامل سبز (654 · skip=3) روی 22.x/24.x + Production Truth Gate **44/44** · STRICT GATE **VERIFIED 32/32**. قرمزهای باقی‌مانده فقط ۴ لِینِ ثالثِ owner-blocked: APIsec/Fortify/Jscrambler/E3.
- **مسیرِ رسیدن به این حکم** (سلسله قرمزهای CI که هرکدام ریشه‌یابی و فیکس شد): ledger/CONCURRENTLY (25001) → سه‌فرمِ سیاستِ تراکنش → wave9 fail-closed → n21 پینِ INTEGER → G2 در truth-gate → `pgEverAttached` در db.js (و seam تستی) → docs-stats freeze → orphan دو سندِ منتقل‌شده → **SCA: cross-spawn critical (GHSA-ghv9-86vm-4v8m)** فیکسِ غیرشکننده + بازتولید SBOM/لایسنس/بایلین drift (237 پکیج) — شواهد در `docs/verification/evidence/m15-01-ci-green-2026-11-29.log` (§۱۰–۱۲).
- **housekeeping مستندات:** سرشماریِ ۵۰۱ سندِ تختِ docs (همگی ارجاعِ زنده دارند — چیدمان تخت+نمایه حفظ شد)؛ `docs/README.md` جدولِ دسته‌ها؛ REPOSITORY_MAP تکمیل؛ دو گزارشِ صفر-ارجاع به `docs/reports/` و `docs/roadmaps/` رفتند؛ `DOCS_INDEX`/`DEVELOPMENT_GUIDE`/`TESTING_GUIDE`/این سند/HANDOFF/EXECUTIVE_BRIEFING به HEAD تازه همگام شدند.
- **GO-LIVE:** بستهٔ امضای مالک [OWNER_DECISIONS_GO_LIVE_2026-11-30.md](OWNER_DECISIONS_GO_LIVE_2026-11-30.md) (نسخهٔ پیشنهادی v1.1.0 + چهار امضا + پایلوت) منتظرِ تیک؛ سناریوهای کمپین VALID مکتوب؛ drillهای پذیرش (`scripts/acceptance-drills/`) شش‌گانه روی PG 17.12 واقعی SIM-PASS. ماندهٔ مطلق: E4 staging (زیرساخت مالک) + امضاها + اجرای همان drillها/کمپین روی سخت‌افزار واقعی → M15-25 CERTIFIED.
- **همگام‌سازی قبلی (۲۰۲۶-۱۱-۱۴):** صف ۴۶-ردیفی Notion = 28 DONE · 18 BLOCKED-OWNER · صفر PARTIAL/QUEUED — تاریخچه در §0-1.

## 0-2. همگام‌سازیِ ۲۰۲۶-۱۱-۱۴ — بسته‌شدنِ صفِ Notion (مواردِ قابلِ اجرا)

- **صفِ کاریِ Notion (۴۶ ردیف): ۲۸ DONE · ۱۸ BLOCKED-OWNER · صفر PARTIAL/QUEUED** — هر ردیفِ مالکی با اقدامِ دقیقِ لازم در جزئیاتِ خودش مستند است.
- **M15-04 (ردیف ۲۴)**: لایهٔ ABAC به دروازهٔ عملیاتِ sync سیم شد (deny-first، ردِ عملیات‌محورِ abac_denied با audit، حلِ پایهٔ کلاس از store) + اصلاحِ قواعدِ مردهٔ سیاست + سوئیتِ ۱۵/۱۵ با اثباتِ منفیِ سیم‌کشی — evidence `f8913d45`.
- **A-36 (ردیف ۱۵)**: فیکسِ false-green (اسکریپتِ `cover:core` غایب بود) + اندازه‌گیریِ تازهٔ coverage روی HEAD — هستهٔ امنیتیِ بحرانی همه ≥۸۰٪ (waf 84.02، csrf 82.3، key-strength 100، env-flags 80.76، occ 88.88) — evidence `f8cf0a9a`.
- **M15-09 (ردیف ۲۳)**: رمزِ سطح-فیلد در مرزهایِ persist/خواندن/snapshot (پیش‌فرضِ بدونِ کلید = passthrough کامل) + ابزارِ backfill + سوئیتِ ۱۸/۱۸ با اثباتِ منفی — evidence `b224798e`.
- گیتِ strict محلی روی `7cd6b600`: **VERDICT VERIFIED، ۳۲/۳۲**؛ فریزِ ۶۸۱ = ۶۴۸ + ۳۳.
- باقی‌مانده = فقط اقداماتِ انحصاریِ مالک (زیرساختِ E4، secrets، چرخشِ SI-013، اشتراکِ داشبوردهایِ Bug Hunt/PRs، sign-offِ M15-01، زنجیرهٔ گواهینامهٔ ۴۰→۴۲).

## 0.5. همگام‌سازیِ ۲۰۲۶-۱۱-۲۶/۲۷ — دورِ شبیه‌سازی (فرمانِ مالک: «تا خریدِ فیزیکی، همه‌چیز با Docker/شبیه‌ساز»)

فرمانِ مالک در ردیف‌های ۱/۲/۳/۲۲ Notion ثبت است. نتایجِ این دور (همه روی main، CI سبز، گیتِ strict محلی = VERIFIED 32/32 در هر کامیت):
- **E4-SIM فاز ۱** (`38250d15`/`da5d0b3f`): probe رسمی از کانتینر سه-شبکه‌ای → E4-01/05/06 PASS.
- **E4-SIM فاز ۲** (`19358039`): MinIO+stanza+full backup (۴۷ ثانیه) + E4-04 failover واقعی با fence — **RTO = 25,430ms ≤ 30,000ms** + بازسازیِ standby جدید از مخزن pgbackrest؛ re-pin مشروعِ کاتالوگ ۲۶→۳۰ (9acb9da3…) + E4-03 = `audit_durability_table_absent` صریح (جدول WORM = دامنهٔ M15-05) + کیسِ منفیِ unit. **جمعِ E4-SIM: ۵ PASS / ۱ FAIL-صادقانه / ۱ BLOCKED (انسانِ on-call).**
- **SI-013-SIM** (`18208211`): چرخش دومرحله‌ای PG (دو نود، قدیمی FATAL/جدید پذیرفته) + Redis (NOAUTH/WRONGPASS→PONG) + kid field-crypto (پنجرهٔ هم‌پوشانی + اثباتِ از-دست‌رفتن)؛ یافتهٔ pg_hba-trust برای bootstrap واقعی ثبت شد.
- **M15-12-SIM** (`8d6af19d`): SAST/SCA/secret/CodeQL سبز (محلی+CI)؛ DAST ZAP = سبز در lane CI + مانور محلی با رفع دو مانعِ ویندوزی ابزاری؛ تنها مانعِ محلی = ناپایداریِ Docker Desktop (محیط، نه مخزن).

### درصدِ پیشرفت به سمتِ تولید (زمین‌گیرشده به evidence این HEAD)
| مأموریت | درصد | مبنای درصدِ باقی‌مانده |
|---|---|---|
| M15-01 (E4) | ~۸۵٪ | فقط چند-میزبانیِ فیزیکی + انسانِ on-call (مالک) + re-verify |
| M15-14 (observability) | ~۸۵٪ | استقرار روی VM واقعی + receiver on-call (مالک) |
| M15-15 (PITR/DR) | ~۸۵٪ | همان چند-میزبانیِ فیزیکی؛ restore/failover در SIM اثبات شد |
| M15-08 (redis-roles) | ~۷۰٪ | لایهٔ مخزن بسته؛ ظرفیتِ نمونهٔ اختصاصی = پس از زیرساخت |
| M15-12/ردیف ۲۲ (اسکن‌ها) | ~۷۵٪ | فقط secrets اشتراکِ فروشندگان (مالک) |
| SI-013/ردیف ۲ (چرخش) | ~۹۰٪ | فقط ابطال/چرخشِ خودِ اعتبارنامهٔ W18 + تصمیمِ تاریخ (مالک) |
| M15-03 (RLS) | ~۷۰٪ | re-verify روی PG واقعی چند-میزبانه |
| M15-02 (استقرارِ تولید) | ~۵٪ | به خریدِ سرور گره خورده |
| M15-25 (گواهی نهایی) | ۰٪ | زنجیرهٔ ۴۰→۴۲ = مالک + reviewer مستقل |
| سایر مأموریت‌های M15 (04..07,09..11,13,16..24) | ~۱۰۰٪ | طبق ledger بسته — هر یک با evidence ردیف خودش |

باقی‌ماندهٔ مطلق = فقط: خرید سرور/پنل (مالک) → bootstrap طبق RC-027-E4 (pg_hba=scram همه‌جا) → چند-میزبانیِ E4 + انسانِ on-call → secrets فروشندگان → sign-off/گواهی.

## 1. Ground truth فعلی
این سند خلاصهٔ واحدِ وضعیت جاری پروژه است و برای هم‌راستاسازی ChatGPT، Arena و Atria ایجاد شده است. در تعارض، اجرای واقعی/E3-E4 و GitHub Actions بر کد و گزارش‌ها مقدم‌اند.

### تغییرات قطعی تا این لحظه
- PR #401 با merge commit `e264932419335ce42da53f2700e362bce31670b9` لایهٔ هوشمندی آموزشی را اصلاح کرد.
- هفت defect هوشمندی D1–D7 ثبت و remediation شدند.
- پوشش اتصال موتورهای هوشمندی به **21/21** رسید و orphan runtime engine برابر **0** شد.
- F-EI-01 بسته شد: هشت موتور یتیم به مسیرهای HTTP زنده متصل شدند.
- گیت‌های no-data-masking، timestamp/fingerprint، wiring E2E، non-circular certification و client rendering اضافه و در branch کار مربوطه سبز ثبت شدند.
- `generate-write-perms --check` یک failure پیش‌موجود است؛ بازسازی آن نباید commit شود چون فایل مجوزهای موجود را از 199 writer-action به 0 کاهش می‌دهد. `tools/check-authz.js` گیت واقعی مجوزهاست.
- اصلاحات Phase 7 verifier تا PRهای #382/#383/#386 و اصلاحات محیط Redis/Auth در #390/#391/#392 در main reconcile شده‌اند.
- اسناد اجرایی جدید در main ثبت شده‌اند: `docs/CURRENT_WORK_EXECUTION_PLAN.md` و alignmentهای roadmap/P0/production-readiness.

## 2. ترتیب اجرایی حاکم
`Atria Critical/High → Phase A Carry-over Closure → Atria Medium → Atria Low → Full Multi-AI Validation → Capability Matrix → Role Matrix → E2E → Failure/Recovery → Performance → Final Certification`

### Phase A carry-over (mandatory)
گزارش نخست Atria، ۲۲ مورد Medium/Low را شناسایی و عمداً خارج از P0/P1 remediation گذاشت. این موارد اکنون به‌صورت queue رسمی در `docs/audit/ATRIA_PHASE_A_CARRYOVER.md` ثبت شده‌اند و قبل از عبور از sweep Medium باید تعیین‌تکلیف شوند. «Deferred» یا «خارج از scope قبلی» به معنی حل‌شده نیست.
تا پایان sweep آتریا، Arenaها نباید هم‌زمان روی همان ناحیه‌ای که Atria در حال remediation آن است تغییر کدنویسی دهند. بعد از آن، workstreamها مستقل و non-overlapping می‌شوند.

## 3. قرارداد رفع عیب
`Finding → Reproduce → Root Cause → Fix → Regression Test → Execute → Evidence → Review`
هیچ موردی فقط به دلیل وجود کد، تست محلی، گزارش یا عنوان «fixed» certified نیست.

## 4. Intelligence layer — وضعیت جاری
- کل موتورهای شناخته‌شده: **21**
- موتورهای runtime-wired: **21**
- orphan engines: **0**
- orphan API paths اضافه‌شده: **8**
- client intelligence dashboard: **فعال برای 3 نقش**
- F-EI-01: **closed at code/remediation level**
- certification: باید در current-head validation campaign دوباره مستقل verify شود.

## 5. Evidence boundary
- GitHub documentation commits ≠ runtime certification.
- historical PASS/VERIFIED ≠ current-head PASS مگر exact-SHA evidence موجود باشد.
- current production readiness هنوز باید با Capability/Role/E2E/Failure-Recovery/Performance evidence تکمیل شود.
- هیچ national-scale capacity number بدون اندازه‌گیری واقعی معتبر نیست.

## 6. نقش عامل‌ها
### Atria
Adversarial defect hunter/fixer: ابتدا Critical/High، سپس Medium، سپس Low. پس از sweep به reviewer مستقل تبدیل می‌شود.
### ChatGPT × 5
1. Architecture / roadmap / ground truth
2. Security / zero-trust
3. Backend / DB / infra
4. Frontend / intelligence / UX
5. QA / release / evidence
### Arena × 11
Workstreamهای مستقل و non-overlapping؛ هر تحویل باید scope، reproduction، root cause، fix، regression، test result، evidence و SHA داشته باشد.

## 7. Gate نهایی
برای هر حوزه فقط این وضعیت‌ها معتبرند: `PASS / FAIL / UNVERIFIED`
گواهی نهایی باید شامل Security، Tenant Isolation، Authentication، Authorization، Backend، Database، Redis/Queue، Frontend، Intelligence، Roles، Capabilities، E2E، Failure/Recovery، Performance، Observability و Production Readiness باشد.

## 8. قوانین مدیریت تغییر
- force-push/history rewrite ممنوع.
- `git add -A` بدون بررسی ممنوع.
- secret/token داخل repository یا prompt ممنوع.
- duplicate fixing ممنوع.
- هر claim باید با evidence قابل بازتولید همراه باشد.
- گزارش تاریخی باید از current HEAD جدا نگه داشته شود.

**مرجع اصلی اجرا:** `docs/CURRENT_WORK_EXECUTION_PLAN.md`  
**مرجع roadmap:** `docs/ROADMAP.md` و `docs/ROADMAP_MASTER_EXECUTION_SCHEDULE.md`  
**مرجع current truth:** `docs/ROADMAP_CURRENT_GROUND_TRUTH_2026-09-21.md`

## Architecture Evolution Ground Truth — 2026-09-24

Canonical detail: docs/ARCHITECTURE_EVOLUTION_ROADMAP.md

The 12 architecture patterns are now part of project intelligence as a prioritized evolution backlog:
- P0: Modular Monolith/Vertical Slices; Event-Driven; Transactional Outbox; OpenTelemetry; Policy-as-Code.
- P1: Selective CQRS; Workflow/Saga.
- Conditional research: Event Sourcing; Microservices; Kubernetes; Service Mesh.
- Cross-cutting: Zero-Trust Service Boundaries.

This registration is not a claim of implementation. Existing architecture remains the baseline until evidence-backed Architecture Review decisions are made.


## CURRENT-HEAD SYNCHRONIZATION — 2026-09-25 / 38ecab9

**Current main HEAD:** `38ecab9599168f8d53b0dcd89d77009dd7596f94` (merge PR #416). The previous intelligence baseline was stale at 2026-09-24 and is superseded by this section.

### What changed since the previous intelligence snapshot
- PR #414 merged the seven-layer external project memory foundation.
- PR #415 merged Arena2 A-31 verification artifacts: the intelligence workstream is now represented in main with current verification artifacts, but this does **not** equal three-AI certification.
- PR #416 merged a large Arena8 workspace/publication bundle containing current-head Sync/OCC/offline evidence and reconciliation artifacts. The published report explicitly remains **NOT VERIFIED**; it does not certify the product.
- A-35 product remediation is present in main (commit `e05d0210883f1eece03714877ae5e19c385e07fd`) with the accompanying A-35 regression/evidence bundle. Its live re-verification on the exact new main HEAD is still required before treating it as independently closed.
- The current verification registry is intentionally still bound to `e4584806c1af2a1e5db648c8452580a8fa8cbcec`, not to current main. Therefore no historical registry result has been promoted.

### Current phase — precise position
**Phase:** Hardening / reconciliation before independent three-AI validation.
**Gate:** NOT VERIFIED.
**Why:** the code/evidence head moved after the registry baseline; several high findings have current evidence but not merged fixes or three-reviewer evidence; and the registry must be rebuilt against the final hardening SHA.

### Current problem map — root cause → required response
1. **A-30 / Strict Gate:** certification can be bypassed when registry/evidence/reviewer/HEAD binding is incomplete. Root cause is gate validation relying on incomplete structural contracts rather than proving the evidence graph itself. Response: make registry non-empty, SHA-bound, reviewer-complete, schema-complete and fail-closed; add negative tests for empty/injected/blocked/stale registries.
2. **A-31 / Intelligence:** semantic defaults can turn absence/empty data into healthy/compliant-looking output, while some platform metrics are not causally tied to engine output. Root cause is fallback/default semantics and self-attested certification paths. Response: no-data/empty/malformed/real-route negative tests; derive metrics only from observed source data; certification must consume independent evidence.
3. **A-32 / SMS/PG:** application-level "sent/200" can diverge from PostgreSQL mirror state, with restart potentially repeating send/debit. Root cause is non-atomic provider-send, queue/mirror persistence and idempotency boundaries. Response: live PG schema contract, transaction/outbox/idempotency proof, restart replay test, wallet/queue/audit reconciliation.
4. **A-33 / PG auth flags:** delegated authorization flags may be lost during PG hydration. Root cause is schema/model/persistence parity not proven across seed→DB→session→policy. Response: end-to-end persistence parity test for `asset_staff/lib_staff/is_head`, positive and negative authorization controls.
5. **A-34 / Sync auth:** foreign teacher/class references and global conflict resolution can bypass school scope. Root cause is REST/sync twin gates not sharing one authoritative ownership policy. Response: reconcile the fix to current main, then run REST + sync + conflict adversarial tests on the same SHA.
6. **A-35 / Mission-5 authz:** cross-tenant reads/links and phone identity variants can bypass intended scope/rate controls. Root cause is incomplete school anchoring and non-canonical phone identity. Response: re-run the merged fix on current HEAD and preserve 15/15 regression evidence plus adversarial tenant matrix.
7. **A-36 / PG infrastructure:** migration transaction/seed-ledger assumptions and raw identifier construction create infrastructure-level failure/security risk. Root cause is migration-chain drift and insufficient identifier validation. Response: live PG replay of migrations, ledger continuity proof, safe identifier allowlist, regression.
8. **A-37 / Test integrity:** 513 ZERO-CHECK, 311 ORPHAN, 54 MOCK and ~40 swallowed catches are inventory signals, not individual defects. Root cause is incomplete executable test inventory and weak ownership of the certification path. Response: classify each bucket, connect required suites to gates, explicitly retire non-product tests, and make missing prerequisites NOT-RUN rather than green.
9. **A-38 / Registry:** registry is stale relative to main. Root cause is verification evidence being tied to an audit SHA rather than automatically rebased/rebuilt after material merges. Response: freeze the hardening branch, run final gate suites, generate a new registry for the exact final SHA, then obtain ChatGPT/Arena/Atria independent reviews.
10. **A-39 / Reliability/DR:** restore/failover and failure-domain evidence remains incomplete. Root cause is lack of a persistent E4 environment and acceptance contract. Response: provision independent PG/Redis failure domains, execute restore/failover/worker/queue/notification/shutdown drills, measure RPO/RTO/MTTA/MTTR, preserve artifacts.

### Important new Sync/OCC evidence
The published Arena current-head audit reports A-18/A-20/A-24 scoped fixes with real PostgreSQL/browser evidence on a later test SHA, but also records **30 intentional legacy-mode failures** and keeps the global invariant **NOT VERIFIED**. Therefore:
- strict/production OCC is the required production contract;
- legacy missing-base/LWW behavior remains an explicit limitation, not a PASS;
- A-24 is only PARTIALLY VERIFIED until the relevant fixes are merged/reconciled and re-tested on the final main SHA;
- device-power-loss, real Service Worker/IndexedDB durability, multi-host and E4 evidence remain unverified.

### Execution lock
Do **not** start Capability Matrix / Role Matrix / final E2E / Performance certification as if the hardening gate were closed. First: A-30 → A-31..A-36 → A-37 → A-38 → A-39. Only after the same final SHA is independently reviewed by ChatGPT + Arena + Atria does the project advance to the broad certification campaign.

### Agent ownership invariant
ChatGPT 7 is not an executor for this workstream. The transferred work belongs to Arena 10 and must remain separately attributed in all future reports.


## FINAL SYNCHRONIZATION RECEIPT — 2026-09-25
**Exact main HEAD after this synchronization series:** `7c1a4ce3c29810910bfee72e17358d81032c33ea`.
This SHA includes the synchronization updates themselves. The verification registry remains intentionally bound to `e4584806c1af2a1e5db648c8452580a8fa8cbcec` until the hardening SHA is frozen and evidence is regenerated; therefore this receipt is a project-state update, not a certification.


## DEFECT RECURRENCE / ROOT-CAUSE PRIORITY — 2026-09-25

A cross-report review found a recurring system pattern: several findings were previously marked FIXED/NOT A DEFECT/ACCEPTED RISK, then a later audit reproduced the same invariant failure or an omitted path. This is now a first-class project problem.

### Evidence-backed recurrence patterns
- A-20: earlier scope treated OCC as effectively covered in grades; later adversarial inventory found stale-write/asymmetry across all five PATCH entities. Root cause: fix scope did not equal invariant scope; mutation inventory was incomplete.
- A-22: later re-audit found a REDIS_URL-only boot/fail-open hole despite earlier Redis hardening. Root cause: configuration/failure matrix was incomplete.
- A-18/A-24: strong scoped conflict/sync fixes were produced on dedicated SHAs, while current-main/global invariant remained unverified. Root cause: multiple state/persistence paths plus evidence bound to changing SHAs.
- A-34/A-35: authorization fixes can be strong on one path/base while REST, sync, conflict, role hydration or current-head variants remain separately unverified. Root cause: twin policy gates and evidence lifecycle separation.
- A-31/A-37: false-positive semantic defaults and test-like artifacts can reintroduce confidence without proving the real invariant. Root cause: fallback semantics and incomplete certification wiring.

### Higher-level root cause
The recurring problem is not simply "bugs survive". The project has been optimized to fix observed defects, while the controls that must preserve an invariant across every path, configuration, merge and restart are still being hardened.

The four root-cause classes are:
1. Scope weakness: point fix instead of invariant-wide enforcement.
2. Path-completeness weakness: incomplete route/config/worker/client inventory.
3. Change-boundary weakness: evidence can outlive the SHA it proved.
4. Certification weakness: false-green/test-integrity gaps can hide regressions.

### New P0 program
The authoritative program is docs/audit/ROOT_CAUSE_REAPPEARANCE_PROGRAM_2026-09-25.md.

Immediate root-cause controls:
- Invariant Registry for security/data-integrity claims.
- Automatic evidence invalidation/revalidation after material merge.
- Mutation/Auth/Failure-configuration inventories.
- Permanent Reappearance Regression Suite for previously recurring findings.
- Single-source authoritative policy for OCC, ownership, tenant scope, revocation and conflict.
- ROOT-CAUSE-CLOSED requires source fix, alternate-path audit, adversarial regression, current-final-SHA evidence and three independent reviews.

### New report rule
Future reports must explain not only what was fixed, but why the previous fix did not prevent recurrence. FIXED without root-cause closure is FIXED-SCOPED only.


## SUPERVISING ENGINEER / DELIVERY ENFORCEMENT — 2026-09-25

A new mandatory control document exists: docs/external-memory/SUPERVISING_ENGINEER.md.

### Root cause of prior push non-compliance
The previous push requirement was prompt-level but lacked an explicit delivery contract and repository-state gate at handoff. Agents could finish analysis or create commits/branches while reporting completion without satisfying the actual target delivery.

### Permanent fix
Future execution prompts must define:
target branch, required commit, required push, required PR/merge, tests, evidence and exact delivery identifiers.

Status rules:
- no remote commit = WORK_INCOMPLETE;
- remote commit but required PR absent = WORK_INCOMPLETE;
- PR open when merge-to-main was required = WORK_INCOMPLETE;
- only repository evidence can promote completion.

The Supervising Engineer checklist is now mandatory at session start and delivery.



## FRESH REPOSITORY DEFECT AUDIT — 2026-09-25

Canonical register: `docs/audit/MASTER_DEFECT_PRIORITY_2026-09-25.md`.

### Newly confirmed current-main defects
- **F1 P0 OPEN:** first-boot bootstrap seeding is fail-silent, does not synchronize identity sequences, and can combine with ID upsert semantics to overwrite seeded identity rows. This is the highest-priority recurrence/root-cause item.
- **F2 P1 OPEN:** PG parent scope contains a legacy `users.parent_id` query although the relationship is represented by `parent_links`.
- **F4 P1 OPEN:** quality-governance/longitudinal region branches allow a manager without proving region ownership.
- **F3/F5:** current main contains targeted mitigations; they are **FIXED-SCOPED / REVALIDATION_REQUIRED**, not certified.

### Execution ownership
**Atria-1:** F1/F2/F4 + A-31..A-36 + product/runtime security/data root causes.  
**Atria-2:** A-30/A-37/A-39 preparation + test-integrity/CI/operational carry-over A-01..A-17/A-23 + A-38 preparation.

No overlapping edits to the same invariant are permitted.

### Current phase remains
**HARDENING / RECONCILIATION — NOT VERIFIED.** The next allowed work is defect remediation only. Broad multi-AI testing/certification remains blocked until the open defect queue is closed or explicitly dispositioned with evidence.


## Supervising Engineer direct remediation — 2026-09-25

Before handing the queue to Atria, the Supervising Engineer directly fixed the code-level portions that were safely actionable:
- F1 bootstrap seed: legacy numeric-grade mismatch handling, identity-sequence advancement, fail-closed seed failures, and no silent successful fallback.
- F2 PostgreSQL parent scope: removed the obsolete `users.parent_id` query; `parent_links` remains authoritative.
- F4 analytics: school managers are explicitly denied regional (`region_id`) scopes in quality-governance and longitudinal guards.

These are **FIXED-SCOPED**, not VERIFIED. Current CI status is pending.

**Team correction:** Atria count is now **3**. Atria-3 must be assigned a non-overlapping scope before execution.


## 2026-09-25 — Canonical Integration Receipt
- Canonical main HEAD after integration: eafca3809bb0a89bff68b1375e0292426ff35098
- Integration PR: #418
- Legacy PRs reconciled/closed as superseded: #402, #403, #407, #410, #411, #412, #413, #417.
- Integration method: reconcile each candidate against current main, preserve applicable intent, integrate one logical unit, then verify the resulting remote HEAD.
- Important: closure of a legacy PR does not mean its original branch was merged verbatim; duplicate/stale/conflicting portions were intentionally superseded when current main already contained the fix or when preserving them verbatim would risk regression.
- Verification status: NOT VERIFIED. Broad certification remains blocked until current-HEAD evidence is regenerated.


## 2026-09-25 — Multi-report independent-audit reconciliation

A new consolidated audit comparison has been added:
`docs/audit/MULTI_REPORT_DEFECT_RECONCILIATION_2026-09-25.md`

### Canonical newly surfaced queue

| ID | Severity | Status / action |
|---|---|---|
| NCR-01 | CRITICAL/P0 | `server/index.js` syntax corruption; **OPEN — immediate blocker** |
| NCR-02 | HIGH/P1 | manager cross-school `parent_links` scope gap; **OPEN** |
| NCR-03 | HIGH/P1 | bootstrap/session JWT exposure; **OPEN** |
| NCR-04 | HIGH/P1 | security-health synthetic HEALTHY; **OPEN** |
| NCR-05 | HIGH/P1 | certification `externallyVerified === true` boolean trap; **OPEN** |
| NCR-06 | HIGH/P1 | teacher access to Parent-360 without object-level class ownership; **OPEN** |
| NCR-07 | HIGH/P1 | intervention aggregate uses unfiltered school-wide counselling cases; **OPEN** |
| NCR-08 | HIGH/P1 | REST attendance lacks Sync virtual-day invariant; **REVALIDATION / FIX** |
| NCR-09 | HIGH/P1 | conflict resolution atomicity; **adversarial revalidation required** |
| NCR-10 | HIGH/P1 | migration 022 structural/rollback contract gap; **OPEN** |
| NCR-11 | HIGH/P1 | SMS PG schema/mirror/idempotency drift; **OPEN under A-32** |
| NCR-12 | HIGH/P1 | comprehensive test runner can execute zero suites; **OPEN** |
| NCR-13 | HIGH/P1 | backend syntax outside `tests/run.js` coverage; **OPEN** |
| NCR-14 | HIGH/P1 | region-bearing alternate-path authorization recurrence; **fold into F4** |
| NCR-15 | MEDIUM/P2 | `office_id`/region identity confusion; **fold into F5** |
| NCR-16 | MEDIUM/P2 | LWW/base_version contract regression; **OPEN** |
| NCR-17 | MEDIUM/P2 | conflict 400/403 contract drift; **OPEN** |
| NCR-18 | MEDIUM/P2 | strict-gate test/implementation mismatch; **OPEN** |
| NCR-19 | MEDIUM/P2 | hardcoded machine-local A-35 test dependency; **OPEN** |
| NCR-20 | MEDIUM/P2 | missing manager→foreign-region regression; **fold into F4** |
| NCR-21 | MEDIUM/P2 | Parent-360 NULL attendance coerced to CRITICAL; **OPEN** |
| NCR-22 | MEDIUM/P2 | A-18..A-22 regex/test false-failure risk; **OPEN** |
| NCR-23 | MEDIUM/P2 | frontend single-file build drift; **OPEN** |
| NCR-24 | LOW/P3 | wave3 empty-store crash; **OPEN** |
| NCR-25 | LOW/P3 | stale navigation expectation; **OPEN** |
| NCR-26 | INFO/P3 | k6 performance suites not wired to ordinary CI inventory; **GAP** |
| NCR-27 | INFO/P3 | ESLint configured but not executed as a gate; **GAP** |

### Deduplication rule
Report-1 HIDDEN-01/HIDDEN-02/HIDDEN-03/HIDDEN-04 are **not blindly added as active defects** where later current-head evidence shows mitigation; they remain regression/revalidation items. HIDDEN-05 remains active under F5. HIDDEN-06 is consolidated into A-32/NCR-11.

### Execution override
Before broad validation:
**NCR-01 → NCR-02/NCR-03/NCR-05 → NCR-04/NCR-06/NCR-07 → NCR-08..NCR-15 → NCR-16..NCR-23 → NCR-24..NCR-27 → current-head revalidation → final hardening SHA.**

Canonical status remains **HARDENING / RECONCILIATION — NOT VERIFIED**.


## 2026-09-25 — Final multi-report synchronization receipt

- Synchronization batch baseline: `7bb19fccba07843008ee410e10f4c405135dca91`.
- Canonical consolidated audit: `docs/audit/MULTI_REPORT_DEFECT_RECONCILIATION_2026-09-25.md`.
- NCR-01..NCR-27 are now recorded with severity, disposition and execution order.
- Stale/duplicate findings are explicitly retained only as REVALIDATION_REQUIRED where current-head evidence shows mitigation.
- Project state remains **HARDENING / RECONCILIATION — NOT VERIFIED**; broad certification remains blocked.


## CURRENT OPERATING SYNCHRONIZATION — 2026-09-30

**Current GitHub main HEAD:** 7c147d3e58687059b248417d348f63cdbf0155d5.

This section supersedes stale snapshot dates above for operational decisions. The repository HEAD is authoritative; earlier sections remain historical evidence and are not deleted.

### Current execution mode
**Mode:** CONTINUOUS PROJECT MONITORING + EVIDENCE-DRIVEN REMEDIATION.

The project has moved from preparation into active monitoring. The current operating model is:

DISCOVER/EXECUTE → REPORT → INDEPENDENT VERIFY → RECONCILE → REMEDIATE → REGRESSION → UPDATE PROJECT INTELLIGENCE → NEXT MISSION

Atria is the primary executor for the active sweep/mission. Hermes is the independent supervisory verifier. The 11 Arena views and 5 ChatGPT views are a 16-view discovery/validation network and are activated by checkpoint or non-overlapping scope, not by indiscriminate parallel editing.

### Agent capability operating policy
- Atria: executor, adversarial defect hunter/fixer, then re-auditor. Atria's own completion report is never sole certification evidence.
- Hermes: independent verifier/supervisor. It checks Atria's claims, false-green paths, evidence completeness, current-HEAD binding and reappearance of previously fixed invariants. Hermes should be activated at material checkpoints, high-risk findings, disputed evidence, and before certification—not mechanically after every prompt.
- 16-view network: discovery and independent review. No view may invent scope, duplicate an active invariant fix, or promote historical evidence to current PASS.
- ChatGPT: project control plane: reconcile reports with repository truth, set priorities, assign next missions, maintain central intelligence, and retain National GO/NO-GO authority.

### Current Atria/Hermes status
- Atria is in the active monitoring/execution lane; its latest work must be evaluated against the current main HEAD rather than older report SHAs.
- Hermes has demonstrated independent runtime verification capability, including convergence with delegated static analysis and detection of incomplete fixes. This is capability evidence, not certification of the project.
- Agent maturity is now evaluated continuously from real mission performance. New weaknesses discovered in Atria/Hermes become explicit reusable operating rules and are re-tested in later missions.

### Current repository state and immediate reality
- Current main advanced to 7c147d3e58687059b248417d348f63cdbf0155d5 with a fresh Redis health-verdict fix: health status now derives from a fresh redis.ping() measurement rather than the stale redis.ready() flag; the fix includes a real runtime blackhole probe.
- Recent migration hardening also fixed the Node/pg-client path for migration 012 and recovery/ledger handling, with real PostgreSQL evidence recorded in Git history.
- The latest known Hermes M10 report bound to 4171f0bb is historical relative to current main; any M10/M11 status must therefore be re-bound to 7c147d3e58687059b248417d348f63cdbf0155d5 before certification claims.
- The repository currently has an unrelated open PR #429 for Vercel Web Analytics. It is not part of the Payesh validation program and must not be treated as certification evidence or allowed to silently alter the monitoring queue.

### Non-negotiable verification rules
1. No PASS/VERIFIED from a report alone.
2. Historical SHA evidence never certifies a newer HEAD.
3. A fix is not closed until its invariant is checked across alternate paths/configurations and regression evidence exists.
4. For critical invariants, use independent executor + verifier evidence; where feasible, prove both broken and fixed behavior.
5. NOT-RUN, UNKNOWN, BLOCKED, HISTORICAL, and REVALIDATION_REQUIRED remain first-class states; never convert them to green for convenience.
6. Every material merge invalidates evidence that depended on an older SHA unless explicitly shown equivalent.
7. Documentation changes must update the existing central source of truth and required generated/freeze metadata; do not create a new report file merely to record a routine status change.
8. Repository cleanliness is a quality requirement: prefer updating canonical documents, removing obsolete duplication only when dependency/reference impact is known, and avoid uncontrolled report proliferation.

### Monitoring checkpoints
Hermes review is required when any of the following occurs:
- Critical/P0 or High/P1 finding;
- false-green or test-integrity finding;
- security/tenant/data-integrity invariant;
- recovery/boot/DB/Redis failure behavior;
- a disputed or incomplete fix;
- a material change to a canonical gate;
- pre-certification gate closure.

Routine low-risk execution can proceed without a Hermes turn when scope and evidence are clear.

### Current sequence
Active Atria monitoring/remediation → Hermes checkpoint verification → reconcile current HEAD → close/reopen findings → 16-view targeted discovery → Capability Matrix → Role Matrix → E2E → Failure/Recovery → Performance → Final Certification

Broad certification remains blocked until the hardening findings and verification registry are re-bound to the final current HEAD with independent evidence.

## FINAL OPERATING MODEL — 2026-09-30 — GOVERNING CONTROL PLANE

This section supersedes any earlier agent-coordination wording where the two conflict. It defines the final operational model for Payesh.

### Roles
- **ChatGPT — Control Plane / Final Decision:** owns priority, mission definition, reconciliation of reports with repository reality, roadmap state, gate decisions, and selection of the next mission.
- **Atria — Executor / Remediator:** executes the assigned mission, investigates and fixes defects, runs required tests, records exact evidence/SHA, and reports both completed work and unresolved uncertainty.
- **Hermes — Independent Verifier / Supervisor:** receives the project context and Atria report, independently checks claims against code/evidence/architecture, identifies omissions, suspicious options, incomplete fixes and items requiring the 16-view network, and returns a concise verification/next-work recommendation. Hermes is not the final decision-maker.
- **16-view network — Targeted Discovery/Adversarial Review:** activated by Hermes/ChatGPT when a scope needs independent specialist examination; it is not required to run on every routine mission.

### Mandatory mission loop
`PLAN → ATRIA EXECUTE → ATRIA REPORT → HERMES INDEPENDENT VERIFY → RECONCILE WITH CURRENT REPOSITORY → CHATGPT FINAL DECISION → DOCUMENT → NEXT MISSION`

### Evidence hierarchy
Exact current-HEAD evidence > reproducible runtime/test evidence > current source inspection > SHA-bound audit evidence > historical reports. A report alone never certifies a result.

### Final decision rule
Hermes may verify, challenge, classify and recommend. **ChatGPT makes the final stage/mission decision only after comparing Hermes' findings with the actual repository state and the roadmap.**

### Revalidation rule
Any material merge/change can invalidate evidence bound to an older SHA. Findings marked FIXED without current-head proof remain FIXED-SCOPED / REVALIDATION_REQUIRED, not certified.

### Security and integrity rule
For P0/P1, security, tenant/data isolation, authorization, boot/recovery, test-integrity, certification-gate and disputed findings, Hermes must independently verify before the work is promoted. Routine low-risk work may proceed without an immediate Hermes checkpoint when no gate/invariant is affected.

### Context continuity rule
Hermes must be given enough canonical project context to understand: architecture, roadmap, completed work, current phase, open findings, evidence boundaries, agent roles, current HEAD, and remaining work. Its report must explicitly separate VERIFIED, FIXED-SCOPED, NOT VERIFIED, UNKNOWN, BLOCKED and REVALIDATION_REQUIRED.

### Agent-learning loop
Recurring Atria/Hermes weaknesses are converted into reusable rules/checklists in the existing canonical operating documents and then tested in later missions. The objective is to improve the process, not merely to fix individual findings.

**Operational decision:** this is now the primary and final Payesh operating model unless a later Architecture/Management decision explicitly supersedes it.

## ARENA METHOD ADAPTATION — 2026-10-01

The project has adopted the reusable, implementation-agnostic parts of the external arena-skill methodology as an optional adversarial-review protocol. The Claude Code implementation itself is not a project dependency and is not treated as a certification mechanism.

### Adopted mechanisms
- Strategy-card diversity: targeted reviews may deliberately vary reasoning mode, workflow and optimization posture instead of asking every reviewer to reason identically. Useful modes include first-principles, inversion, adversarial, constraint-first, systems-thinking, decomposition, working-backwards and evidence-first; workflows include test-first, research-then-synthesise, build-then-break, requirements-checklist and options-matrix.
- Identical task envelope: reviewers in one challenge receive the same scope, constraints, current-HEAD/SHA, evidence boundary and success criteria. Strategy variation must not silently change the task.
- Attack → defend → judge: a candidate finding/fix/report is challenged by an independent reviewer, the owner responds with evidence, and a judge/reconciler compares the claims against the rubric and repository evidence.
- Blind baseline comparison: when a previous report/fix exists, the challenge may compare the new proposal against the prior baseline without telling the challenger which one is preferred. This is for defect discovery, not automatic selection.
- Fatal-flaw rule: a verified fatal flaw in security, tenant isolation, data integrity, boot/recovery, certification integrity or another declared critical invariant prevents a candidate from being treated as closed until the flaw is resolved or explicitly dispositioned.
- Persistent/resumable challenge state: long adversarial reviews should preserve inputs, round results, evidence references and unresolved objections so a context reset cannot silently erase challenge history.

### Integration boundary
These mechanisms strengthen the existing chain rather than replace it:
Atria EXECUTE → Hermes VERIFY → targeted 16-view/arena challenge → ChatGPT RECONCILE/DECIDE.
Arena output remains evidence input. It never becomes certification by tournament victory, vote count or score alone.

### Activation policy
- Routine low-risk work: no Arena tournament by default.
- Material/disputed/security/data-integrity/architecture/evidence-gap work: targeted challenge, normally a small orthogonal reviewer set.
- Critical unresolved invariant: expand the challenge only when the expected information gain justifies the cost; then require Hermes re-verification on the same current HEAD.
- Do not use multiple reviewers to duplicate an active Atria remediation lane.

### Quality rubric for adversarial reviews
Unless a mission defines a stricter domain rubric, challenge results should examine: Correctness, Completeness, Robustness, Specificity, Clarity, with correctness and fatal-invariant preservation taking precedence over presentation quality. Numeric scores are internal comparison aids only and must not replace evidence/status.

### Non-adoption / guardrails
The project does not adopt the external tool's Claude-specific orchestration, default agent counts, package/runtime assumptions, or its tournament winner as a correctness oracle. Cost and latency are controlled by selecting the smallest reviewer set that can meaningfully challenge the invariant.


## CAPABILITY HARVEST — ENGINEERING KNOWLEDGE INTEGRATION — 2026-10-01

این بخش کتابخانهٔ تجربهٔ قابل‌استفاده است: از capability/repositoryهای بررسی‌شده فقط الگوهایی وارد مدل کاری پایش شده‌اند که کیفیت، کشف عیب، قابلیت اثبات یا بهره‌وری را بالا می‌برند. هیچ ابزار بیرونی صرفاً به‌خاطر محبوبیت یا نام، Source of Truth یا dependency اجرایی پایش محسوب نمی‌شود.

### 1) معماری مرجع لایه‌های دانش و ابزار

GitHub/Code = Source of Truth
→ Canonical Docs = Project Operating Memory
→ Evidence/Artifacts = Proof
→ Atria = Execute/Remediate
→ Hermes = Independent Verify
→ Arena/16-view = Targeted Challenge
→ ChatGPT = Reconcile/Decide

لایه‌های کمکی:
- Agent Memory / OpenViking concepts: حافظهٔ بلندمدت، lessons، retrieval و context؛ هرگز جایگزین GitHub/Canonical Docs نیستند.
- Browser automation: adapter برای black-box E2E و عملیات کنترل‌شده؛ هرگز مجوز ضمنی برای mutation تولید نیست.
- Diagram Design: لایهٔ ارائهٔ معماری/شواهد؛ نمودار باید semantic و قابل‌ردیابی باشد.
- Security Skills: playbook knowledge برای دفاع، audit و verification؛ اجرای offensive فقط در scope مجاز.
- Scientific Skills: روش تحقیق، provenance، آمار، reproducibility و evidence-traceability برای intelligence/analytics.
- External monitoring: black-box probe مکمل observability داخلی، نه جایگزین آن.
- Harness Engineering: اصول محیط، محدودیت، feedback loop، eval، guardrail و context engineering.

### 2) Capability → چیزی که واقعاً جذب شد

| منبع | سطح استفاده در Payesh | الگوی جذب‌شده | قید |
|---|---|---|---|
| OpenViking | ADOPT METHOD / OPTIONAL MEMORY LAYER | Resource/Memory/Skill separation، hierarchical context، retrieval trace، session→memory، skill discovery | second source of truth ممنوع |
| Agent-Memory | ADOPT PATTERNS | working→episodic→semantic→procedural memory، provenance، contradiction/supersession، TTL/decay، privacy filtering، shared/private namespaces، Git snapshots | حافظهٔ عامل نباید truth repository را override کند |
| Arena Skill | ADOPT | identical task envelope، strategy diversity، attack→defend→judge، fatal-flaw rule، blind baseline، resumable challenge، cost control | tournament بزرگ پیش‌فرض نیست؛ certification نمی‌کند |
| Diagram Design | ADOPT SKILL PATTERN | semantic pattern + layout separation، static-first، accessible/traceable diagrams، deployment/dependency/data/policy/trust-boundary views | dependency runtime نیست |
| Scientific Agent Skills | ADOPT METHOD | evidence-traceable research، deterministic data lookup، provenance، pagination/count reconciliation، hypothesis/test discipline، statistical validation | فقط skillهای مرتبط با دامنه؛ خروجی علمی/تحلیلی باید source-bound باشد |
| Awesome Harness Engineering | ADOPT AS CATALOG/META-RULE | context/tool design، evals، benchmarking، observability، memory، security/fuzzing، feedback loops | catalog است، نه dependency اجرایی |
| Cybersecurity Skills | ADOPT SECURITY PLAYBOOK PATTERN | skill frontmatter برای discovery، prerequisite→workflow→verification، MITRE/NIST mapping، structured security procedures | فقط defensive/authorized scope؛ هر skill باید با Payesh threat model تطبیق داده شود |
| Browser Use | ADOPT AS CONTROLLED ADAPTER | browser-based black-box E2E، UI regression، evidence capture، structured result extraction | sandbox، credential isolation، approval gate برای write/destructive actions |
| God's Eye View | ADOPT ENGINEERING PATTERNS | freshness/stale/unavailable semantics، executable boundaries، environment doctor، targeted failure/recovery QA، deadline/bounded response، cache ownership، provenance، measured performance baselines | هیچ UI/geospatial dependency وارد Payesh نمی‌شود |
| Uptime Kuma | ADOPT LATER / OPTIONAL | external black-box HTTP/TCP/Ping/DNS/Push probes، cert/availability monitoring، incident notification | مکمل Prometheus/Grafana/Alertmanager؛ نه جایگزین |
| Paperclip | ADOPT CONCEPTS ONLY | agent registry، org/role، task hierarchy، goals، budget/cost، heartbeat، governance، audit trail | second control plane ممنوع |

### 3) الگوهای مهندسی که از امروز قانون پروژه هستند

1. Freshness semantics: NO DATA ≠ HEALTHY؛ STALE ≠ FRESH؛ FALLBACK ≠ PRIMARY؛ REQUEST SUCCEEDED ≠ SEMANTIC RESULT VALID.
2. Executable architecture: مرزهای package/module/import باید با gate/test قابل‌اجرا enforce شوند، نه فقط در سند.
3. Environment Doctor: پیش از drillهای حساس، readiness محیط، runtime، dependency، DB/Redis، migration، credential، tooling و current SHA باید machine-checkable باشد.
4. Bounded execution: هر suite/request/worker باید timeout و recovery contract داشته باشد؛ hang در CI وضعیت قابل‌قبول نیست.
5. False-green defense: zero suites، swallowed errors، permissive || true، unconditional assertions و allowlistهای بدون justification/file scope باید کشف و fail-closed شوند.
6. Evidence provenance: هر claim باید به SHA، command/test، environment، output و scope/limitation متصل باشد.
7. Provider/source isolation: acquisition، validation، freshness، semantic interpretation، engine و API از هم قابل‌تفکیک و قابل‌آزمون باشند.
8. Cache ownership: TTL باید واقعاً read/write شود؛ invalidation و outage backoff باید explicit و testable باشند.
9. Failure/recovery QA: هر critical path حداقل failure injection + recovery + no-hang proof داشته باشد.
10. Performance truth: baseline باید با environment، dataset، repetitions، cache state و metric definition ثبت شود؛ extrapolation عدد measured نیست.
11. Research discipline: lookupهای داده‌ای باید source، endpoint/query، pagination/count reconciliation و provenance داشته باشند.
12. Security playbook discipline: security mission از prerequisite→workflow→verification عبور کند و finding بدون reproduction/evidence current-head promoted نشود.
13. Diagram-as-evidence: نمودارهای معماری/flow فقط وقتی ارزش دارند که scope، ownership، trust boundary و evidence relation را روشن کنند؛ نمودار جای proof نیست.
14. Memory lifecycle: lesson فقط وقتی به حافظهٔ عامل منتقل شود که source، confidence، lifecycle و supersession مشخص باشد؛ contradictory memory باید حل/بازنشسته شود.
15. Controlled browser actions: browser automation باید read-only by default باشد و mutation/destructive actions explicit approval داشته باشند.

### 4) یادگیری از عامل به‌صورت چرخهٔ دائمی

Agent mistake / false assumption
→ Root cause of reasoning/process
→ Reusable rule / checklist / skill
→ Apply on next matching mission
→ Measure recurrence
→ Keep / refine / retire

این چرخه برای Atria، Hermes و 16-view یکسان است. تکرار یک خطا بدون تبدیل آن به guard/checklist یک نقص در خود سیستم کاری محسوب می‌شود.

### 5) اصل عدم‌انباشت ابزار

ابزار جدید فقط وقتی وارد عملیات واقعی می‌شود که:
Capability → Concrete Payesh use-case → Integration point → Security/operational risk → Overlap check → Measured value → Owner

اگر این زنجیره کامل نشود، capability فقط در knowledge catalog می‌ماند و به dependency یا control-plane دوم تبدیل نمی‌شود.


## EXTERNAL BLIND DISCOVERY INTEGRATION — REPLIT — 2026-10-01

A read-only external blind audit was reviewed against pinned SHA `6152a48add2ba8197c7c122133d9e2859e90711f`. It is **discovery evidence only**, not certification. The audit had no live PostgreSQL/Redis environment; source/synthetic findings therefore require current-head reproduction before runtime promotion.

### New candidate queue
- **R-A1 — Class roster privacy/projection:** `GET /api/v1/classes/:id` may expose enrolled-student names and masked national-ID data to student/parent callers. **REVALIDATION_REQUIRED** pending route authorization, intended product contract, projection policy and live role-matrix verification.
- **R-A2 — Redis Cluster recovery after retry exhaustion:** bounded cluster retries may leave the client unusable without recreation/recovery. **REVALIDATION_REQUIRED / STRONGLY_SUPPORTED**; requires isolated live cluster outage→recovery evidence.
- **R-A3 — HA-only Redis configuration classification:** `REDIS_CLUSTER_NODES` / `REDIS_SENTINELS` classification differs between application production/shared-backend detection and Redis-module production detection, potentially enabling an unintended memory-fallback path. **REVALIDATION_REQUIRED**; requires configuration matrix and runtime boot/failure evidence.
- **R-A4 — destructive test cleanup ownership:** broad `/tmp/payesh-*` cleanup in `scripts/run-all-tests.sh` can remove unrelated scratch directories. **SOURCE-CONFIRMED SAFETY DEFECT / remediation candidate**; narrow ownership/namespace and add a regression safety check.

### Known repeats intentionally not duplicated
Replit also flagged the existing office-scope weakness, conditional OTP-bypass configuration risk and CI/test-timeout gaps. These remain in existing defect/root-cause programs.

### Required next controlled work
Reproduce/classify R-A1..R-A4 first; fix only confirmed defects; add regression tests; preserve exact-SHA evidence. Because the queue includes privacy/security/Redis-recovery/test-integrity concerns, Hermes checkpoint verification is mandatory after material Atria remediation.

### External-audit evidence rule
External blind auditors are discovery layers, not certifiers. External severity labels or "confirmed" wording do not override the project's evidence hierarchy when live runtime evidence is absent.


## 18-VIEW DISCOVERY PANEL — REPLIT + BOLT — 2026-10-01

برای افزایش استقلال کشف نقص، دو auditor بیرونی به شبکهٔ کشف اضافه شدند. این دو «عامل رأی‌دهنده» یا certifier نیستند؛ هر دو discovery-only هستند.

### نقش‌های رسمی
- **Replit — BLIND-DISCOVERY-AUDITOR:** ممیزی مستقلِ repository بدون اتکا به گزارش‌های قبلی در مرحلهٔ blind؛ تمرکز بر کشف نقص‌های پنهان، مسیرهای جایگزین، configuration contradictions، security/privacy، reliability/recovery، false-green و cross-layer gaps.
- **Bolt — CROSS-LAYER-ARCHITECTURE-CHALLENGER:** چالش مستقلِ قرارداد بین لایه‌ها؛ تمرکز بر Route → Middleware → Policy → Service → DB/Redis → Worker/Queue → Cache → Observability → CI/Test و کشف شکاف‌هایی که در یک لایه منفرد دیده نمی‌شوند.

### شبکهٔ 18-view
وقتی یک موضوع مهم به بررسی گسترده نیاز دارد، 11 Arena + 5 ChatGPT views + Replit + Bolt می‌توانند یک **18-view Discovery Panel** تشکیل دهند. همهٔ reviewers یک Task Envelope یکسان دریافت می‌کنند؛ فقط زاویهٔ reasoning متفاوت است.

18-view به معنی «18 رأی» نیست. نتیجه از Evidence Matrix، reproduction، current-HEAD validation و independent verification به‌دست می‌آید. consensus صرفاً signal است و جای evidence را نمی‌گیرد.

### Activation modes
- **Normal:** ChatGPT → Atria → Hermes.
- **Deep Investigation:** Atria/Hermes + Replit/Bolt + subset هدفمند از 16-view.
- **Critical / Disputed:** هر 18 view با همان task envelope؛ سپس deduplication، reproduction، Atria remediation و Hermes verification.

### Separation of duties
Replit/Bolt در blind discovery حق certify، close defect یا تغییر repository را ندارند. Finding آن‌ها باید به:
DISCOVER → NORMALIZE → DEDUPLICATE → REPRODUCE → ROOT-CAUSE → FIX → REGRESSION → HERMES VERIFY
برود.

### Disagreement handling
High agreement می‌تواند اولویت reproduction را بالا ببرد؛ high disagreement باید به بررسی عمیق‌تر و evidence بیشتر منجر شود؛ هیچ‌کدام به‌تنهایی حکم نهایی نیست.

## AUTOMATIC REPOSITORY VALUE-CAPTURE CONTRACT — 2026-10-01

هر بار که در جریان تحلیل، مأموریت، گزارش عامل‌ها، تحقیق، یا تصمیم‌گیری پروژه یک مورد **باارزش و ماندگار** شناسایی شود، باید آن را بدون انتظار برای دستور جداگانه، در مناسب‌ترین محل canonical مخزن ثبت و همگام کرد.

### What counts as valuable
- قانون/Invariant یا قاعده‌ای که در مأموریت‌های بعدی reusable است.
- تصمیم معماری/اجرایی یا تغییر مهم در مدل عملیاتی.
- finding، root cause، lesson، regression pattern یا anti-pattern که احتمال تکرار دارد.
- evidence/provenance مهم، همراه با SHA و محدودیت اعتبار آن.
- تغییر phase/gate/priority/ownership یا ترتیب مأموریت‌ها.
- capability/skill/tooling که واقعاً برای Payesh ارزش عملیاتی پیدا کرده است.
- اصلاح مهم در نقش عامل‌ها، قرارداد Atria/Hermes/16-view یا روش verification.
- هر واقعیت جدیدی که برای جلوگیری از سردرگمی، دوباره‌کاری یا تصمیم اشتباه در آینده لازم است.

### Placement rule
محتوا باید **در جای مربوط به خودش** ثبت شود، نه در یک گزارش عمومی انباشته:
- current truth / operating model → همین سند.
- mission sequencing / next work → `CURRENT_WORK_EXECUTION_PLAN.md`.
- execution prerequisites / reusable rules → `PREQUISITES.md`.
- agent/view ownership → `ARENA_REGISTRY.md`.
- roadmap/phase/gate changes → roadmap canonical.
- defect/finding evidence → canonical audit/defect register موجود.
- lessons/skills → existing lessons/skill canonical document.
- فقط اگر هیچ محل canonical مناسب وجود ندارد، سند جدید ساخته شود و در `DOCS_INDEX.md` ثبت و حداقل یک ارجاع متقابل دریافت کند.

### Automatic synchronization rule
ChatGPT به‌عنوان Control Plane باید در هر پاسخ/mission این سؤال را internally بررسی کند: **«آیا چیزی هست که اگر فردا این گفتگو از دسترس خارج شود، برای ادامه صحیح پروژه لازم باشد؟»** اگر پاسخ مثبت است، آن knowledge باید همان زمان در repository canonical ثبت شود؛ در صورت امکان با SHA/evidence/reference.

ثبت repository به معنی certification نیست. هر claim همچنان تابع evidence hierarchy و current-HEAD rules است.



## HERMES ENGINEERING UPGRADE — INFRASTRUCTURE / LEARNING EVIDENCE — 2026-10-02

Latest Hermes report is recorded as **agent-reported evidence**, not repository certification. Hermes reported a successful Windows/Docker infrastructure bootstrap with 118 packages, 547/547 smoke tests, 35/35 build tests, 4/4 mutation tests, PostgreSQL migrations/tables brought up, and multiple infrastructure suites executed. These claims remain bounded to Hermes' reported environment/session until independently reproduced or otherwise evidenced on the current repository HEAD.

### Durable engineering lessons
- PostgreSQL migration 012 contains an internal COMMIT pattern that is incompatible with wrapping the migration in the Node pg client transaction model; the migration path therefore needs an explicit execution-contract distinction between transaction-wrapped migrations and psql/native execution.
- A psql invocation that places the database/connection string as a positional argument before option flags can cause later tokens to be treated as extra arguments rather than options. PostgreSQL documents that a non-option argument is interpreted as the database name, while `-d` explicitly supplies the database/connection string; `ON_ERROR_STOP` is what makes script errors terminate with a non-zero status. citeturn0search0turn0search2
- Migration/recovery tooling must test both **stderr/error visibility** and **process exit status**; printed SQL errors are not sufficient evidence that the automation layer observed failure.
- Environment contamination between sessions can change test results. Clean-environment execution is therefore a reusable prerequisite for infrastructure/test claims.
- Platform-specific filesystem/signal behavior must be separated from product defects and covered by explicit portability checks.
- Date/day-dependent tests are a test-design defect candidate: tests should control/freeze time or explicitly encode the intended temporal fixture rather than depend on the host calendar.

### Current unmerged Hermes work / findings
Hermes reported local changes to `tools/migrate-ledger.js` and `scripts/run-all-tests.sh`, but explicitly stated that no change was pushed to main. Therefore these changes are **NOT current repository truth** and must not be treated as merged remediation.

Reported migration fix: invoke psql with options before an explicit `-d <connection-string>`, so `ON_ERROR_STOP=1` is actually parsed. This is consistent with PostgreSQL's documented CLI semantics. citeturn0search2turn0search6

Reported additional finding: two smoke tests are sensitive to the host day-of-week. This is recorded as a candidate test-integrity defect pending source/current-head verification.

### Hermes learning/behavior signal
Compared with earlier Hermes checkpoints, this report shows stronger evidence discipline: it explicitly distinguished environment/setup problems from project defects, identified a concrete root cause instead of stopping at a symptom, used controlled variants to isolate the psql argument-order behavior, reran regression suites after the local change, and disclosed that its fixes were not pushed. It also converted operational observations (environment leakage, migration execution contract, platform differences) into reusable lessons. This is a positive process change, but it is an **observed behavioral improvement from the report**, not a certification that Hermes is fully upgraded.

The reported `168 broken references`, `98 skills`, and other inventory counts remain self-reported until independently checked against the actual workspace/repository.


## EXTERNAL AUDIT RECONCILIATION — 2026-10-02

Current main HEAD: `a8e5772767d2bd4166864aa86033252fc…` (exact: `a8e5772767d2bd4166864aa86033252adccdfb27`). Replit and Bolt audited earlier ancestor SHAs; current-main comparison shows only documentation changes since the Bolt snapshot, and Replit likewise found no source/test/workflow changes since its pinned audit. Their source-level findings therefore remain relevant unless separately dispositioned.

Canonical detailed reconciliation: `docs/audit/EXTERNAL_AUDIT_RECONCILIATION_2026-10-02.md`.

### External queue status
- Replit: R-A1 class projection, R-A2 Redis Cluster recovery, R-A3 HA-only Redis configuration, R-A4 run-owned temp cleanup — discovery/revalidation only.
- New Bolt B-01/B-02/B-03/B-04/B-05/B-06/B-07 are registered in the Master Defect Priority queue as revalidation candidates; none is VERIFIED.
- Bolt F-05/F-08 are deduplicated into existing tenant/office and OTP families; Bolt F-10 remains a low-priority observation.

### Current control-plane order
**External discovery → deduplicate → controlled reproduction → Atria remediation → Hermes independent verification → ChatGPT reconcile/decide.**
No external auditor can close a finding.


## HERMES MATURITY / M12 INDEPENDENT VERIFICATION — 2026-10-02

Hermes completed the independent verification of Atria's B-PG M12 rework on repository `origin/main` at `5712020b5cd3b35e584082b11cd9ad530e5116a0`. The key process result is that Hermes detected a stale local HEAD (505 commits behind origin/main), rejected it as an invalid verification basis, created a clean working copy from origin/main, and bound its evidence to the correct repository state.

### Verification result
- F-1 PG timeout bounding: **VERIFIED** — live PostgreSQL 17, 30/30 fixed checks; legacy broken behavior reproduced for zero/negative/non-numeric inputs; production escape hatch behavior checked.
- F-2 B-PG CI wiring / false-green defense: **VERIFIED** — explicit critical-orphan CI steps, greppable verdict contract, NOT-RUN/ERROR semantics, negative legacy arm, and 11/11 + 9/9 + 30/30 live probe results.
- F-3 canary TTL/backoff handling: **VERIFIED as implementation** (Hermes, `5712020b`). The coverage gap Hermes recorded is now closed by Atria: dedicated regression test `tests/b-pg-canary-sot-bounds.js` (40/40, FIXED arm) plus a dedicated CI step and a LEGACY negative arm that stays RED. Status: **FIXED-SCOPED, awaiting Hermes independent verification** — not VERIFIED until Hermes re-verifies against the new HEAD.

### Additional discoveries from the verification
- `tools/delta-load-test.js` still parses `PG_TIMEOUT_MS` directly; it is a non-production test harness but should converge on `boundedMs` for invariant consistency. → **Addressed (Atria)**: `tools/delta-load-test.js` now routes `connectionTimeoutMillis` through `boundedMs('PG_TIMEOUT_MS', 5000)` — the last `Number(X || N)` PG-ms parse site in the repo. Status: FIXED-SCOPED, awaiting Hermes independent verification.
- `tools/migrate-ledger.js` has a Windows/macOS/no-psql execution-path incompatibility for migration 012 because the non-psql path wraps a procedure containing an internal COMMIT in an explicit transaction. This is a reproducible environment/path defect candidate and needs controlled remediation.
- B-PG probes hard-code port 5432, reducing local portability; CI is unaffected. An environment override should be considered.

### Hermes process-learning signal
This verification is strong evidence of mature verification behavior: source/current-HEAD binding, independent reproduction, controlled discriminating experiments, false-green defense, explicit evidence boundaries, discovery of out-of-scope risks, and refusal to treat a working implementation as regression-protected when coverage is absent. This is a **maturity signal, not a certification that Hermes can never fail**.

### Permanent handoff contract
The operational chain is mandatory and must remain unbroken:
**ChatGPT → Atria → Hermes → ChatGPT**.
Atria's final report must explicitly instruct that it is handed to Hermes; Hermes must return its independent verification report to ChatGPT; ChatGPT performs final repository reconciliation and decides the next mission. No agent report alone closes a mission.

### Permanent agent analyzer
During every mission, the control plane and agents must analyze not only Payesh defects but also their own process weaknesses. Any recurring reasoning/evidence/workflow weakness must become a reusable rule/checklist/skill, be applied on the next matching mission, and be checked for recurrence. Agent weakness records must distinguish new, recurring, corrected, and unresolved process defects.

## M15 SYSTEM READINESS / ARCHITECTURE UPGRADE — 2026-10-05

### Decision
برای برنامه‌ریزی M15 فرض می‌شود معماری فعلی به مرز عملی خود رسیده است. هدف، ارتقای معماری برای peak-load/10M+، کمینه‌کردن p99، فشار DB/Redis/CPU/RAM/Disk و جلوگیری از cascading failure است. این **فرض طراحی** است و به معنی اثبات ظرفیت فعلی نیست.

### Canonical sources
- Audit: `docs/audit/PAYESH_SYSTEM_SCALE_RELIABILITY_GAP_AUDIT_2026-10-05.md`
- Execution queue: `docs/CURRENT_WORK_EXECUTION_PLAN.md` → M15
- GitHub Issue: #434
- Registration commits: audit `e9e9fead...`; execution-plan update `11621ebec428600f38136b204f16c9d224dddb6a`

### Architecture layers to be treated as one system
1. Edge/admission/rate control
2. API/authz/tenant policy
3. PACMA L1/L2 cache + durable invalidation
4. PostgreSQL authoritative SoT + global connection/query/transaction budgets
5. bounded queues/workers + retry/backpressure/fairness
6. event-loop/heavy-work isolation
7. independent observability/monitoring/logging/rotation
8. load/soak/chaos/recovery certification

### Newly registered systemic risks
- DB connection/concurrency budget is global across all instances.
- Hot-key pressure can defeat Redis horizontal distribution.
- Memory-store fallback must not become a production authoritative data plane.
- Sync/pull can amplify one request into many DB/cache/policy operations.
- Queue growth + retry can form a positive feedback loop.
- Logging/telemetry can itself consume event-loop, CPU, network or disk.
- Worker fallback can reintroduce main-thread blocking.
- Tenant isolation must include resource/noisy-neighbor isolation.
- Configuration parser failures can silently disable safety controls.
- 10M+ readiness requires measured capacity evidence, not test counts or documentation.

### Status
**M15 = OPEN / ARCHITECTURE UPGRADE IN QUEUE / NOT IMPLEMENTED / NOT CERTIFIED.**
**M15-05 (PACMA v2 / durable cross-instance invalidation) = IMPLEMENTED + VERIFIED ON LIVE INFRA — 2026-10-04.** بقیهٔ M15 هنوز باز است.

### Mandatory cross-session handoff
New ChatGPT/Hermes sessions must read CURRENT_PROJECT_INTELLIGENCE, CURRENT_WORK_EXECUTION_PLAN, PREQUISITES, the M15 audit, current GitHub main SHA, and Issue #434 before selecting a mission. Historical PASS/VERIFIED reports cannot override current-head truth.

## M15-05 / M15-CACHE-PACMA — DURABLE CROSS-INSTANCE CACHE INVALIDATION — 2026-10-04

### What changed
- **مسیرِ دوام‌دارِ ابطال:** رویدادهای `cache.user_changed` / `cache.school_changed` / `cache.collection_changed` حالا داخلِ `server_outbox` (PG) نوشته می‌شوند و هر instance آن‌ها را برای L1/L2 خودش بازپخش می‌کند (replicate-to-all، بدونِ claim).
- **user-scope epoch (بخشِ ۸):** پکتِ L2 حالا `ue` (user epoch) دارد؛ `invalidateUser` هم `payesh:cache:epoch:user:<id>` را جلو می‌برد. قبل از این، انتقالِ کاربر بینِ مدارس می‌توانست کشِ bootstrap را کهنه نگه دارد.
- **آینهٔ محلیِ outbox دیگر یتیم نمی‌ماند:** اگر insert داخلِ تراکنش رول‌بک شود، رویداد از آینهٔ RAM هم برداشته می‌شود (بخشِ ۶ — atomicity).
- **سه باگِ واقعی حینِ تست کشف و اصلاح شد:** (۱) نبودِ `ORDER BY id` در شاخهٔ حافظهٔ `fetchReplicateBatch` (ordering invariant فقط روی PG برقرار بود)؛ (۲) رهاشدنِ رویداد یتیم در رول‌بک؛ (۳) **ارسالِ ۶ پارامتر به یک prepared statementی که ۵ تا می‌خواست** در مسیرِ unguardedِ `mark()` — خطا در try/catch بلعیده می‌شد و status برای همیشه `pending` می‌ماند. تستِ F21 به‌عنوانِ regression guard دائمی برای سومی اضافه شد.

### Measured evidence (زنده، نه ادعا)
- **ظرفیت (بخشِ ۹):** produce **۵۱۱ رویداد/ثانیه**، consume **۷۳۱ رویداد/ثانیه**، latency تک‌رویداد **۵ms** — روی PG زنده (دادهٔ خام در `tools/m15-outbox-capacity.js`).
- **تست‌ها:** `tests/m15-durable-invalidation.js` — **۶۰ PASS / ۰ FAIL / ۰ NOT-RUN** شاملِ ۲۰ سناریوی شکست + F21 regression guard. سه اجرای متوالی پایدار.
- **دو نمونهٔ واقعی:** F20 روی PG + Redis زنده با دو INSTANCE_ID جدا (watermark اختصاصی) اجرا شد.
- **اثباتِ منفی (بخشِ ۱۲):** `CACHE_DURABLE_VULN=1` ثابت می‌کند که بدونِ consumerِ دوام‌دار، کشِ مدرسهٔ ۲۰۰ ابطال نمی‌شود.
- **Observability (بخشِ ۱۳):** ۶ metric همگی روی ماژول‌های واقعی verify شدند که series واقعی ثبت می‌کنند (قبلاً declare نشده بودند و `inc()` آن‌ها را در سکوت drop می‌کرد). شاملِ `redis_unavailable_total` که با `retry_count 0→0` نشان داد retry نمی‌سوزد.

### وابستگی‌های زیرساختی
PG زنده برای شاخهٔ دوام‌دار الزامی است. بدونِ `DATABASE_URL`، F10/F20 به‌درستی **NOT-RUN** گزارش می‌دهند (نه PASS). همهٔ تست‌ها هم روی PG زنده و هم روی حالتِ حافظه اجرا می‌شوند.

### مالی از M15 که هنوز باز است
M15-01..04 و 06..09 (admission، budgets، event-loop isolation، soak certification و غیره) دست‌نخورده‌اند. ظرفیتِ اندازه‌گیری‌شدهٔ بالا **فقط** برای مسیرِ invalidation است و هیچ ادعایی دربارهٔ کلِ سیستم تحت peak-load نیست.

## M15 V2 — ARCHITECTURE UPGRADE INTEGRATION — 2026-10-06

**Bound HEAD:** inspected at `1b19449f49a2952d2fbda99053f9af42f2cf4c6c`, rebased onto and re-verified against `bb0b5fa` (upstream moved during the mission). **Status: ARCHITECTURE UPGRADED — DESIGN INTEGRATED (this update is documents only). M15 = OPEN / PARTIALLY IMPLEMENTED (durable cache invalidation only, see above) / NOT CERTIFIED.**

### Verdict and principle
Independent adversarial 10M+ critique: **verdict D** — structural upgrade of parts, *not* a rewrite, *not* microservices. Principle: **MEASURE → PROVE → SCALE.** Canonical V2 architecture, invariants, technology decisions, 25-item queue (M15-01..25, full fields), dependency graph and handoff: `docs/CURRENT_WORK_EXECUTION_PLAN.md` → "M15 V2". Recommendation-by-recommendation status and repo-vs-critique discrepancies: Gap Audit → "V2 Reconciliation". No duplicate architecture document was created.

### Facts learned from the repository that change the picture (static inspection, not runtime)
1. Tenant key is `school_id` (73/95 tables; 22 lack it); IDs are per-table integers; no RLS; no composite FKs → shard/cell readiness is a real design task (M15-06).
2. Login has **no passwords** (OTP) — password-hash CPU concerns are N/A; per-request `sessionFrom` I/O is the real auth cost.
3. Outbox is a sound PG-table design (SKIP LOCKED + lease + fencing); gaps are retention (processed `server_outbox` rows now reaped since `0538383`; DLQ/`sms_log`/`notify_queue`/processed-uids still unbounded), telemetry, fairness, handler loops — not the absence of a broker.
4. Retry has **no jitter, budget or deadline anywhere** and client reconnect is immediate → sync storm is the top P0 risk.
5. Redis is one client/keyspace/policy; infra (`noeviction`) contradicts `CACHE_STRATEGY_DESIGN.md` (`allkeys-lru`).
6. Admission/load shedding does not exist (event-loop lag is only observed); `nationalCapacityGate` uses static ceilings.
7. Official capacity model (`CAPACITY_MODEL.md`: 2.5M concurrent, ~20k RPS) differs from the critique's illustrative numbers; reconcile in M15-02.
8. Observability configs and backup tooling exist but have **no deployment/measured-RPO-RTO evidence**.

### Label note — N-36 (two meanings)
Original **N-36 = API/Test-CI parity contract**; upstream also nicknamed the durable-invalidation mission "N-36" and recorded the collision (`m15-cache-durable-invalidation/FINAL_REPORT.md`; original "still open"). Canonical id for invalidation: M15-CACHE-PACMA / M15-05 (V1) → M15-09 (V2); residual NF-1 is reported closed by the implementer but **not independently verified**. Original N-36 status at bb0b5fa: EVIDENCE_REQUIRED (`bb0b5fa` "N-36 completion" only fixes a freeze-manifest hash).

### Blockers
EXTERNAL (Rule 8): documentation update prepared as a local commit/patch because the authoring session had no push access to `rezaa2544/p2`; Issue #434 not updated; `main` moves concurrently (re-fetch before applying). OWNER DECISION: ID strategy, staging environment, off-site backup target. VERIFICATION GAP: `0538383` has no independent Hermes verification / Strict-Gate entry (V2-F21).

### Next missions
M15-02 (capacity baseline, E3) with parallel M15-17 (config safety), M15-12 (retry/deadline standard) and M15-09 (Hermes independent verification of the built invalidation path).

## M15 Queue Hardening — 2026-10-07
Targeted queue pass found and fixed (FIXED-SCOPED, no live evidence) a real defect: the durable cache-invalidation loop `tickReplicate()` never ran from the worker timer because it shared a `running` flag with `tick()`. Five further queue gaps (retry backoff, watermark retention floor, PG-derived depth gauge, tick fallback without lease, tenant fairness) are registered in `docs/CURRENT_WORK_EXECUTION_PLAN.md` §12. Treat M15-05 durable invalidation as REVALIDATION_REQUIRED until re-verified through the real timer path.


## MASTER QUEUE RECONCILIATION — 2026-10-07
**Current main after reconciliation:** `21b18257fc8a5afe6670047fd0b8018f7db3fd60`.

The canonical execution plan now contains a master closure reconciliation covering historical defect registers (A-01..A-39/NCR families), external audits, Phase 8.x/9.0 evidence debt, intelligence capability certification, M15 V2 architecture, queue hardening findings, and Hermes/PEES validation gaps. Items are mapped to one authoritative workstream rather than duplicated.

**Non-negotiable current status:** HARDENING / ARCHITECTURE UPGRADE / RECONCILIATION — NOT VERIFIED / NOT CERTIFIED.

**Immediate control-plane priorities:** (1) A-30..A-39 / evidence-registry hardening, (2) M15-02 capacity baseline, (3) parallel M15-17 configuration safety + M15-12 retry/deadline + M15-09 independent durable-invalidation verification, then (4) remaining M15 V2 execution and current-head Capability/Role/E2E/Failure/Scale certification.

**Important:** `docs/verification/VERIFICATION_REGISTRY.json` remains bound to historical `e4584806`; no current-head certification may be inferred from it.


## Control-plane update — expert priority realignment (2026-10-11)

Canonical execution priority is explicitly recorded as M15-02 measured capacity baseline first, with M15-09 live two-instance/timer verification, M15-12 jittered retry backoff + next_attempt_at, and M15-17 config validation eligible for parallel execution only under separate ownership and scope. Fine-tuning/PEB/Experience Store is SUPPORTING/DEFERRED unless fresh evidence justifies a change. M15-10/S9 and QUEUE-CAPACITY-1 remain supporting work and must not silently displace M15-02.

Evidence rules: no DONE/PASS without command/output/exit code/SHA/environment/limits; NOT-RUN, NOT AVAILABLE, BLOCKED, or synthetic-only evidence is not PASS; important regression tests require mutation evidence; no 10M-scale or production-ready claim before M15-25; Verification Registry is frozen/rebuilt only at the final SHA. Re-run docs-index-coverage, documentation-map-coverage, and onboarding-coverage on current main. Investigate QUEUE-CAPACITY-1 for dead-letter growth/retention, watermarks, stale-instance rows, and restart/replay. Independent Hermes review is due after M15-02 and M15-09/12/17 each have verified evidence or an explicit blocker.

Tracking issue: https://github.com/rezaa2544/p2/issues/443 (related umbrella: #434). This entry is a planning directive, not evidence that the listed work is complete.


## Control-plane checkpoint — M15-01 before M15-02 (2026-10-18)

Per the user's explicit instruction for this session, execute M15-01 before M15-02; this temporarily overrides the 2026-10-11 M15-02-first ordering. Current source binding: `arena/c33a022c-p2` / `8f6e7d5f0a823a70a58f85f7803a4d956db350ab` (matched `origin/main` at review time). Current-head static rebind is documented, but runtime RPS, query plans, deployed observability, and DR evidence remain unavailable; therefore M15-01 is **BLOCKED / REVALIDATION_REQUIRED**, not complete. M15-02 is **NOT STARTED** and remains held. See the detailed evidence and security follow-up (SI-013) in `docs/CURRENT_WORK_EXECUTION_PLAN.md` and the linked audit addendum.

### Environment revalidation — 2026-10-19

Owner authorization is explicit, but no isolated reachable E3 target was identified: the only Vercel deployment found is production (no project/team env vars; build-machine resources are not runtime capacity), and the only Supabase project is inactive/unlinked with no listed secrets. No production load was sent and no DB/project was restored or changed. Local-only probe/cursor regression tests pass, including mutation evidence, but do not close runtime RPS, query-plan, observability, or DR requirements. Documentation debt is now closed for the three re-run gates (75/75, 23/23, 30/30; zero orphans). M15-01 remains **BLOCKED / REVALIDATION_REQUIRED** and M15-02 **NOT STARTED**; see the 2026-10-19 evidence table in the audit addendum.

### M15-01 harness worktree update — 2026-10-19

Two isolated runtime E3 jobs and one disposable PITR/HA/Redis failover job are implemented in the worktree, with local unit/config/syntax checks passing; the workflow and all live runtime operations remain **NOT RUN** because this runner has no Docker/PG/Redis/k6 and no authorized reachable staging. The base `HEAD` is unchanged and the worktree is uncommitted. No current E3 artifact or operational result exists, so M15-01 stays **BLOCKED / REVALIDATION_REQUIRED** and M15-02 stays **NOT STARTED**. A single-runner drill is at most E3; it cannot establish E4, off-site recovery, or on-call acknowledgement.

## M15-01 current revalidation — 2026-10-20

The checked-out base remains `8f6e7d5f0a823a70a58f85f7803a4d956db350ab` on `arena/c33a022c-p2`; worktree changes are uncommitted. Runtime/DR harness hardening and local unit/configuration checks have advanced, but this does not supply E3 evidence. The sandbox has no Docker/Podman, PostgreSQL/Redis tools or endpoints, k6, or M15 listeners; the full `npm test` uses the JSON/in-memory dev/test store. Current route RPS, current-schema `EXPLAIN`, deployed observability/alert route, queue/replay, PITR, and PostgreSQL/Redis failover are all **NOT RUN**. **M15-01 remains BLOCKED / REVALIDATION_REQUIRED; M15-02 remains NOT STARTED.** Do not push until the real M15-01 evidence gate is met. Any single-runner drill is at most E3, not E4 or production readiness; see the 2026-10-20 addendum in the execution plan and M15 audit.


### Scope-limited workflow publication authorization — 2026-10-20

The user subsequently authorized commit/push of the reviewed M15-01 implementation and necessary support files to `arena/c33a022c-p2` only, to trigger isolated GitHub Actions evidence collection. This is a narrow exception to earlier no-push checkpoints; it is not approval to merge, push elsewhere, bypass branch protection, force-push, or touch production. The authorization is not operational evidence or acceptance. M15-01 remains **BLOCKED / REVALIDATION_REQUIRED** until evidence is reviewed and independently accepted; M15-02 remains **NOT STARTED**, SI-013/P0 remains open, and E4 is not established.

### Pre-publication revalidation — 2026-10-20

The scoped commit/push authorization remains limited to `arena/c33a022c-p2` for isolated evidence collection. The preceding statement is a 2026-10-20 pre-publication checkpoint and was superseded by the 2026-10-21 revalidation below.

## M15-01 workflow revalidation — 2026-10-21

Current workflow SHA: `69662f4232208cff059bdc3c6a176aabf2ecd182` on `arena/c33a022c-p2`; earlier authorized commits: `0fa2f305a66a344a91aaca963158b72ae53a4570` and `aac25f38f464a2578a078310da0c2984e83f5c0d`. Exact-SHA latest runs: M15-01 `39495570754` **FAIL**; observability `39495570472` **FAIL**. M15 runtime matrix stopped at `p11-phone-auth-live` before the runtime report; DR stopped at `pg-ha-start`. The observability static/promtool/amtool checks passed after fixes, but Loki/Promtail verification and the dependent healthy-metric runtime step failed. Earlier runs `39485519888`/`39485519658` and `39494697059`/`39494696847` also failed.

GitHub reports the current-SHA artifacts as uploaded, but the artifact payload download redirects outside the sandbox's outbound-host allowlist. Only artifact metadata and job/step conclusions were available; logs/evidence files were not content-reviewed or independently accepted. Therefore there is no accepted E3 result. The `npm test` run (39/39, API 31/31, smoke 547/547) used JSON/in-memory mode without `DATABASE_URL`; build check, M15 runtime unit 30/30, DR unit 16/16, PITR args 5/5, observability config 24/24, semantic guard, docs/freeze gates, YAML parse, and embedded shell syntax passed. The secret scan remains red (12 green / 1 red; 81 long-hex candidates, values withheld); SI-013/P0 remains open. The seven capacity/W18 local changes remain unstaged and uncommitted; public history is unchanged.

**E3 runtime, HA/PITR/failover DR, observability runtime, and MSDO 403 remediation checkpoint (2026-10-21; branch `arena/9aa4efea-p2`):**
- **Branch & ancestry:** Arena bound the active session workspace to `arena/9aa4efea-p2` (branched from `4d7c09ee25582e8c52a2d63fb22e8b4b04ffc5e3`, same tip as PR #475 `arena/c33a022c-p2`). Fast-forwarded to `origin/main` (`d2cab1a8225777463506996a7865884f5398f888`, merging PR #476 from `arena/e17368b2-p2` / `3ffe95b2bcf19d178727c85cb6874cb5170b30ed`) with zero history rewrites, zero force-pushes, and zero direct pushes to `main`.
- **Verified E3 runtime & DR CI runs on code/workflow commits `9c1471f71d80e03dfba1ce8f44d66cc2a9db590e` (Run `39642161980`, attempts 1 & 2 — 6/6 jobs green) and `fb262f7a063b9ef5dca686d902357269f9a8bb0c` (Run `39657186882` — 3/3 jobs green):**
  - `Isolated E3 runtime run a` (`119368210052`, `119413981527`, `119420455894`; artifact `12372418673`) & `run b` (`119368210668`, `119413981753`, `119420455785`; artifact `12373120361`): 26 migrations (`026`) applied cleanly; tenant/province policy verified (`resolved: true, policy_present: true, policy_valid: true`); P11 `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` index scan verified (`index_used: true, users_seq_scan: false, exec_ms: 0.028–0.032`); 5 live routes measured with exact zero Prometheus counter drift (`counter_delta === requests` across `/api/auth/me`, `/api/v1/bootstrap`, `/api/v1/pull`, `/api/v1/reports/attendance`, `/api/v1/reports/academic`); real Docker container restart replay (`docker restart`, PID changed while preserving `INSTANCE_ID`, `worker_timer_active: true`, zero manual `tick()`, watermark `1`, `after_backlog_depth: 0`); second independent consumer container spawned and converged to watermark `1`; live Redis fault injection (`payesh_redis_up=0`) triggered real Prometheus -> Alertmanager firing webhook and post-recovery resolved webhook (`cleanup_status: PASS`).
  - `Current-head PostgreSQL PITR and HA failover plus Redis Sentinel failover` (`119368211127`, `119413981482`, `119420455987`; artifact `12370869905`): PostgreSQL 16 primary + streaming standby + MinIO + `pgBackRest` `2.59.3-1.pgdg12+1` full backup & WAL archiving verified; isolated time-target PITR restore on port `54329` verified `before_marker_restored: true`, `after_marker_excluded: true`, `verify_exit_code: 0`, and identical catalog SHA-256 `sha256:7743953e67a9f6421a245143501f010532c02056427d8d480725fdecfcd14eb6` (`restored_catalog_verified: true`); PostgreSQL primary stop + `tools/failover-postgres.sh` promotion + post-promotion write verified (`rto_ms: 11973–12177`, `pgbouncer_reroute_tested: false`); 3-Sentinel Redis 7.4.2 quorum failover (`redis-master,6379` -> promoted replica) + post-promotion write verified; raw outputs purged before upload (`compose_env_removed: true, raw_output_removed: true`).
- **Verified observability runtime & MSDO `403` remediation on `fb262f7a063b9ef5dca686d902357269f9a8bb0c` (Run `39657186919` — 3/3 jobs green):**
  - `static-and-promtool` (`119420456156`), `promtail-runtime` (`119420457463`), and `runtime` (`119420714271`) all **VERIFIED** (`grafana/loki:3.1.1` `schema_config` `tsdb`/`v13` + `compactor` retention config fixed; Promtail `server.log` + structured-metadata `trace_id="runtime-trace-001"` query verified; `observability-config` 28/28, `observability-config-mutations` 8/8, `wave14-observability` 96/96, `wave14-observability-mutations` 11/11, `observability-dashboards` 30/30).
  - Exact `403: Resource not accessible by integration` root cause on PR #476 Run `39627262541` (`MSDO` job `119319260292`) identified and fixed in `.github/workflows/defender-for-devops.yml` by declaring `permissions: { contents: read, security-events: write, actions: read }`. Repository admin endpoints (`/branches/main/protection`, `/actions/permissions`, `/actions/secrets`) return `403` to non-admin integration tokens and remain **UNKNOWN**.
- **Strict status & scope boundary:** Single-runner CI E3 runtime, PITR/failover DR, and observability runtime subsets are **VERIFIED** via machine-emitted Check Run annotations and uploaded redacted artifacts (raw artifact ZIP downloads remain host-blocked in the sandbox, so owner/reviewer inspection of the uploaded ZIP payloads is still required). Overall **M15-01** remains **REVALIDATION_REQUIRED** pending independent acceptance of those uploaded artifacts; **E4** (multi-host failure domains, `pgbouncer` automated reroute, off-site CRR, live human on-call ack chain) is **NOT RUN**; **M15-02** (Issue `#468`) is **NOT STARTED**; **SI-013/P0** remains **OPEN** (`tests/secret-scan.js` 12 green / 1 red, 81 long-hex candidates withheld, public history unrewritten). Pre-existing out-of-scope `Node.js CI` failures on `main` (`d2cab1a8` Run `39627917383`: `tests/ci-test-parity-contract.js` `P6a`/`P6c` `30` vs `31` and `tests/security-adversarial-a18-a22.test.js` `8/17`) are recorded unchanged per scope discipline.

**Disposition:** M15-01 **BLOCKED / REVALIDATION_REQUIRED**; M15-02 **NOT STARTED**; independent review **NOT PERFORMED**; E3 acceptance **NOT ESTABLISHED**; E4/production readiness **UNPROVEN**. A one-runner result does not establish off-site recovery, separate failure domains, or alert → on-call → acknowledgement → runbook → recovery.

## M15-01 closeout verification & finite E4 checklist — 2026-10-23 (`arena/d6dcce08-p2`, PR `#479`)

- **All repository-controlled CI, security, parity, active-tree secret scan, and single-runner E3 + PgBouncer reroute + ZIP audit gates now PASS:** On pre-doc-sync commit `d4dc1e210c8133aa47d8eeef910ef63ef1158650` (and re-executed automatically on the current containing commit `HEAD`), `Node.js CI` (`39987698638` & `39987709199`, `77/77` steps), `M15-01 E3 Runtime Evidence` (`39987698570` & `39987708959`, `4/4` jobs each), `observability-regression` (`39987698604` & `39987709036`), `Codacy`, `CodeQL`, `Defender`, `Security Program`, `SecurityCodeScan` (`SCS` C# job legitimately `SKIPPED`), and `Runtime Reliability` are **100% PASS**. In particular: (1) `tools/failover-postgres.sh --live` + `--reroute-pgbouncer-only` verified real `PgBouncer` transaction-pool failover rerouting (`pgbouncer_reroute_tested: true`, `promotion_to_verified_pgbouncer_write_ms: 11671–11677 ms`, ZIP `12517095640` `sha256:80e6a52202c8f77ed88f92c55ad4eb9e0aa22772ed5c52694153d06d621c30b5`); (2) independent runner `artifact-audit` (`120535396398` & `120535755062`, `tools/m15-01-artifact-audit.js`) verified all uploaded runtime/DR ZIP checksums and `0` secret hits; (3) `tests/secret-scan.js` (`13/13`) and `tests/si013-secret-scan.js` are green across the entire active tree per Owner Option A.
- **Operational multi-node E4 verification executed & proven BLOCKED (`EXIT 2`):** `tools/m15-01-e4-verify.js` (with `18/18` unit + deliberate mutation-sensitivity suite `tests/m15-01-e4-verify-unit.js`) probed live operational readiness at `2026-10-23T18:47:21Z` and exited **`2` (`BLOCKED`, `0/7` E4 criteria executed)** because zero multi-host staging targets exist (`Supabase kzgeffoqglvptgikcnod` = `INACTIVE`, `Vercel` `env: []`, `0` staging GitHub Environments, `0` self-hosted workflows, sandbox missing Docker/PG/PgBackRest/PgBouncer/Redis). See the full criterion matrix, epistemic separation, and 6-field finite closure checklist in `docs/CURRENT_WORK_EXECUTION_PLAN.md`.
- **Current disposition:** **M15-01 = `BLOCKED WITH PROOF`** (kept **OPEN**); **M15-02 (Issue `#468`) = `NOT STARTED`**.

### CI-FLAKE-01 closed at source on `arena/d6dcce08-p2` (2026-10-23 late, commit `9ec20e7891541bbf7de2a4da339041e92a4ad4c2`)

The only repository-controlled PR-lane red on `7d902f33` (PR `Node.js CI` `build (22.x)` job `120598819123`, `RED suite server13-mutations`, against a green push twin `120598792376` on the identical tree) was reproduced deterministically on a real PostgreSQL 18.4 + real Redis 7.2.5 and traced to three harness defects rather than product code: a missing dependency-readiness gate in `tests/server13.js` with a swallowed `migrate-ledger up`, an unguarded baseline re-check in `tests/server13-mutations.js` that crashed with raw `Buffer(846)` dumps, and substring mutation scoring (`includes('T1')` also matches `T1b`) that could read a green verdict out of an environmental red. The closure adds two shared helpers (`tests/helpers/live-db-readiness.js`, `tests/helpers/mutation-verdict.js`), gates both suites (fail-closed `ENVIRONMENT` / `BASELINE-RED` reporting, never a skip), adds a bounded per-suite PG wait to the parallel lanes of `scripts/run-all-tests.sh` (armed only when PostgreSQL was seen alive, so PG-less machines pay nothing), fixes a real `tools/psql-min.js` `-c` crash (`selftest 29/29 → 33/33`), and pins the whole contract with `tests/m15-01-ci-flake-01-unit.js` (`66` checks, including subprocess controls that prove the gate never fabricates green and never leaks a DSN into child stdout/stderr). Postgres/Redis are untouched in product code; CI verification of the fix (`9ec20e78…`, push `40028034836` + PR `40028040688`, both `77/77` steps with only the canonical regression step red) showed **exactly one** remaining RED suite and it was the new regression suite itself, not `server13-mutations`: `U6.7` had asserted “disarmed ⇒ < 4 s” on an inherited environment while `scripts/run-all-tests.sh` exports `WAVE23_REQUIRE_PG=1` to every suite, so on a host with a resolvable `psql` it took the armed 20 s wait path. Reproduced in that exact shape (`❌ U6.7 … ms=22222`, `64/65`) and fixed with explicit per-scenario knob hygiene plus a new `U6.7b` lock (`66/66` green in all four modes); the shared-DB contention trigger inside CI run `40007436008` stays formally **unattributed** (job logs unreachable from this sandbox: `productionresultssa1.blob.core.windows.net` → `SSL_ERROR_SYSCALL`; `gh run rerun` refused), and the per-suite scratch-database alternative was implemented, measured, and deliberately reverted as out-of-scope CI-infra work. Operational `E4` remains `0/7 BLOCKED`, `STRICT` remains `238` reviewer-bound conditions with registry `head_bound=e4584806…` left intact, and `M15-01` therefore remains **`BLOCKED WITH PROOF`**.
