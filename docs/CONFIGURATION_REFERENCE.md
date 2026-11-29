# مرجع پیکربندی — CONFIGURATION_REFERENCE

**وضعیت:** فعال | **نسخه:** ۱.۰.۰ | **مالک سند:** چت ۶ | **تاریخ:** ۲۰۲۶-۰۹-۱۱
**منبع حقیقت:** کد (`server/`، `tools/`) + `infra/` + `.env.example` — پایش مغایرت با `tools/config-audit.js`.

---

## ۱) مقدمه

پایش از دو مسیر پیکربندی می‌شود: **متغیرهای محیطی** (اصل) و **فایل‌های پیکربندی** زیرساخت
(`.env`، کامپوزها، قالب‌های پستگرس/ردیس/رصد). هیچ پیکربندی‌ای در کد سخت نیست مگر
پیش‌فرض‌هایی که در همین سند فهرست شده‌اند.

**اولویت:** متغیر محیطی > مقدار فایل (`.env`/کامپوز) > پیش‌فرض کد.

**چطور پیکربندی را تست کنیم:**
1. `node server/index.js` با `.env` محلی بالا بیاید (`/api/liveness` ⇒ ۲۰۰).
2. گیت‌ها: `node tools/check-authz.js` · `node tests/secret-scan.js` · `node build.js --check`.
3. پیکربندی حساس تولید (کلیدها/رشته‌های اتصال) هرگز در فایل ردیابی‌شده نیاید — فقط `.env` گیت‌ایگنورد.
4. مغایرت سند با کد: `node tools/config-audit.js` (خروجی ۰ = صفر مغایرت).

---

## ۲) متغیرهای محیطی

> ستون «پیش‌فرض» = پیش‌فرض کد؛ اگر `.env.example` مقدار متفاوتی پیشنهاد کند، در توضیح آمده.
> «الزامی» = در آن محیط بدون آن بوت شکست می‌خورد یا رفتار ناامن می‌شود.

### ۲.۱ کاربرد (Application)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_ENV` | رشته | `development` | — | همه | محیط اجرایی: `development`/`staging`/`production` | `production` |
| `NODE_ENV` | رشته | — | — | همه | محیط نود (در تولید با `PAYESH_ENV` هم‌ارزش شود) | `production` |
| `PORT` | عدد | `3000` | — | همه | پورت سرور اچ‌تی‌تی‌پی | `8080` |
| `HOST` | رشته | `0.0.0.0` | — | همه | نشانی اتصال سرور | `0.0.0.0` |
| `PAYESH_ROOT` | مسیر | ریشهٔ ریپو | — | همه | ریشهٔ حل مسیرهای داده/ایستا | `/srv/payesh` |
| `PAYESH_STORE` | مسیر | `server/data/payesh.json` | — | dev | فایل فروشگاه جی‌سان (در حالت دیتابیس فقط بوت‌استرپ) | `server/data/payesh.json` |
| `PAYESH_SYNC_PATH` | مسیر | پیش‌فرض کد | — | همه | مسیر پروندهٔ وضعیت همگام‌سازی | `server/data/sync.json` |
| `PAYESH_SYNC_LOG` | پرچم | روشن | `off` | همه | لاگِ تغییرِ seq-دارِ همگام‌سازی (WP-06): `off` = نوشتنِ سطرهای `sync_change_log` در تراکنشِ persistOpsBatch غیرفعال می‌شود (مسیرِ قدیمیِ undo-log)؛ هر مقدارِ دیگر = روشن | `on` |
| `PAYESH_SHUTDOWN_TIMEOUT_MS` | عدد | پیش‌فرض کد | — | همه | مهلت تخلیهٔ آرام هنگام سیگنال خاتمه | `10000` |
| `PAYESH_TEST_SLOW_MS` | عدد | (بدون مقدار = غیرفعال) | — | فقط-تست | فعال‌سازی `/api/__slow` برای اثبات تخلیه | `3000` |
| `PAYESH_TENANCY_STRICT` | پرچم | خاموش (Legacy) | — | همه | گیتِ تننسی سختگیر (W3، هم‌ترازِ strict anchor موج ۵): `1` = پنهان‌سازیِ تومبستون‌های NULL-tenant در `syncdelta.tombstonesSql` (سمتِ SQL) و فیلترِ `pull.js` (سمتِ JS)؛ پیش‌فرض = سازگاریِ Legacy — سند در `docs/DEPLOY.md` | — |
| `PAYESH_CACHE_ADMIT` | پرچم | خاموش | `on` | همه | گیتِ Admission L2 (M15-CACHE #433): `on` = در مجاورتِ اشباعِ L1 (≥80% سقف) نوشتنِ کلیدِ «سرد» به L2 رد می‌شود؛ کلیدِ خوانده‌شده همیشه پذیرفته؛ metric `payesh_cache_admission_total` | `on` |
| `PAYESH_CACHE_HOTKEY_MIN` | عدد | `50` | — | همه | آستانهٔ hot-key (M15-CACHE): ضربه‌های خوانشِ یک کلید در پنجرهٔ 60s؛ عبور ⇒ یک flag در هر پنجره با metric `payesh_cache_hotkey_hits` | `100` |
| `PAYESH_CACHE_TENANT_L1_BUDGET` | عدد | خودکار = `L1_MAX/8` (کف ۶۴) | — | همه | سهمیهٔ L1 به‌ازای مدرسه/تنننت (M15-CACHE): عبور ⇒ تخلیهٔ قدیمی‌ترینِ همان تنننت؛ metric `payesh_cache_tenant_budget_total` | `256` |

### ۲.۲ پایگاه داده (Database)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `IDOR_DB_NAME` | رشته | `payesh_db_idor` | نه | نام دیتابیس ایزولهٔ فیکسچر تست رگرسیون IDOR (`tools/seed-idor-fixture.js`) |
| `CHROMIUM_PATH` | رشته | خودکار | نه | مسیر باینری Chromium سیستمی برای آزمون‌های دسترسی‌پذیری و PDF در Playwright |
| `DATABASE_URL` | رشته | (خالی = حالت جی‌سان) | در تولید با بک‌اند مشترک | همه | اتصال نوشتاری پستگرس؛ باید با `postgres(ql)://` شروع شود | `postgresql://u:p@host:5432/db` |
| `READ_DATABASE_URL` | رشته | = نوشتاری | — | تولید | کپی فقط‌خواندن برای `loadForRead` | `postgresql://u:p@replica:5432/db` |
| `PG_POOL_MIN` | عدد | `2` | — | همه | کف پول اتصال (`.env.example` پیشنهاد: ۵) | `5` |
| `PG_POOL_MAX` | عدد | `20` | — | همه | سقف پول اتصال (`.env.example` پیشنهاد: ۲۵) | `25` |
| `PG_TIMEOUT_MS` | عدد | `3000` | — | همه | مهلت اتصال (میلی‌ثانیه) | `3000` |
| `PG_TIMEOUT` | عدد | فال‌بکِ `PG_TIMEOUT_MS` | — | همه | نام قدیمی — همان مهلت اتصال | `3000` |
| `READ_POOL_MIN` | عدد | `2` | — | تولید | کف پول فقط‌خواندن | `2` |
| `READ_POOL_MAX` | عدد | `10` | — | تولید | سقف پول فقط‌خواندن | `10` |

### ۲.۳ ردیس (Redis)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `REDIS_URL` | رشته | (خالی) | در تولید (P0-13) | همه | اتصال تکی ردیس: `redis://[:pass]@host:6379/0` | `redis://127.0.0.1:6379/0` |
| `REDIS_SENTINELS` | رشته | (خالی) | — | تولید | فهرست سنتینل‌ها `host:port,...` (با `REDIS_SENTINEL_NAME`) | `s1:26379,s2:26379,s3:26379` |
| `REDIS_SENTINEL_NAME` | رشته | `mymaster` | — | تولید | نام مستر در آرایش سنتینل | `mymaster` |
| `REDIS_SENTINEL_NAT_MAP` | رشته | (خالی) | — | هاست‌سمت (announce-ip hardening) | ترجمهٔ آدرسِ سنتینل-گزارش‌شدهٔ مستر به نشانیِ دست‌رس‌پذیرِ هاست `داخلی:پورت=هاست:پورت,...`. با این متغیر حالت `sentinel-nat` فعال می‌شود: سرور خودش مستر را از سنتینل‌ها می‌پرسد، آدرس را ترجمه و standalone وصل می‌شود و نگهبان ۵ثانیه‌ای جابه‌جایی مستر (فیلاور) را کشف و به مستر تازه وصل می‌کند. جملهٔ خراب = ردِ کل نقشه (fail-closed) | `172.18.0.2:6379=127.0.0.1:16379,172.18.0.3:6379=127.0.0.1:16380` |
| `REDIS_CLUSTER_NODES` | رشته | (خالی) | — | تولید | گره‌های خوشهٔ ردیس (جایگزین تکی/سنتینل) | `n1:7000,n2:7000` |

> در تولید بدون ردیس زنده، سرویس **شکست‌بسته** ۵۰۳ می‌دهد و بوت خارج می‌شود (نگاه کنید §۵).

### ۲.۴ احراز هویت (Auth)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_JWT_SECRET` | رشته | (تولید خودکار در تک‌نمونه) | در تولید با بک‌اند مشترک | همه | کلید اچ‌اس۲۵۶ — حداقل ۳۲ بایت؛ کوتاه‌تر = مرگ بوت (آرسی۹۶ پی۰-۳) | ۶۴ نویسهٔ هگز |
| `PAYESH_JWT_SECRET_PREV` | رشته | (خالی) | — | همه | کلید قبلی برای چرخش نرم — توکن‌های قدیمی تا انقضا معتبرند | ۶۴ نویسهٔ هگز |
| `PAYESH_KEY` | مسیر | `server/data/jwt.key` | — | همه | محل ذخیرهٔ کلید خودتولید (مدل ۰۶۰۰) | `server/data/jwt.key` |
| `PAYESH_OTP_FILE` | مسیر | پیش‌فرض کد | — | همه | فایل وضعیت او‌تی‌پی‌ها | `server/data/otp.json` |
| `PAYESH_DEMO_CODE` | بولی | `0` | — | فقط تست | نمایش کد ورود در پاسخ ای‌پی‌آی — در تولید حتماً `0` | `0` |
| `PAYESH_DEV_OTP_BYPASS` | رشته | `(تنظیم‌نشده)` | — | فقط توسعه | دریچهٔ ورود با کدِ `0000` — **تنها مقدارِ دقیق `1` روشن می‌کند**؛ `NODE_ENV`/`PAYESH_ENV=production` همیشه خاموش (A-02). تنظیم‌نشده = خاموش | — |
| `PAYESH_OTP_PEPPER` | رشته | `(fallback به `PAYESH_JWT_SECRET`)` | — | همه | pepperِ هشِ OTP (N-08) | — |
| `PAYESH_LOGIN_TRIES` | عدد | `5` | — | همه | تلاش‌های ورود پیش از قفل | `5` |
| `PAYESH_LOGIN_PHONE_LIMIT` | عدد | `50` | — | همه | سقف ورود بر شماره در پنجره | `50` |
| `PAYESH_LOGIN_IP_LIMIT` | عدد | `10` | — | همه | سقف ورود بر آی‌پی در پنجره | `10` |

### ۲.۵ امنیت (Security)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_BEHIND_PROXY` | بولی | `0` | — | تولید | سرور پشت پروکسی است (آی‌پی واقعی از سرآیند خوانده شود) | `1` |
| `PAYESH_HTTPS` | بولی | `0` | — | تولید | سرو اچ‌تی‌تی‌پی‌اس مستقیم (با گواهی) | `1` |
| `PAYESH_TLS_CERT` | مسیر | (خالی) | با `PAYESH_HTTPS=1` | تولید | مسیر گواهی | `/etc/ssl/payesh.crt` |
| `PAYESH_TLS_KEY` | مسیر | (خالی) | با `PAYESH_HTTPS=1` | تولید | مسیر کلید خصوصی | `/etc/ssl/payesh.key` |
| `PAYESH_WAF_MODE` | رشته | پیش‌فرض کد | — | تولید | حالت دبلیوای‌اف داخلی (`on`/`off`/…) | `on` |
| `PAYESH_WAF_ALLOW` | رشته | (خالی) | — | تولید | فهرست استثناهای دبلیوای‌اف | `10.0.0.0/8` |
| `PAYESH_AUTHZ_SRC` | مسیر | `authz/` | — | همه | منبع مدل مجوز (`write-perms.json`) | `authz/write-perms.json` |
| `PAYESH_FIELD_ENC_KEYS` | رشته | (خالی) | در تولید با دادهٔ PII | تولید | نقشهٔ کلیدهای رمزنگاری سطح-فیلد AES-256-GCM (M15-09) به شکل `<kid>:<base64-32B>` با کاما جدا — چند کلید هم‌زمان = پشتیبانی چرخش | `v1:<base64-32B>` |
| `PAYESH_FIELD_ENC_KID` | رشته | (اولین کلید نقشه) | — | تولید | شناسهٔ کلیدِ فعال برای رمزکردنِ نوشته‌های تازه (خواندنِ ردیف‌های قدیمی با kid پاکتشان) | `v2` |
| `PAYESH_FIELD_ENC_KEY` | رشته | (خالی) | — | dev | کلید تک‌تنی قدیمی — معادل `PAYESH_FIELD_ENC_KEYS=default:<key>`؛ در تولید از `PAYESH_FIELD_ENC_KEYS` استفاده شود | `<base64-32B>` |
| `PAYESH_BREAKER_FAILURE_THRESHOLD` | عدد | `5` | — | همه | آستانهٔ خطا برای باز شدن کلید مدار هر وابستگی (M15-10) | `3` |
| `PAYESH_BREAKER_RESET_TIMEOUT_MS` | عدد | `30000` | — | همه | مهلت باز ماندن مدار تا پروبِ نیمه‌باز (میلی‌ثانیه) | `10000` |
| `PAYESH_BREAKER_HALF_OPEN_PROBES` | عدد | `1` | — | همه | سقف پروب‌های هم‌زمان در وضعیت نیمه‌باز | `2` |
| `PAYESH_BREAKER_WINDOW_MS` | عدد | `60000` | — | همه | پنجرهٔ لغزان شمارش خطا برای آستانه (میلی‌ثانیه) | `120000` |

### ۲.۶ نرخ‌بندی پیامک و ورود (Rate limit)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_SMS_COOLDOWN_S` | عدد | `60` | — | همه | فاصلهٔ حداقلی دو کد برای یک شماره (`.env.example`: ۶۰) | `60` |
| `PAYESH_SMS_WINDOW_S` | عدد | `900` | — | همه | پنجرهٔ شمارندهٔ نرخ (ثانیه) | `900` |
| `PAYESH_SMS_PHONE_LIMIT` | عدد | `5` | — | همه | سقف کد بر شماره در پنجره | `5` |
| `PAYESH_SMS_IP_LIMIT` | عدد | `10` | — | همه | سقف کد بر آی‌پی در پنجره | `10` |
| `PAYESH_TENANT_API_LIMIT` | عدد | `600` | — | همه | سقف درخواست‌های API بر tenant در پنجرهٔ sliding (A-35؛ بعد از مرز tenant) | `1200` |
| `PAYESH_TENANT_API_WINDOW_S` | عدد | `60` | — | همه | طول پنجرهٔ لغزان tenant-API (ثانیه) | `120` |
| `PAYESH_SMS_DAILY_CAP` | عدد | `20` | — | همه | سقف روزانهٔ کد (`.env.example`: ۱۰) | `20` |
| `PAYESH_SMS_MAX_PER_DAY` | عدد | پیش‌فرض کد | — | همه | سقف روزانهٔ ارسال پیامک (کل) | `1000` |
| `PAYESH_SMS_PROVIDER` | رشته | پیش‌فرض کد | — | تولید | فراهم‌کنندهٔ پیامک | `kavenegar` |
| `PAYESH_SMS_DRY_RUN` | بولی | `0` | — | همه | ثبت بدون ارسال واقعی | `1` |
| `PAYESH_SMS_MOCK_FAIL` | بولی | `0` | — | فقط تست | شبیه‌سازی شکست درگاه | `1` |

### ۲.۷ رصدپذیری و تریسینگ (Observability)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `METRICS_TOKEN` | رشته | (خالی = باز) | در تولید | تولید | توکن اسکراپ `/metrics` (سرآیند `X-Metrics-Token`)
| `LOG_LEVEL` | رشته | `info` | — | همه | حداقل سطح لاگ JSON-lines (A-39): `debug`/`info`/`warn`/`error` | `info` | | ۳۲+ بایت تصادفی |
| `TRACING_ENABLED` | بولی | `1` (در صورت وابستگی) | — | همه | کلید اصلی تریسینگ توزیع‌شده | `1` |
| `TRACING_OTLP_ENDPOINT` | رشته | (خالی) | — | همه | نشانی او‌تی‌ال‌پی اختصاصی تریس | `http://otel:4318` |
| `TRACING_SERVICE_NAME` | رشته | پیش‌فرض کد | — | همه | نام سرویس در تریس‌ها | `payesh` |
| `TRACING_SAMPLE_ALL` | بولی | `0` | — | توسعه | نمونه‌گیری همهٔ درخواست‌ها | `1` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | رشته | (خالی) | — | همه | نشانی عمومی او‌تی‌ال‌پی (استاندارد اوتل) | `http://otel:4318` |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | رشته | (خالی) | — | همه | نشانی اختصاصی تریس (اولویت بالاتر) | `http://otel:4318/v1/traces` |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS` | رشته | (خالی) | — | همه | سرآیندهای اضافی صادرکننده | `auth=token` |
| `OTEL_SERVICE_NAME` | رشته | فال‌بک `TRACING_SERVICE_NAME` | — | همه | نام سرویس (استاندارد اوتل) | `payesh` |
| `OTEL_RESOURCE_ATTRIBUTES` | رشته | (خالی) | — | همه | صفایر منبع | `deployment.environment=prod` |
| `OTEL_TRACES_SAMPLER` | رشته | پیش‌فرض کد | — | همه | الگوریتم نمونه‌گیر | `parentbased_traceidratio` |
| `OTEL_TRACES_SAMPLER_ARG` | رشته | — | — | همه | آرگومان نمونه‌گیر | `0.1` |

> تریسینگ **باز-شکن (fail-open)** است: هر شکست پیکربندی/وابستگی ⇒ غیرفعال شدن بی‌صدا، نه کرش.

### ۲.۸ پشتیبان و بایگانی (Backup/Archive)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_BACKUP_EVERY_HOURS` | عدد | `24` | — | همه | دورهٔ پشتیبان خودکار (ساعت) | `24` |
| `PAYESH_BACKUP_EVERY_MS` | عدد | فال‌بک ساعتی | — | همه | دورهٔ پشتیبان به میلی‌ثانیه (اولویت با این) | `86400000` |
| `BACKUP_RETENTION_DAYS` | عدد | `7` | — | همه | نگه‌داشت پشتیبان‌های ردیس (در `tools/redis-backup.sh`) | `7` |

### ۲.۹ ممیزی و نگهداشت (Audit/Retention)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_AUDIT` | مسیر | `server/data/audit.log` | — | همه | فایل دفتر ممیزی (الحاقی، ۰۶۰۰، ماسک محرمانگی) | `server/data/audit.log` |
| `PAYESH_AUDIT_MAX_EVENTS` | عدد | `1000` | — | همه | رویدادها پیش از چرخش دفتر | `1000` |
| `PAYESH_AUDIT_MAX_BYTES` | عدد | `10485760` | — | همه | سقف حجم دفتر پیش از چرخش | `10485760` |
| `PAYESH_AUDIT_ASYNC` | بولی | پیش‌فرض کد | — | همه | نوشتن ناهمگام ممیزی | `1` |

### ۲.۱۰ کارگر و کش داخلی (Worker/Cache)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `PAYESH_WORKER_INTERVAL_MS` | عدد | پیش‌فرض کد | — | همه | دورهٔ رشتهٔ کار سنگین (پرسیست/بکاپ) | `2000` |
| `PAYESH_WORKER_TIMEOUT_MS` | عدد | پیش‌فرض کد | — | همه | مهلت هر دور کارگر | `30000` |
| `PAYESH_WORKER_MAX_RETRIES` | عدد | پیش‌فرض کد | — | همه | تلاش مجدد کارگر پیش از فال‌بک سنکرون | `3` |
| `PAYESH_CACHE_L1_MAX` | عدد | پیش‌فرض کد | — | همه | سقف کش سطح-یک استاتیک | `1000` |
| `PAYESH_L1_MAX_ENTRIES` | عدد | پیش‌فرض کد | — | همه | سقف ورودی‌های کش سطح-یک (نام قدیمی) | `1000` |
| `PAYESH_ENUM_WARN` | عدد | پیش‌فرض کد | — | همه | آستانهٔ هشدار نگهبان شمارش | — |
| `PAYESH_ENUM_SLOW1` | عدد | پیش‌فرض کد | — | همه | آستانهٔ کُندی ۱ نگهبان | — |
| `PAYESH_ENUM_SLOW2` | عدد | پیش‌فرض کد | — | همه | آستانهٔ کُندی ۲ نگهبان | — |
| `PAYESH_ENUM_REVOKE` | عدد | پیش‌فرض کد | — | همه | آستانهٔ ابطال نگهبان | — |

### ۲.۱۲ متغیرهای اسکریپت‌های عملیاتی (`tools/*.sh` — پیش‌فرض‌دار و بازنویسی‌پذیر)

| نام | پیش‌فرض | ابزار | توضیح |
|---|---|---|---|
| `BACKUP_DIR` | `/var/backups/payesh-redis` | `tools/redis-backup.sh` | مقصد پشتیبان ردیس |
| `BACKUP_LOCK` | پیش‌فرض اسکریپت | `tools/redis-backup.sh` | فایل قفل اجرای هم‌زمان |
| `BACKUP_S3` | (خالی = غیرفعال) | `tools/redis-backup.sh` | بارگذاری پشتیبان به اس۳ |
| `BACKUP_RETENTION_DAYS` | `7` | `tools/redis-backup.sh` | نگه‌داشت روزانهٔ پشتیبان‌ها |
| `REDIS_HOST` · `REDIS_PORT` · `REDIS_DIR` | `127.0.0.1`/`6379`/مسیر محلی | پشتیبان/بررسی ردیس | هدف عملیات ردیس |
| `REDIS_CLI` · `REDIS_CLI_TIMEOUT` | مسیر یاب/پیش‌فرض | اسکریپت‌های ردیس | کلاینت و مهلت آن |
| `MASTER_NAME` · `SENTINELS` | `mymaster`/`127.0.0.1:26379,...` | `tools/failover-redis.sh` | آرایش سنتینل برای فیلاور |
| `OLD_PGHOST` · `OLD_PGPORT` | `127.0.0.1`/`5432` | `tools/failover-postgres.sh` | اصلی قدیم هنگام فیلاور |
| `MAX_LAG_BYTES` | `67108864` | `tools/failover-postgres.sh` | سقف تأخیر کپی پیش از برش (۶۴ مگابایت) |
| `COMPOSE_F` | (خالی) | `tools/failover-postgres.sh` | مسیر کامپوز سفارشی |
| `PGBOUNCER_SERVICE` · `PGBOUNCER_INI` · `PGBOUNCER_HOST` · `PGBOUNCER_PORT` · `PGBOUNCER_ADMIN_USER` · `PGBOUNCER_ADMIN_PASSWORD` | `pgbouncer`/`/etc/pgbouncer/pgbouncer.ini`/`127.0.0.1`/`6432` | `tools/failover-postgres.sh` | بازمسیردهی و بارگذاری مجدد پی‌جی‌بونسر پس از فیلاور |
| `PGHOST` · `PGPORT` · `PGUSER` · `PGDATABASE` | کتابخانهٔ پی‌جی | اسکریپت‌های دیتابیس | اتصال استاندارد پستگرس |
| `PBR_BIN` · `PBR_EXEC` · `PBR_STANZA` · `PBR_PORT` · `PBR_DEST_ROOT` · `PBR_READY_ATTEMPTS` | پیش‌فرض اسکریپت | `tools/pitr-restore.sh` | پارامترهای بازیابی نقطه‌ای پی‌جی‌بک‌رست |
| `S13_PG_WAIT_MS` · `S13_PG_INTERVAL_MS` | `90000`/`1000` | `tests/server13.js` · `tests/helpers/live-db-readiness.js` | بودجه و گامِ دروازهٔ آمادگیِ PostgreSQL پیش ازِ اسناریوهای production سوئیتِ TLS (کرانه‌دار و fail-closed — `CI-FLAKE-01`؛ صفر = یک تلاش) |
| `S13_BASE_TIMEOUT_MS` · `S13_CHILD_TIMEOUT_MS` | `300000` | `tests/server13-mutations.js` | مهلتِ اجرایِ خطِ پایه و فرزندِ جهش‌دیده در هارنسِ جهش (قرمزی ⇒ سوئیت قرمز، بدونِ کرشِ بی‌حکم) |
| `DAST_ENV` · `DAST_PORT` · `DAST_REDIS_URL` | `development`/پیش‌فرض | `tools/dast-live.sh` | هدف تست نفوذ زنده (پی۰ #۶) |
| `DAST_HOST` | `127.0.0.1` | `tools/dast-live.sh` | هاستِ شنوندهٔ سرورِ هدفِ DAST؛ روی لینوکس (CI) دست‌نخورده، فقط در دریلِ ویندوزی `0.0.0.0` تا کانتینرِ ZAP از طریق `host.docker.internal` به میزبان برسد (`M15-12-SIM`، فاز ابزار) |
| `OUT_DIR` | `out/dast-live` | `tools/dast-live.sh` | خروجی اسکن دی‌ای‌اس‌تی (گیت‌ایگنورد) |
| `ZAP_BIN` · `ZAP_IMAGE` | (خالی = جست‌وجوی خودکار) | `tools/dast-live.sh` | مکان یاب زپ |
| `ARENA_NAME` | (خالی = پیش‌فرض) | `tools/collision-detector.js` | شناسه محیط آرنا در ردیابی تداخلات موازی |

> `TARGET`/`NEW`/`BAD` در اسکریپت‌ها محلی‌اند و ورودی محیطی نیستند (در ابزار ممیزی مستثنا شده‌اند).

### ۲.۱۱ فقط-زیرساخت (در کد خوانده نمی‌شوند — کامپوزها/قالب‌ها)

| نام | نوع | پیش‌فرض | الزامی | محیط | توضیح | مثال |
|---|---|---|---|---|---|---|
| `POSTGRES_USER` · `POSTGRES_PASSWORD` | رشته | — | در اچ‌ای | تولید | حساب اصلی پستگرس (`infra/postgres/env.ha.example`) | — |
| `PGPASSWORD` | رشته | — | در اچ‌ای | تولید | گذرواژهٔ اتصال اسکریپت‌های پستگرس | — |
| `PGHA_PASSWORD` · `PGHA_SUPERUSER` | رشته | — | در اچ‌ای | تولید | حساب سوپریوزر اچ‌ای | — |
| `PGHA_REPLICATION_PASSWORD` · `REPLICATION_PASSWORD` · `PGHA_PGBOUNCER_PASSWORD` · `PGBOUNCER_PASSWORD` | رشته | — | در اچ‌ای | تولید | گذرواژهٔ کپی‌برداری و نقش احراز پی‌جی‌بونسر | — |
| `PGHA_S3_KEY` · `PGHA_S3_SECRET` | رشته | — | با اس۳ | تولید | اعتبار اس۳ برای پشتیبان پی‌جی | — |
| `PB_REPO_S3_BUCKET` · `PB_REPO_S3_ENDPOINT` · `PB_REPO_S3_REGION` · `PB_REPO_S3_VERIFY_TLS` | رشته | — | با پی‌جی‌بک‌رست | تولید | مخزن اس۳ پشتیبان | — |
| `PGBACKREST_REPO1_S3_KEY` · `PGBACKREST_REPO1_S3_KEY_SECRET` | رشته | — | با پی‌جی‌بک‌رست | تولید | کلیدهای مخزن پشتیبان | — |
| `REDIS_PASSWORD` | رشته | — | در اچ‌ای | تولید | گذرواژهٔ ردیس (قالب‌های `infra/redis/`) | — |
| `REDIS_TLS` | `1`/`true` | (خالی) | در اچ‌ای | تولید | فعال‌سازی TLS برای هر سه حالت اتصال ردیس (sentinel شامل کانال سنتینل، cluster، standalone) — M15-07؛ بدون پرچم = رفتار قبلی | `1` |
| `REDIS_TLS_CA` | مسیر | (خالی) | با `REDIS_TLS` | تولید | مسیر گواهی CA برای اعتبارسنجی سرور ردیس؛ مسیر ناموجود نادیده گرفته می‌شود و در اتصال fail-closed می‌شود | `/etc/payesh/redis-ca.crt` |
| `GRAFANA_USER` · `GRAFANA_PASSWORD` | رشته | `admin`/(خالی) | در رصد | تولید | ورود گرافانا (`env.observability.example`) | — |
| `GF_SECURITY_ADMIN_USER` · `GF_SECURITY_ADMIN_PASSWORD` | رشته | — | در رصد | تولید | متغیرهای رسمی ایمج گرافانا | — |
| `PAYESH_LOG_DIR` | مسیر | (خالی) | در رصد | تولید | دایرکتوری لاگ برای پرومتیل | `/var/log/payesh` |
| `MINIO_ROOT_USER` · `MINIO_ROOT_PASSWORD` | رشته | — | با مینیو | تولید | حساب آبجکت‌استور | — |
| `ELASTIC_PASSWORD` · `ES_JAVA_OPTS` | رشته | — | با الاستیک | تولید | الاستیک‌سرچ (در صورت فعال‌سازی) | — |
| `STANDBY_BOOTSTRAP` | بولی | — | در اچ‌ای | تولید | حالت بوت استندبای | `1` |

---


### ۲.۷ متغیرهای استخراج‌شده از کد — ممیزیِ خودکار (چت ۶)

> ردیف‌های افزوده‌شده با ممیزیِ خودکار؛ محلِ مصرف از جست‌وجوی واقعی در مخزن استخراج شده است.

| نام | دسته | محلِ مصرف (شاهد) | توضیح |
|---|---|---|---|
| `PAYESH_AUDIT_MAX_QUEUE` | Application | `server/audit.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_BACKUP_KEY` | Application | `server/dr.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_BACKUP_OFFSITE_DIR` | Application | `server/dr.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_BASE_URL` | Application | `tools/capacity-saturation-probe.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_CURSOR_SECRET` | Application | `server/cursor.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_CURSOR_TTL_S` | Application | `server/cursor.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DATA_DIR` | Application | `server/metrics.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DB_SLOW_MS` | Application | `server/db.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DELTA_COMPRESS_MIN_BYTES` | Application | `server/compress.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DELTA_MAX_AGE_DAYS` | Application | `server/pull.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DR_RPO_S` | Application | `server/dr.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DR_RTO_MS` | Application | `server/dr.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_DR_RTO_S` | Application | `server/dr.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_METRICS_INTERVAL_MS` | Application | `server/metrics.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_METRICS_KEYS` | Application | `tools/redis-metrics.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_METRICS_MAX_SERIES` | Application | `server/metrics.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_METRICS_TOKEN` | Application | `server/index.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PARTITIONED_TABLES` | Application | `server/db.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PG_DSN` | Application | `tools/capacity-saturation-probe.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PG_HYDRATE_LIMIT` | Application | `server/db.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PG_HYDRATE_SKIP` | Application | `server/db.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PG_MIRROR_GROWTH_CAP` | Application | `server/sync.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PG_MIRROR_PRUNE_SAFE` | Application | `server/sync.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PROBE_TOKEN` | Application | `tools/capacity-saturation-probe.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PULL_MAX_BYTES` | Application | `server/pull.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_PULL_MAX_ROWS` | Application | `server/pull.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_REDIS_URL` | Application | `tools/capacity-saturation-probe.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_REGION` | Application | `server/cursor.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_RESOLVED_CONFLICTS_MAX` | Application | `server/conflicts.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_RUNTIME_ALERT_WEBHOOK` | Application | `server/abuse-guard.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_SYNC_OPS_PER_MIN` | Application | `server/sync.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_UID_DEDUP_MAX` | Application | `server/sync.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PAYESH_UID_DEDUP_TTL_MS` | Application | `server/sync.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PGDRILL_DB` | Postgres/HA/Drill | `tools/wal-drill/setup-pg.sh` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PGDRILL_PORT` | Postgres/HA/Drill | `tools/wal-drill/setup-pg.sh` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PGDRILL_REPO` | Postgres/HA/Drill | `tools/wal-drill/setup-pg.sh` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PGDRILL_ROOT` | Postgres/HA/Drill | `tools/wal-drill/setup-pg.sh` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PGDRILL_USER` | Postgres/HA/Drill | `tools/wal-drill/setup-pg.sh` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PGDRILL_WAL_MB` | Postgres/HA/Drill | `tools/wal-drill/setup-pg.sh` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PG_LIVE_PG` | Postgres/HA/Drill | `tools/seed-relational-small.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PG_SEED_FRESH` | Postgres/HA/Drill | `tools/seed-relational-small.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `PG_SEED_MANIFEST` | Postgres/HA/Drill | `tools/seed-relational-small.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `WAVE23_ACADEMIC_DB` | تست/بار | `tools/bench-reports-academic.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `WAVE23_BENCH_DB` | تست/بار | `tools/bench-reports-attendance.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `WAVE23_CONC` | تست/بار | `tools/bench-reports-concurrency.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `WAVE23_GRADES` | تست/بار | `tools/bench-reports-concurrency.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `WAVE23_ROWS` | تست/بار | `tools/bench-reports-academic.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |
| `ALLOW_MEMORY_FALLBACK` | سایر | `server/db.js` | متغیرِ محیطی خوانده‌شده از کد؛ معنا توسط مالکِ دسته تکمیل شود |

| `A04_N` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `B01_MUTATE` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `CACHE_DURABLE_VULN` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `COUCOU_API_KEY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `E4_ALERTMANAGER_URL` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | نشانی سرویس Alertmanager در دامنهٔ شکست مستقل E4 |
| `E4_BACKUP_REPO_REGION` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | ناحیهٔ جغرافیایی مخزن پشتیبان خارج‌ازسایت pgBackRest در ممیزی E4 |
| `E4_CONFIRM_ISOLATED_STAGING` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | قفل ایمنی اجباری (`1`) برای تأیید اجرای آزمون عملیاتی E4 صرفاً روی محیط ایزولهٔ غیرتولیدی |
| `E4_EXPECTED_CATALOG_SHA256` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | هش SHA-256 مورد انتظار دفترچهٔ ۲۶ مهاجرت پس از بازیابی PITR در E4 |
| `E4_MAX_REPL_LAG_BYTES` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | سقف مجاز تأخیر replication بایت در ممیزی PostgreSQL چندمیزبانهٔ E4 |
| `E4_MTTA_MAX_MS` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | سقف مجاز MTTA تأیید انسانی کشیک در ممیزی زنجیرهٔ هشدار E4 (میلی‌ثانیه) |
| `E4_MTTR_MAX_MS` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | سقف مجاز MTTR بازیابی سرویس در ممیزی زنجیرهٔ هشدار E4 (میلی‌ثانیه) |
| `E4_OBSERVABILITY_BEARER_TOKEN` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | توکن احراز هویت خواندنی Prometheus/Alertmanager در ممیزی E4 |
| `E4_ONCALL_INCIDENT_JSON` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | مسیر رکورد JSON زمان‌بندی‌شدهٔ تمرین هشدار، تأیید انسانی کشیک، ران‌بوک و بازیابی در E4 |
| `E4_PGBACKREST_MAX_BACKUP_AGE_SEC` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | حداکثر سن مجاز آخرین پشتیبان کامل pgBackRest در ممیزی E4 (ثانیه) |
| `E4_PGBACKREST_STANZA` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | نام stanza در ممیزی پشتیبان خارج‌ازسایت pgBackRest برای E4 |
| `E4_PGBOUNCER_ADMIN_DSN` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | رشتهٔ اتصال مدیریتی PgBouncer برای بررسی وضعیت استخرها در E4 |
| `E4_PGBOUNCER_DSN` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | رشتهٔ اتصال کلاینت PgBouncer برای راستی‌آزمایی مسیر نوشتن در E4 |
| `E4_PGBOUNCER_EVIDENCE_JSON` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | مسیر خروجی JSON زمان‌سنجی بازمسیردهی PgBouncer در تمرین فیلاور چندمیزبانهٔ E4 |
| `E4_PGBOUNCER_RTO_MAX_MS` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | سقف مجاز RTO بازمسیردهی PgBouncer پس از فیلاور در E4 (میلی‌ثانیه) |
| `E4_PG_PRIMARY_DSN` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | رشتهٔ اتصال خواندنی نود Primary پستگرس چندمیزبانه در ممیزی E4 |
| `E4_PG_STANDBY_DSN` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | رشتهٔ اتصال خواندنی نود Standby پستگرس چندمیزبانه در ممیزی E4 |
| `E4_PITR_RESTORED_DSN` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | رشتهٔ اتصال نمونهٔ ایزولهٔ بازیابی‌شدهٔ PITR در میزبان مجزا برای E4 |
| `E4_PITR_TARGET_UTC` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | برچسب زمانی هدف PITR (UTC ISO-8601) در ممیزی E4 |
| `E4_PRIMARY_REGION` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | ناحیهٔ جغرافیایی میزبان Primary پستگرس برای کنترل جداسازی ناحیه با پشتیبان E4 |
| `E4_PROMETHEUS_URL` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | نشانی سرویس Prometheus در دامنهٔ شکست مستقل E4 |
| `E4_REDIS_MASTER_NAME` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | نام کلاستر Master در Redis Sentinel چندمیزبانه برای ممیزی E4 |
| `E4_REDIS_PASSWORD` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | گذرواژهٔ احراز هویت Redis Master در ممیزی E4 (حذف‌شده در خروجی) |
| `E4_REDIS_SENTINEL_ENDPOINTS` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | فهرست جداشده با ویرگول از حداقل ۳ نقطهٔ اتصال Redis Sentinel روی میزبان‌های مجزا در E4 |
| `E4_REQUIRE_PASS` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | در صورت مقدار `1` وضعیت BLOCKED نیز با کد خروج غیرصفر (۱) مردود می‌شود |
| `E4_SENTINEL_PASSWORD` | ابزار/تست/اجرا | `tools/m15-01-e4-verify.js` | گذرواژهٔ احراز هویت نودهای Redis Sentinel در ممیزی E4 (حذف‌شده در خروجی) |
| `FT_METRIC_V2_PATH` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GATE_REQUIRE_CLEAN` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GATE_REQUIRE_REMOTE_MATCH` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GH_TOKEN` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_ACTIONS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_API_URL` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_EVENT_NAME` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_OUTPUT` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_REF` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_REPOSITORY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_RUN_ATTEMPT` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_RUN_ID` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_SHA` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_STEP_SUMMARY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `GITHUB_TOKEN` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `HERMES_AGENT_LABEL` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `HERMES_CUSTOM_ATRIA_DAWN_PREVIEW_API_KEY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `HISTORICAL_ATTEMPT1_IDS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `HISTORICAL_EXPECTED_SHA` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `HISTORICAL_RUN_ID` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `I` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_ALERT_EVENTS_FILE` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_ARTIFACT_PATH` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_CI_SEED_PROFILE` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_CLEANUP_STATUS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_DR_CLEANUP_STATUS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_DR_COMMAND_LOG` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_DR_EXIT_STATUS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_DR_SOURCE_SHA` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_EVIDENCE_RUN` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_LOAD_RESULT_FILE` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_LOAD_SPEC_FILE` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_REDIS_CONTAINER` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_ROUTE_CONCURRENCY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_ROUTE_SECONDS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_RUNTIME_ALLOW_CI` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_RUN_KEY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `M15_SOURCE_SHA` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `N36_CAP_BURST` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `N36_CAP_N` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `N36_TEST_DATABASE_URL` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `NODE_PATH` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_ALLOW_DEV_MEMORY_AUTHORITY` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_ANALYTICS_FIXED_NOW` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_CACHE_REPLICATE_BATCH` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_FORCE_HYDRATION` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_OUTBOX_LEASE_SECONDS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_OUTBOX_RETENTION_SECONDS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_PG_KEEPALIVE` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_PROBE_HOST_ALLOWLIST` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_REDIS_COMMAND_TIMEOUT_MS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_SEED_OUT_ROOT` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_SIMULATION_HEADERS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_STRICT_BASE_VERSION` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_STRICT_CSRF` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PAYESH_STRICT_OCC` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PEES_STORE_DIR` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `PGURL` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `REPL` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `RUNNER_ARCH` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `RUNNER_OS` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `RUNNER_TEMP` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `TMPDIR` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `TRUSTED_PROXIES` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `USER` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |
| `X` | ابزار/تست/اجرا | `server/* · tools/*` | متغیر محیطی خوانده‌شده در کد یا ابزارهای CI/ممیزی |

## ۳) فایل‌های پیکربندی

| فایل | نقش | مرجع |
|---|---|---|
| `.env.example` | الگوی متغیرهای محیطی (کپی به `.env` گیت‌ایگنورد) | همین سند §۲ |
| `infra/postgres/docker-compose.ha.yml` + `env.ha.example` | استک اچ‌ای پستگرس (اصلی/آماده/پولر/پشتیبان‌گیر) | ران‌بوک §۲ |
| `infra/postgres/pgbouncer/pgbouncer.ini` | پولر اتصال | ران‌بوک §۲ |
| `infra/postgres/pgbackrest.conf.template` · `recovery.conf.template` | قالب پشتیبان/بازیابی | ران‌بوک فیلاور |
| `infra/postgres/entrypoints/*.sh` | اسکریپت‌های بوت اصلی/استندبای | — |
| `infra/redis/docker-compose.sentinel.yml` + `sentinel.conf.template` | آرایش سنتینل | ران‌بوک §۲ |
| `infra/observability/` | پرومتئوس، آلرت‌منیجر، گرافانا، لوکی، پرومتیل، اوتل‌کالکتور + `alert-rules.yml` + `env.observability.example` | `OBSERVABILITY_DEPLOYMENT.md` |
| `infra/tracing/` | جیگر (توسعه/تولید) + اوتل‌کالکتور | ران‌بوک تریسینگ |
| `nginx/nginx.conf` | لبه: روت فقط `/api/` و فایل استاتیک، دبلیوای‌اف، محدودیت نرخ | `DEPLOYMENT_GUIDE.md` |

---

## ۴) قواعد اعتبارسنجی

| قاعده | مرجع در کد |
|---|---|
| `PAYESH_JWT_SECRET` ≥ ۳۲ بایت — کوتاه‌تر = مرگ بوت با پیام چرخش | `server/index.js` (آرسی۹۶ پی۰-۳) |
| تولید + بک‌اند مشترک بدون `PAYESH_JWT_SECRET` = مرگ بوت (کلید باید بین نمونه‌ها مشترک باشد) | `server/index.js` (پی۰#۲) |
| تولید بدون ردیس زنده = مرگ بوت/۵۰۳ شکست‌بسته | `server/index.js` (پی۰-۱۳) |
| `DATABASE_URL` باید با `postgres(ql)://` شروع شود؛ وگرنه اتصال نامعتبر | `server/db.js` |
| پارامترهای عددی با `_lim()`/`parseInt()` محدود به بازه می‌شوند | `server/ratelimit.js` و دوستان |
| کلید خودتولید با حالت `0600` نوشته می‌شود | `server/index.js` |
| رازها هرگز در فایل ردیابی‌شده نمی‌آیند (گیت `tests/secret-scan.js`) | گیت پیش از کامیت |

---

## ۵) حالت‌های شکست

| متغیر | اگر نباشد | اگر اشتباه باشد |
|---|---|---|
| `PAYESH_JWT_SECRET` (تولید + بک‌اند مشترک) | **بوت خارج می‌شود (۱)** — کلید خودتولیدِ هر نمونه جلسات چندنمونه‌ای را ساکت می‌شکند | کلید < ۳۲ بایت ⇒ **خروج ۱** با پیام چرخش |
| `REDIS_URL` (تولید) | آمادگی ردیس شکست ⇒ **خروج ۱** (پی۰-۱۳) | نشانی بد ⇒ کرش اتصال ⇒ رفتار مشابه |
| `DATABASE_URL` (تولید) | فال‌بک به فروشگاه جی‌سان — در تولید ممنوع است | اسکیمای اشتباه ⇒ شکست اتصال + هشدار بوت |
| `PAYESH_STORE` | نبود فایل بدون `DATABASE_URL` ⇒ **خروج ۱** با راهنمای `node server/seed.js` | مسیر غیرقابل‌نوشتن ⇒ کرش پرسیست |
| `METRICS_TOKEN` | `/metrics` بدون توکن باز می‌ماند (در تولید ناامن) | توکن اشتباه سمت اسکراپر ⇒ ۴۰۱ مداوم |
| `PAYESH_DEMO_CODE=1` در تولید | — | کد ورود در پاسخ لو می‌رود — حادثهٔ امنیتی |
| `PAYESH_DEV_OTP_BYPASS` در تولید | تنظیم‌نشده = درست (دریچه بسته) | `=1` روی یک استقرارِ غیر-production ⇒ ورود با کدِ `0000` باز می‌شود (A-02) |
| `PAYESH_TLS_*` با `PAYESH_HTTPS=1` | بوت اچ‌تی‌تی‌پی‌اس شکست می‌خورد | گواهی نامعتبر ⇒ خطای تی‌ال‌اس کلاینت‌ها |
| `PAYESH_TEST_SLOW_MS` | مسیر `__slow` غیرفعال (وضعیت درست تولید) | مقدار تصادفی ⇒ تأخیر ساختگی در تست |

---

## ۶) پیکربندی هر محیط

**توسعه (Development):**
- `PAYESH_ENV=development` · `PAYESH_DEMO_CODE=1` (مجاز) · فروشگاه جی‌سان کافی است.
- `TRACING_SAMPLE_ALL=1` برای دیدن همهٔ تریس‌ها · `PAYESH_SMS_DRY_RUN=1`.

**استیجینگ (Staging):**
- `PAYESH_ENV=staging` + همهٔ الزامات تولید به‌جز دامنه/اینماد.
- بک‌اند مشترک (پستگرس + ردیس) + `PAYESH_JWT_SECRET` مشترک + `METRICS_TOKEN`.
- مانورهای بازیابی و آزمون بار این‌جا اجرا می‌شوند (مانع باز: استیجینگ واقعی برپا نیست).

**تولید (Production):**
- `PAYESH_ENV=production` + `NODE_ENV=production`.
- الزامی: `PAYESH_JWT_SECRET` (≥۳۲ بایت، مشترک) · `REDIS_URL` (یا سنتینل/خوشه) · `DATABASE_URL` · `METRICS_TOKEN`.
- `PAYESH_DEMO_CODE=0` · `PAYESH_BEHIND_PROXY=1` · `PAYESH_HTTPS=1` + گواهی‌ها.
- `PAYESH_TEST_SLOW_MS` تنظیم نشود · ریت‌لیمیت‌ها با مقادیر §۲.۶.

---

## ۷) چرخش پیکربندی (Rotation)

- **`PAYESH_JWT_SECRET`:** چرخش نرم با دو کلید — مقدار تازه در `PAYESH_JWT_SECRET`، کلید فعلی در
  `PAYESH_JWT_SECRET_PREV`. توکن‌های صادرشده با کلید قبلی تا پایان عمرشان معتبرند؛ پس از یک
  دورهٔ کامل نشست، `_PREV` خالی می‌شود. مرجع کامل: `docs/SECRETS_MANAGEMENT.md`.
- **`DATABASE_URL`:** چرخش با سوئیچ دی‌ان‌اس/بالانسر به نسخهٔ تازه + نگه‌داشتن کپی قدیم تا پنجرهٔ
  پایداری؛ اعتبار حساب‌ها از `infra/postgres/env.ha.example` مدیریت می‌شود (نه در این ریپو).
- **`METRICS_TOKEN` و `REDIS_PASSWORD`:** تغییر هم‌زمان در اسکراپر/کلاینت‌ها و سرویس؛ تست اتصال پیش از برش.
- **قاعدهٔ کلی:** هیچ چرخشی بدون ثبت در دفتر ممیزی (`PAYESH_AUDIT`) و ورودی `HANDOFF.md`.

---

## ۸) مسیر ممیزی تغییرات (Audit Trail)

- **چه کسی:** فقط مسئول عملیات (سوپرادمین) یا نشست کاری با ابلاغ مکتوب؛ تغییر پیکربندی تولید
  بدون ابلاغ ممنوع است.
- **کجا ثبت می‌شود:** دفتر ممیزی سامانه (رویدادهای حساس) + ورودی `HANDOFF.md` + کامیت تغییر
  فایل‌های `infra/` و `.env.example` در گیت.
- **فرآیند تولید:** ۱) درخواست + تأیید ناظر ۲) تغییر در استیجینگ و تست گیت‌ها ۳) برش تولید با
  پنجرهٔ اعلام‌شده ۴) پایش ۲۴ساعته ۵) ثبت نتیجه در `HANDOFF.md`.
- **راستی‌آزمایی:** `node tools/config-audit.js` (مغایرت کد/سند) + `node tests/secret-scan.js`
  (نبود راز در ریپو).

---

## ۹) اشتباه‌های رایج

1. **کلید جی‌دابلیوتی ضعیف (< ۲۵۶ بیت):** بوت را می‌کُشد — از تاریخچهٔ آرسی۹۶؛ کلید را با
   `openssl rand -hex 32` بسازید، نه دستی.
2. **کلید خودتولید در چندنمونه‌ای:** هر نمونه کلید خودش را می‌سازد و جلسات بین نمونه‌ها ساکت
   می‌شکنند — نگهبان پی۰#۲ این را در استارت می‌گیرد، ولی فقط اگر بک‌اند مشترک تعریف شده باشد.
3. **`PAYESH_DEMO_CODE=1` در تولید:** کد ورود در پاسخ ای‌پی‌آی دیده می‌شود — حادثهٔ امنیتی.
4. **فال‌بک حافظه‌ای برای وضعیت حیاتی:** ممنوعیت تیمی — تولید بدون ردیس باید شکست بخورد، نه
   ادامه با حافظهٔ محلی (پی۰-۱۳).
5. **کپی `.env` به فایل ردیابی‌شده:** اسکن راز در گیت جلوی آن را می‌گیرد، ولی پیش‌فرض را
   جدی بگیرید — راز فقط در `.env` گیت‌ایگنورد یا مدیر راز.
6. **پیش‌فرض‌های `.env.example` را با پیش‌فرض کد اشتباه نگیرید:** مثلاً سقف روزانهٔ کد در کد ۲۰
   است ولی نمونه ۱۰ پیشنهاد می‌دهد — مرجع نهایی کد است.
7. **تغییر هم‌زمان نکردن جفت‌ها:** `PAYESH_HTTPS=1` بدون گواهی، یا `REDIS_SENTINELS` بدون
   `REDIS_SENTINEL_NAME` صحیح.

---

## ۱۰) اقلام باز

- متغیرهای بدون اعتبارسنجی اختصاصی: بیشتر آستانه‌های `PAYESH_ENUM_*` و کارگر فقط عددی‌بودن‌شان
  بررسی می‌شود — بازهٔ معنادار ندارند (ثبت برای موج بعد).
- پارامترهای نرخ‌بندی عمومی ای‌پی‌آی (غیر پیامک) هنوز در کد ثابت‌اند (`RATE_LIMIT` داخلی دبلیوای‌اف)
  و متغیر محیطی ندارند — شکاف شناخته‌شده.
- هیچ متغیری برای «حداقل نسخهٔ کلاینت» یا «هاست عمومی» وجود ندارد — در صورت نیاز موج‌های بعد
  اضافه می‌شود (با بامپ ای‌پی‌آی/پیکربندی).
- استیجینگ واقعی برپا نیست — پیکربندی §۶ استیجینگ روی کاغذ تأیید شده است.
- `PAYESH_SMS_API_KEY` برای اتصال واقعی درگاه پیامک لازم خواهد شد — پس از انتخاب درگاه
  (تصمیم کارفرما) تعریف و این سند بامپ می‌شود.

---

## ارجاع‌ها

- `docs/SECRETS_MANAGEMENT.md` — چرخهٔ عمر رازها و چرخش
- `docs/DEPLOYMENT_GUIDE.md` — ترتیب استقرار و نقش پیکربندی در هر گام
- `docs/OPERATIONAL_HANDOVER.md` — مسئولیت‌های عملیاتی تغییر پیکربندی
- `docs/PRODUCTION_RUNBOOK.md` — ران‌بوک‌های اجرایی استک‌ها
- `docs/API_REFERENCE.md` — endpoint `/metrics` و توکن آن
- `tools/config-audit.js` — پایش مغایرت کد و این سند
