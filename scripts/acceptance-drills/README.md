# کیتِ drillهای پذیرشِ GO-LIVE — نگاشت به RELEASE_GATE_CHECKLIST

هر drill، بندِ [ ] تیک‌خوردهٔ چک‌لیست را روی هر محیطی (اینجا: SIM با مقیاسِ ثبت‌شده؛ روی staging:
دقیقاً همین دستورات) اجرا و عدد ضبط می‌کند. قراردادِ مشترک:

- `DATABASE_URL` (admin، مثل postgres://postgres@127.0.0.1:15434/postgres) و `PGBIN`
  (پیش‌فرض /usr/lib/postgresql/17/bin).
- خروجی هر drill: خطوط `DRILL <name>: <result>` + زمان‌ها؛ آخرین اجرا در
  `docs/verification/evidence/` پیوست می‌شود.
- صداقت: اجرای اینجا روی کلسترِ sandbox با مقیاسِ نهایتاً چندمیلیون‌ردیفی است؛ هر عدد با برچسب
  «SIM(scale)» ثبت می‌شود و معیارِ ۵۰GB/100K-VU فقط روی staging معنا دارد.

| drill | بندِ چک‌لیست | پیش‌فرض |
|---|---|---|
| drill-restore.sh | ۲.۱ بازیابی < ۱۵ دقیقه | payesh_demo → payesh_drill |
| drill-pitr.sh | ۲.۲ WAL PITR با RPO<۵دقیقه | instance موقتی :15435، آرشیو محلی (شبیه‌سازِ باکتِ S3؛ رمزنگاریِ باکت سمتِ پلتفرم) |
| drill-migration-ddl.sh | ۲.۳ مهاجرت بدونِ قفلِ طولانی | جدولِ ۲M-ردیفی + CREATE INDEX CONCURRENTLY با خوانندهٔ هم‌زمان |
| drill-soak.sh | ۳.۳/۳.۶ خطا<0.1% + شیبِ افقیِ heap/RSS | ۱۵ دقیقه، نمونه‌گیریِ ۵ثانیه‌ای |
| drill-spike.sh | ۳.۵ تحملِ 10x | پله‌های 25→250 concurrency |
| drill-rollback.sh | ۴.۳ بازگشت < ۲ دقیقه | swapِ دو checkout روی یک پورت |

۴.۲ (زنجیرهٔ هشدارِ واقعیِ پیامک/تماس/تلگرام) و نصبِ کاملِ استکِ مانیتورینگ = owner/زیرساخت.
