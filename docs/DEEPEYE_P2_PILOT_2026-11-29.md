<!-- DEEPEYE-P2-PILOT — Notion row #49 (DEEPEYE-P2-PILOT) — 2026-11-29 -->
# پایلوت Deep Eye روی p2 — گزارش و آرشیو پایه (BASELINE)

«Deep Eye» v1.4.0 (Hanzou، zakirkun/deep-eye @ `e4397d1`) به‌صورت آزمایشی روی نمونهٔ محلیِ p2 اجرا شد.
این سند ثبتِ رسمی اجراست (ردیف #49)؛ آرتیفکت‌ها در `docs/pilots/` بایگانی شده‌اند.

## ۰. قرارداد ایزولاسیون (خط قرمزهای ردیف #49)

| خط قرمز | وضعیت اجرا |
|---|---|
| اسکن فقط روی هدف مصنوعی/محلی | ✅ فقط `http://127.0.0.1:8899` (دنیای دموی قطعی `server/seed.js`، SEED=20260901 — PUB-01: دادهٔ مصنوعی و بازتولیدپذیر) |
| قفلِ دامنه | ✅ `scope.enabled: true` — `allowed_hosts: [127.0.0.1, localhost]`، `allowed_ports: [8899]` (ScopeManager در scanner_engine.py:108,314) |
| همهٔ ۱۲ ارائه‌دهندهٔ AI خاموش | ✅ `ai_providers.*.enabled: false` ×12 — مسیرِ degrade تأیید شد: «Provider openai not available» و اجرا بدون توقف ادامه یافت (provider_manager.py مسیرِ بازگشتِ بدون AI) |
| هیچ تماسِ بیرونی | ✅ `osint.enabled: false`، `oast.enabled: false`، subdomain-enum خاموش، `auto_update_cve_db: false` |
| فرمت‌های پایه | ✅ JSON + SARIF + HTML برای هر سه اسکن |

## ۱. محیط اجرا

- Deep Eye v1.4.0 @ `e4397d1`، Python venv، اجرا از sandbox روی همان ماشینِ سرور.
- p2 @ `11c9cbeb` — بوت JSON-store: `node server/seed.js` سپس `PORT=8899 PAYESH_DEMO_CODE=1 node server/index.js`.
  `PAYESH_DEMO_CODE=1` فقط dev است (index.js:114-120) و برای دسترسی به جریانِ OTP در نمونهٔ دمو فعال شد؛
  در production بدون این flag اکو کد وجود ندارد (auth.js:235 predicate فقط '1'، و DEMO_CODE_EFFECTIVE وابسته به NODE_ENV).
- ۳ اسکن انجام شد: ریشهٔ SPA (baseline)، `/api/health`، `/api/public-report`.

## ۲. آرتیفکت‌ها (`docs/pilots/`)

| اسکن | JSON | SARIF | HTML | یافتهٔ خام |
|---|---|---|---|---|
| ریشه (`/`) | `p2_baseline_2026-11-29.json` | `.sarif.json` | `.html` | 12 |
| `/api/health` | `p2_api_health_2026-11-29.json` | `.sarif.json` | `.html` | 12 |
| `/api/public-report` | `p2_api_public_report_2026-11-29.json` | `.sarif.json` | `.html` | 11 |

## ۳. تریاژِ یافته‌ها — هیچ یافته‌ای بدون حکم نماند

### کلاس ۱ — هدرها (Low، هر ۳ اسکن)
- «HSTS not enforced» → **طبق طراحی**: HSTS فقط روی HTTPS معتبر است (RFC 6797)؛ کد p2 دقیقاً شرطی است:
  `securityHeaders()` در `server/index.js:829-836` — `if(https) res.setHeader('Strict-Transport-Security', ...)`.
  CSP با nonce به‌ازای هر درخواست + X-Frame-Options DENY + nosniff + Referrer-Policy + Permissions-Policy همه حاضرند.
- «X-XSS-Protection missing» → **پذیرفته‌شده**: این هدر deprecated است؛ مرزِ واقعی XSS در p2 همان CSP+nonce است. یادداشت Low برای مالک: اگر سیاست هدرها خواست، در قرارداد §5.6.1 اضافه شود.

### کلاس ۲ — «Secret/token» و «Stack trace» در بدنهٔ ریشه (High کاذب)
- «AWS Secret Access Key» → **کاذب**: بازرسی بدنهٔ `GET /` با regex `AKIA[0-9A-Z]{16}` = **۰ مطابقت**. آشکارسازِ
  ابزار یک رشتهٔ entropy-بالا در bundle را گرفت و خودش روی `'masked_value'` خطا داد (باگِ جزئی ابزار — غیرمسدودکننده).
- «Stack trace/error details» → **کاذب**: نشانگر واقعی stack (`at Object.`) در بدنه = **۰**؛ ابزار کلمهٔ `stack` (۱۲ بار در کد JS باندل) را مچ کرده.

### کلاس ۳ — mass_assignment و prototype_pollution (High کاذب ×۵)
اثبات با نشانگر یکتا (unique marker) که در هیچ پاسخی بازتاب نمی‌شود:
- `GET /?role=UNIQX7K9M2&is_admin=UNIQX7K9M2` → ۰ تکرار در پاسخ
- `POST /` با JSON `{"role":"UNIQX7K9M2"}` → ۰ تکرار
- `POST /` با form `role=UNIQX7K9M2` → ۰ تکرار
- `GET /api/health?is_admin=UNIQZ4K8&role=UNIQZ4K8` → ۰ تکرار
توضیح: پاسخِ ریشه یک HTML استاتیک ~۱.۵MB است که طبعاً کلمهٔ `admin` (۲۲۳ بار) و `prototype` (۲۶ بار) را در کد JS خود دارد —
آشکارسازِ ابزار «بازتاب» را از «تطابق کلمه» تشخیص نمی‌دهد. متغیر nonceِ CSP باعث می‌شود هیچ دو پاسخی byte-identical نباشند.
مدیریتِ واقعیِ فیلدهای ممتاز در مسیرِ نوشتن، همان `fieldGate` است — اثباتِ پویا در §۴.

### کلاس ۴ — «Public endpoint without authentication» (Critical کاذب)
- `/api/health` پروبِ عمومیِ سلامت است (برای orchestrator) و `/api/public-report` **به‌نام و به‌طراحی عمومی** است (C.3).
- محتوای واقعی `public-report` بررسی شد: فقط دادهٔ تجمیعیِ عمومی (نام/شهر مدرسه، شمارِ دانش‌آموز/معلم/کلاس، جلسات) —
  **بدون هیچ PII**؛ هیچ شماره تلفن/کد ملی/نام فرد نیست؛ `public_goals` فقط با flag نشان داده می‌شود (`server/public-report.js` سرِ فایل).
- پارامترهای جعل‌شده (`?school_id=99&role=superadmin&national_id=1`) هیچ اثری در پاسخ ندارند.

### کلاس ۵ — «API accepts invalid tokens» (High کاذب ×۳ در هر endpoint)
endpointهای عمومی هدرِ Authorization را مصرف نمی‌کنند؛ «پذیرشِ توکنِ نامعتبر» یعنی همان نادیده‌گرفتنِ هدر.
هیچ دادهٔ محافظت‌شده‌ای پشت این مسیرها نیست؛ تستِ واقعیِ session را §۴ پوشش می‌دهد (۵ کدِ دفاعی زنده).

### کلاس ۶ — «Missing rate limiting» (Medium، پذیرفته با یادداشت)
۱۰۰ درخواست متوالی روی دو GET عمومی بدون throttle. کنترلِ rate-limitِ سختِ p2 روی مسیرهای auth است
(auth.js:332-341 و fail-closed در auth.js:400-416)؛ abuse-guard الگویی است نه محدودسنجِ نرخ.
یادداشت مالک: محدودسازیِ نرخِ GETهای عمومیِ سبک در لایهٔ reverse-proxy/پلتفرمِ production (الگوی معمول).

### کلاس ۷ — «Phones exposed» (High، طبق طراحی — PUB-01)
شماره‌های دموی مصنوعی (بازهٔ 0999…، تولیدی از `src/js/02-demo-data.js` با seed قطعی) بخشی از باندلِ کلاینت‌اند چون
کلاینت باید همان دنیا را نشان دهد. PUB-01 در `server/seed.js` صراحتاً هشدار می‌دهد این dataset هرگز نباید
identity-base استقرار واقعی شود. در production دادهٔ واقعی در باندل نیست.

### کلاس ۸ — «/metrics discovered» (Medium، طبق طراحی)
`/metrics` فقط loopback (dev) — گیتِ scrape در `server/index.js:1186-1191`:
production بدون توکن → 404؛ با `PAYESH_METRICS_TOKEN` → مقایسهٔ Bearer زمان-ثابت؛ dev بدون توکن → فقط loopback.
ردِ دسترسی audited است (`metrics_denied`). ابزار از 127.0.0.1 زده — طبعاً 200 گرفته.

### کلاس ۹ — «Unencrypted transmission» (Medium، محیطِ پیلوت)
اسکن روی http://127.0.0.1 است؛ TLS در production در لبهٔ پلتفرم خاتمه می‌یابد. محیطِ پیلوت.

## ۴. پراب‌های پویای authz روی `/api/sync` — پاسِ عمیقِ fieldGate

ابزار DAST خودش به مسیرهای POST محافظت‌شده نمی‌رسد؛ این پراب‌ها دستی (curl) با sessionهای واقعی اجرا شدند:

| پراب | Session | عملیات | پاسخ سرور | کد |
|---|---|---|---|---|
| P4 | بدون session | هر push | رد کل بسته | `no_session` |
| P1 | teacher بدون `by` | report_logs ins | رد کل بسته (مُهر جعل) | `forged_by` |
| P1b | teacher (by=4) | report_logs ins | رد per-op، بسته زنده | **`role_denied`** |
| P2b | manager (by=2) | users upd `role=superadmin` | رد per-op | **`role_escalation`** |
| P3b | manager (by=2) | report_logs ins `school_id=2` | رد کل بسته | **`out_of_scope`** |

یعنی پنج لایهٔ دفاعی متمایز به‌صورت زنده اثبات شد: نشستِ اجباری → صحتِ مُهرِ `by` → مجوزِ نقشِ per-op →
منعِ ارتقای نقش → مرزِ tenant. این همان «پاسِ عمیقِ fieldGate» است که ردیف #49 هدف کرده بود؛ هم‌راستا با
A01-7 FIXED در CI و سوئیت R21 و `assertTenantBoundary` (phase6:150-165، call-site index.js:1430) و پایلوت RLS (#52).

## ۵. آنچه DAST نمی‌دید + پوششِ سمتِ ریپو

DAST بی‌اعتبار با GET/پیلودها نمی‌تواند منطقِ authz/tenant را بشکند؛ پوششِ آن سمت از سوئیت‌های ریپو می‌آید:
- A01 (fieldGate: FIXED-arm سبز، VULN-arm عمداً قرمز = negative proof زنده) — در canonical CI
- پایلوت RLS واقعی (ردیف #52): 14✅/0❌ روی PostgreSQL 16.4
- `assertTenantBoundary` + مهاجرت 030_rls_tenant_isolation.sql
- rate-limit fail-closed (auth.js:400-416) و مُهرهای anti-forge (`forged_by`, sync.js:857)

## ۶. محدودیت‌های ثبت‌شدهٔ ابزار

1. خزنده SPA-aware نیست → از ریشه فقط ۱ URL دید؛ دو اسکنِ هدفمندِ API برای عرضهٔ سطح API اضافه شد.
2. آشکارساز secrets روی `'masked_value'` خطا داد (باگ ابزار) — پس از آن اسکنِ secrets ادامه یافت.
3. نسخهٔ v1.4.0 گزینهٔ `--scope-nl` ندارد (فقط essential flags)؛ قفلِ scope از `scope:` کانفیگ اعمال شد.

## ۷. حکم پایلوت

**۰ یافتهٔ عبورکننده از مرز اعتماد/داده/tenant.** تمام ۳۵ یافتهٔ خام (12+12+11) تریاژ شدند:
کاذب، طبق‌طراحی، یا محیطِ پیلوت — هر کدام با شواهد بالا. baseline در `docs/pilots/` آرشیو شد.
پایلوت بسته می‌شود؛ تکرار دوره‌ای یا گسترش به endpointهای authenticated تصمیمِ مالک است.
