# مستندات پایش

این پوشه مرجع مستندات پروژه است. برای شروع، از همین صفحه حرکت کنید.

## مسیر پیشنهادی مطالعه

1. [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) — پروژه چیست، چه مسئله‌ای را حل می‌کند و چه خدماتی دارد.
2. [REPOSITORY_MAP.md](REPOSITORY_MAP.md) — هر بخش کجاست و برای تغییر هر موضوع باید به کجا رفت.
3. [ARCHITECTURE.md](ARCHITECTURE.md) — معماری و جریان داده.
4. [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md) — روش اجرای پروژه، توسعه و تغییر امن.
5. [CODE_STYLE.md](CODE_STYLE.md) — قرارداد سبک کدنویسی و سازمان‌دهی ماژول‌ها.
6. [TESTING_GUIDE.md](TESTING_GUIDE.md) — تست، Verification و شواهد.
7. [ENGINEERING_EXECUTION_AND_VERIFICATION_POLICY.md](ENGINEERING_EXECUTION_AND_VERIFICATION_POLICY.md) — قوانین الزام‌آور.
8. [ROADMAP.md](ROADMAP.md) — نقشه راه و وضعیت جاری.
9. [ROADMAP_MASTER_EXECUTION_SCHEDULE.md](ROADMAP_MASTER_EXECUTION_SCHEDULE.md) — برنامه اجرایی تفصیلی.
10. [ROADMAP_CURRENT_GROUND_TRUTH_2026-09-21.md](ROADMAP_CURRENT_GROUND_TRUTH_2026-09-21.md) — حقیقت جاری در آخرین reconciliation.

- **ممیزی امنیتی:** [SECURITY_AUDIT_CHECKLIST.md](SECURITY_AUDIT_CHECKLIST.md) — baseline قابل استفادهٔ مجدد برای Security Audit و Red Team.

## دسته‌بندی مستندات

- **شروع و معماری:** PROJECT_OVERVIEW، REPOSITORY_MAP، ARCHITECTURE، ARCHITECTURE_DECISIONS
- **توسعه:** DEVELOPMENT_GUIDE، CODE_STYLE، API_REFERENCE، openapi.yaml
- **تست و امنیت:** TESTING_GUIDE، Engineering Policy، Security و audit
- **عملیات و مقیاس:** CAPACITY_MODEL، SCALE_10M، SLO، DEPLOY و runbookها
- **برنامه‌ریزی:** ROADMAP، Master Schedule، Ground Truth
- **ممیزی و شواهد جاری:** [فهرست ممیزی‌ها](audit/INDEX.md) — دسترسی به گزارش‌های جاری و تاریخی، با یادآوری الزام revalidation روی current HEAD.
- **سوابق تاریخی Root:** [آرشیو ممیزی](audit/history/README.md) — گزارش‌های قدیمی، handoffها، baselineها و تصمیم‌های نقطه‌درزمانی منتقل‌شده از Root.

## زیرپوشه‌های docs بر اساس دسته (2026-11-30)

| دسته | مسیر | محتوا |
|---|---|---|
| معماری و ADR | `ARCHITECTURE/` | سندهای معماری و تصمیم‌های ثبت‌شده |
| حاکمیت و گواهینامه | `GOVERNANCE/` | امضاها، معیارهای پذیرش، زنجیرهٔ certify |
| ممیزی | `audit/` (+ `audit/INDEX.md`) | آدیت‌های امنیتی/کیفی/تطبیقیِ نقطه‌درزمانی |
| گزارش‌ها | `reports/` | گزارش‌های پایانیِ مرحله‌ای |
| نقشهٔ راه | `roadmaps/` | roadmapها و برنامه‌های اجرایی |
| runbook و حادثه | `RUNBOOK_CARDS/` + `DR_RUNBOOK.md` | کارت‌های عملیاتی و بازیابی |
| شواهدِ CI/گیت | `verification/` | evidenceهای SHA-bound + `VERIFICATION_REGISTRY.json` — **به گیت‌ها گره است؛ جابه‌جا نکنید** |
| شواهدِ Arena | `arena-evidence/` | آرشیوِ شواهدِ هر نشست |
| حافظهٔ بیرونی | `external-memory/` | حافظهٔ مشترکِ agentها |
| تجربهٔ پروژه | `experience-store/` | درس‌های ثبت‌شده (retro) |
| پایلوت‌ها | `pilots/`, `pilot/` | آرتیفکت‌های پایلوت (Deep Eye، RLS واقعی و…) |
| کارهای روزانه | `daily-audits/`, `daily-missions/`, `daily-mission-boards/`, `daily-reports/` | جریانِ روزانه |
| طراحی / کنترل / نمونه / کاربر | `design/`, `control-plane/`, `samples/`, `user-guides/` | سایر دسته‌ها |

> سندهای تختِ ریشهٔ `docs/` (~۵۰۰ فایل) همگی در `DOCS_INDEX.md` نمایه‌اند (قاعدهٔ «سندِ
> یتیم ممنوع») و به گیت‌های مرجع/freeze گره خورده‌اند؛ یافتنشان از طریق نمایه است.
> سندهای release-critical که کد/تست مستقیماً مسیرشان را می‌خوانند (`RELEASE_GATE_CHECKLIST.md`،
> `RELEASE_NOTES.md`، `GO_LIVE_PACKAGE.md`، `RELEASE_VERSION_CONTRACT.md`، `AUTH_FLOW.md`،
> `CONFIGURATION_REFERENCE.md`) هرگز جابه‌جا نمی‌شوند. ابزارهای سلامت:
> `tools/docs-refs-check.js`، `tools/docs-stats-sync.js --freeze`، `tools/docs-health.sh`.

## وضعیتِ فعلی و GO-LIVE (2026-11-30)

- حکمِ فنی فعلی: Node.js CI SUCCESS (باتری کامل + Truth Gate 44/44) + STRICT GATE VERIFIED 32/32 بر HEAD.
- مسیرِ GO-LIVE: `OWNER_DECISIONS_GO_LIVE_2026-11-30.md` (بستهٔ امضای مالک) → `VALID_CAMPAIGN_SCENARIOS_2026-11-30.md` → `RELEASE_GATE_AISHIPPING_2026-11-30.md` · drillها: `scripts/acceptance-drills/`.

## قانون مهم

مستندات نباید ادعای پیاده‌سازی را جایگزین کد و evidence کنند. اگر سندی با Current HEAD تعارض دارد، آن تعارض باید ثبت و اصلاح شود؛ گزارش تاریخی به‌تنهایی وضعیت جاری نیست.
