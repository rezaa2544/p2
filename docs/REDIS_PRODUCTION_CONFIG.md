# Redis Production Configuration — استقرارِ مدیریت‌شده (Wave 6)

**تاریخِ اثبات: 2026-11-29** — این سند «پیکربندیِ زندهٔ مستند» است: هر خطِ آن
روی خوشهٔ واقعیِ همین مخزن اجرا و وارسی شده (نه سندِ انتزاعی). گِردِ بازِ
موج ۶ در `ROADMAP_MASTER_EXECUTION_SCHEDULE.md` §1.2 («باز: استقرار Redis
مدیریت‌شده») با همین سند + شواهدِ failover واقعی بسته می‌شود.

## ۱. توپولوژیِ مرجع (Master/Replica + Sentinel ×3)

| نقش | نشانی | پیکربندیِ کلیدی |
|---|---|---|
| Redis Master | `127.0.0.1:16380` | `--requirepass`/`--masterauth` (رمز ۶۴+ کاراکتری) · `--save ''` · `--appendonly no`¹ |
| Redis Replica | `127.0.0.1:16379` | `--replicaof 127.0.0.1 16380` · همان `requirepass/masterauth` |
| Sentinel ×3 | `:26379 · :26380 · :26381` | quorum=2 · `down-after-milliseconds=3000` · `failover-timeout=15000` |

¹ رویهٔ ماندگاری در استقرارِ تولید: AOF با `appendonly yes` + `appendfsync
everysec` و snapshot‌های RDB زمان‌بندی‌شده روی volume مجزا؛ در محیطِ آزمونِ
این اثبات، دوام را PostgreSQL (SSoT) و outboxِ durable تأمین می‌کند —
مطابق قراردادِ BUG-2/B5: «Redis configurable = fail-closed»، گم‌شدنِ
دادهٔ cache فقط cost است نه درستی.

فایلِ مرجعِ سنتینل (×3 با پورت‌های متفاوت):

```
port 26379
bind 127.0.0.1
sentinel monitor payesh 127.0.0.1 16380 2
sentinel auth-pass payesh <REDIS_PASSWORD>
sentinel down-after-milliseconds payesh 3000
sentinel failover-timeout payesh 15000
sentinel parallel-syncs payesh 1
protected-mode no
```

## ۲. پیکربندیِ سمتِ سرورِ payesh (سه حالتِ پشتیبانی‌شده)

| حالت | متغیرها | مصرف |
|---|---|---|
| Standalone | `REDIS_URL=redis://:<PASS>@host:port/0` | تک‌DC |
| Sentinel (توصیه‌شدهٔ تولید) | `REDIS_SENTINELS=h1:26379,h2:26379,h3:26379` · `REDIS_SENTINEL_NAME=payesh` · `REDIS_PASSWORD=<PASS>` | failover خودکار |
| Cluster | `REDIS_CLUSTER_NODES=h1:7000,...` | shard خودکار |

قواعدِ الزام‌آور (کد: `server/redis.js`):
- `REDIS_URL` یا `DATABASE_URL` تنظیم شده باشد ⇒ fallbackِ حافظه ممنوع
  (B5)؛ قطعیِ ردیس ⇒ `503 REDIS_REQUIRED/REDIS_UNAVAILABLE`.
- `NODE_ENV=production` بدونِ ردیسِ زنده ⇒ boot fail-fast (P0-13).
- `commandTimeout=2000ms` پیش‌فرض (A-22: پارتیشنِ بی‌پاسخ معلق نمی‌ماند).
- بازاتصالِ دائمیِ backoff سقف‌دار (Phase-2) — کلاینت هرگز `end` نمی‌شود.

## ۳. اثباتِ failover واقعی (2026-11-29 — ثبتِ اجرا)

1. سه سنتینل با quorum=2 روی خوشهٔ زندهٔ master(16379)+replica(16380) بالا آمدند؛
   هر سه `+monitor master payesh` و کشفِ خودکارِ `+slave 127.0.0.1:16380` را لاگ کردند.
2. نمونهٔ سرورِ payesh در مودِ Sentinel (`:8897`) بوت شد؛ `bootstrap 200`.
3. master (:16379) با **SIGKILL** کشته شد.
4. سنتینل‌ها طیِ ~۳۰s failover کامل را انجام دادند؛ پاسخِ رسمیِ
   `SENTINEL get-master-addr-by-name payesh` ⇒ `["127.0.0.1","16380"]`.
5. master قدیمی با `--replicaof 127.0.0.1 16380` به‌عنوان رپلیکا برگشت (`role: slave`).
6. نمونهٔ Sentinel-mode دوباره `bootstrap 200` گرفت (ریزولِ خودکارِ master جدید)
   و نوشتن روی آن روی نمونهٔ دیگر (`:8899`) از طریق pub/sub + cacheِ مشترکِ
   master جدید دیده شد — «cross-instance after failover: REAL».
7. سوئیتِ `tests/wave6-11-redis-live.js` روی Redis 7.4.2 واقعی: **16/16**.

## ۴. چک‌لیستِ استقرار (رونوشتِ عملیاتی)

- [ ] رمزِ ۶۴+ کاراکتری برای `requirepass/masterauth` (دستورِ نمونه در §۱)
- [ ] سه سنتینل روی سه host/zone جدا با quorum=2
- [ ] `maxmemory` + `maxmemory-policy allkeys-lru` (cache-only) — دادهٔ حیاتی در PG
- [ ] `commandTimeout` سمتِ کلاینت (پیش‌فرض 2000ms؛ A-22)
- [ ] مانیتورینگ: `payesh_redis_*` / `payesh_cache_lookups_total` از `/metrics`
- [ ] drillِ failover هر فصل (الگو: §۳ — kill با SIGKILL، نه SIGTERM)
- [ ] کلیدِ fail-closed: smokeِ «kill master ⇒ 503 گیت‌دار ⇒ بازگشت» (W19/W6)
