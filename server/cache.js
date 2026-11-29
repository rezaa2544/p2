/* ═══════════════════════════════════════════════════════════════════
   server/cache.js — Distributed Caching, Rate Limiting & Pub/Sub
   -------------------------------------------------------------------
   Phase 4: Redis Caching & Invalidation Layer
   - Scoped Bootstrap caching with 5-minute TTL.
   - Distributed Rate Limiting (Token Bucket / Sliding Window).
   - Distributed Idempotency store with 24h retention.
   - Event-driven Cache Invalidation across all server nodes via Pub/Sub.
   ═══════════════════════════════════════════════════════════════════ */
'use strict';

const crypto = require('crypto');
const redis = require('./redis');
/* ویو ۱۴ (Observability) — نرخِ برخوردِ کش، ابطال‌ها و تصمیم‌هایِ rate-limit. */
const metrics = require('./metrics');

const INVAL_CHANNEL = 'payesh:pubsub:inval';
/* W11-2 (موج ۱۱، باگ‌هانت چت ۵): epochِ ابطالِ L2. ابطالِ مدرسه/سراسری فقط
   کلیدهایِ L2ِ کاربرانِ حاضر در L1 همان نمونه را پاک می‌کرد؛ ورودیِ
   خالص-L2 (پس از LRU یا ری‌استارت) تا پایانِ TTL کهنه می‌ماند. حالا هر
   ابطال epoch تازهٔ یکتایی می‌نشاند، جفتِ جاری را در پاکتِ L2 می‌دوزد و
   خوانشِ L2-hit اعتبارسنجی می‌کند. EX=۳۶۰۰ (بسی بزرگ‌تر از TTL ‏۵دقیقه‌ایِ
   L2) پس کلیدِ epoch زودتر از هیچ ورودیِ زنده‌ای منقضی نمی‌شود. */
const EPOCH_GLOBAL_KEY = 'payesh:cache:epoch:global';
const EPOCH_TTL_SECONDS = 3600;
const epochSchoolKey = (schoolId) => `payesh:cache:epoch:school:${Number(schoolId)}`;
/* N-36 §۸ — epochِ دامنهٔ کاربر. بدونِ این کلید، یک بازنویسیٔ دیرهنگام
   (build که قبل از ابطال شروع شده و پس از آن تمام می‌شود) می‌تواند ورودیِ
   L2 را با جفتِ epochِ *تازه* دوباره بنویسد و دادهٔ کهنه تا پایانِ TTL
   زنده نگه دارد — همان حفره‌ای که W11-2 برای مدرسه/سراسری بست. */
const epochUserKey = (userId) => `payesh:cache:epoch:user:${Number(userId)}`;
function newEpoch() {
  return Date.now().toString(36) + ':' + crypto.randomUUID();
}
/* M14-B01 — ابطالِ ازدست‌رفته در قطعیِ ردیس. وقتی ردیس قطع است، del/
   publish/بستنِ epoch همه می‌پرند؛ ورودیِ L2 زنده می‌ماند و چون epoch هم
   نرسیده بسته شود، پس از بازیابی پاکتِ کهنه اعتبارسنجی را رد نمی‌کند و
   مقدارِ قدیمی سرو می‌شود (epochِ فعلی همان epochِ قدیمی است). اکنون
   ابطالِ ناموفق در همین فرایند ثبت می‌شود و تا replayِ موفق، هر خوانشِ
   کاربر/مدرسهٔ معوق اجباراً miss می‌خورد (rebuild از DB — همیشه درست). */
const PENDING_CAP = 2000;   /* قطعیِ طولانی ⇒ تشدید به «همه miss» (fail-safe، حافظهٔ کران‌دار) */
const pendingInvalidations = { users: new Set(), schools: new Set(), all: false };
const B01_VULN = process.env.B01_MUTATE === 'VULN'; /* negative-proof: رفتارِ پیشین بازتولید می‌شود */
function recordPending(kind, id) {
  if (kind === 'all') { pendingInvalidations.all = true; return; }
  if (pendingInvalidations.all) return;   /* تشدیدِ فعال: ثبتِ جزئی بی‌فایده است */
  const set = kind === 'user' ? pendingInvalidations.users : pendingInvalidations.schools;
  set.add(Number(id));
  if (pendingInvalidations.users.size + pendingInvalidations.schools.size > PENDING_CAP) {
    /* تشدید: بیش از سقف ⇒ یک ابطالِ سراسری همه را می‌بندد و حافظه را
       خالی می‌کند (epochِ سراسری، هر پاکتِ L2 را کهنه می‌کند). */
    pendingInvalidations.all = true;
    pendingInvalidations.users.clear();
    pendingInvalidations.schools.clear();
  }
}
function pendingUserBlocks(uid) {
  return !B01_VULN && (pendingInvalidations.all || pendingInvalidations.users.has(Number(uid)));
}
function pendingSchoolBlocks(schoolId) {
  return !B01_VULN && schoolId != null && pendingInvalidations.schools.has(Number(schoolId));
}
/* ابطال‌هایِ معوق را دوباره اجرا می‌کند (del + epoch + publish). هر بار
   فقط تا نخستین شکست پیش می‌رود؛ بقیه برای فرصتِ بعد می‌مانند. عملیات‌ها
   idempotentند پس هم‌زمانیِ فراخوانِ read و تایمر بی‌ضرر است. */
async function replayPendingInvalidations() {
  if (B01_VULN) return;   /* negative-proof: جهانِ پیشین (بی‌forced-miss، بی‌replay) */
  if (!pendingInvalidations.all && !pendingInvalidations.users.size && !pendingInvalidations.schools.size) return;
  if (!redis.isRedis()) return;                 /* هنوز قطع است — معوق می‌ماند */
  try {
    for (const uid of Array.from(pendingInvalidations.users)) {
      await invalidateUser(uid, true);          /* _replay: دوباره ثبت نمی‌شود */
      pendingInvalidations.users.delete(uid);
    }
    for (const sid of Array.from(pendingInvalidations.schools)) {
      await invalidateSchool(sid, true);
      pendingInvalidations.schools.delete(sid);
    }
    if (pendingInvalidations.all) {
      await invalidateCollection('__replay__', null, true);
      pendingInvalidations.all = false;
    }
  } catch (e) { /* هنوز ناپایدار است — در فرصتِ بعد دوباره */ }
}
/* Wave 11 — قواعدِ کش:
   L1: حافظهٔ فرایند، LRU با سقف (PAYESH_CACHE_L1_MAX، پیش‌فرض ۱۰٬۰۰۰) +
   TTLِ ۶۰s برای هر ورودی. L2: Redis، TTL = TTLِ منطقِ کلید (bootstrap ۵دقیقه).
   انقضا: رویدادهایِ user/school/all از مسیرِ تغییر (sync و REST) منتشر می‌شوند؛
   انقضایِ کاملِ L2 با ایندکسِ «مدرسه ⇒ کاربرانِ کش‌شده» (payesh:cache:school:<sid>).
   Stampede: single-flight — N درخواستِ هم‌زمانِ cache-miss برایِ یک کلید =
   یک بساز/یک نوشت (withSingleFlight). */
const L1_TTL_MS = 60 * 1000;
const SCHOOL_INDEX_GRACE_SECONDS = 60; /* index must not outlive its L2 entries by much */
const localUserBootstrapCache = new Map(); // L1 — insertion order = LRU order
const inflight = new Map(); // single-flight: key -> Promise
const localFallbackRateLimits = new Map(); // Phase 5 P2-NI-05: in-process fallback rate limiter

function checkLocalFallbackRateLimit(key, limit, windowSeconds) {
  const now = Date.now();
  let entry = localFallbackRateLimits.get(key);
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + (windowSeconds * 1000) };
    localFallbackRateLimits.set(key, entry);
  }
  entry.count += 1;
  const allowed = entry.count <= limit;
  const remaining = Math.max(0, limit - entry.count);
  const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

  // Periodic pruning of expired entries to keep memory bounded
  if (localFallbackRateLimits.size > 5000) {
    for (const [k, v] of localFallbackRateLimits.entries()) {
      if (now >= v.resetAt) localFallbackRateLimits.delete(k);
    }
  }

  return { allowed, remaining, resetSeconds, fallback: true };
}

function l1Get(userId) {
  const it = localUserBootstrapCache.get(Number(userId));
  if (!it) return null;
  if (Date.now() >= it.exp) {
    localUserBootstrapCache.delete(Number(userId));
    return null;
  }
  /* LRU: دسترسی ⇒ انتهای صف (قدیمی‌ترین = ابتدای صف) */
  localUserBootstrapCache.delete(Number(userId));
  localUserBootstrapCache.set(Number(userId), it);
  return it.data;
}
function l1Set(userId, data, schoolId) {
  const uid = Number(userId);
  if (localUserBootstrapCache.has(uid)) localUserBootstrapCache.delete(uid);
  localUserBootstrapCache.set(uid, { data, exp: Date.now() + L1_TTL_MS, school_id: schoolId });
  while (localUserBootstrapCache.size > l1MaxEntries) {
    const oldest = localUserBootstrapCache.keys().next().value;
    localUserBootstrapCache.delete(oldest);
  }
  tenantBudgetTrim(schoolId);
}

/* ── M15-CACHE (#433) — 2026-11-29: admission + hot-key + tenant budget ──
   سه سیاستِ باقی‌ماندهٔ سندِ معماریِ کش (docs/PAYESH_ADAPTIVE_CACHE_ARCHITECTURE.md)،
   هم‌راستا با LRU/TTL (W9) و single-flight (W11) و epoch-ابطالِ دوام‌دار:
   ۱) Admission L2 — در مجاورتِ اشباعِ L1 (≥۸۰٪ سقف)، نوشتنِ کلیدِ «سرد» به L2 رد
      می‌شود تا طوفانِ bootstrap، ردیس/PG را سرریز نکند؛ کلیدِ «خوانده‌شده» (wanted)
      همیشه پذیرفته می‌شود. زیرِ آستانه رفتار مثلِ قبل — بارِ کوچک و آزمون‌ها بی‌اثرند.
      فعال‌سازی: PAYESH_CACHE_ADMIT=on (پیش‌فرض خاموش — rollout ایمن؛ سوئیت‌هایِ موجود سبز می‌مانند).
   ۲) Hot-key — شمارشِ ضربه‌های خوانش به‌ازای کاربر در پنجرهٔ ۶۰s؛ عبور از آستانه
      (PAYESH_CACHE_HOTKEY_MIN، پیش‌فرض ۵۰) ⇒ یک‌بار در هر پنجره metric-flag می‌شود.
   ۳) بودجهٔ تنننت — سهمیهٔ L1 به‌ازای مدرسه (PAYESH_CACHE_TENANT_L1_BUDGET یا
      خودکار = L1_MAX/8 با کفِ ۶۴)؛ عبور ⇒ تخلیهٔ قدیمی‌ترینِ همان مدرسه — تنننتِ
      بزرگ L1 بقیه را بیرون نمی‌راند (عدالت + ایزولاسیونِ تنننت).
   هر سه: fail-safe (خطا ⇒ اجازه)، کران‌دارِ حافظه، و کاملاً metricدار. */
const HOTKEY_WINDOW_MS = 60000;
const HOTKEY_MIN_HITS = Number.isFinite(Number(process.env.PAYESH_CACHE_HOTKEY_MIN)) && Number(process.env.PAYESH_CACHE_HOTKEY_MIN) > 0
  ? Math.floor(Number(process.env.PAYESH_CACHE_HOTKEY_MIN)) : 50;
const ADMISSION_SOFT_FILL = 0.8;
/* پیش‌فرضِ admission = خاموش (rollout ایمن: رفتارِ موجود دست‌نخورده — سوئیت‌های
   فعلی که L1 را با setMax کوچک آزمون می‌کنند و وجودِ L2 را ادعا می‌کنند سبز
   می‌مانند). فعال‌سازی در تولید با PAYESH_CACHE_ADMIT=on — مستند در
   CONFIGURATION_REFERENCE §2 و PAYESH_ADAPTIVE_CACHE_ARCHITECTURE.md. */
const ADMISSION_ON = ['on', '1', 'true'].includes(String(process.env.PAYESH_CACHE_ADMIT || '').trim().toLowerCase());
const TENANT_L1_BUDGET_ENV = Number.isFinite(Number(process.env.PAYESH_CACHE_TENANT_L1_BUDGET)) && Number(process.env.PAYESH_CACHE_TENANT_L1_BUDGET) > 0
  ? Math.floor(Number(process.env.PAYESH_CACHE_TENANT_L1_BUDGET)) : 0; /* ۰ = خودکار */
const hotkeyHits = new Map();   /* uid -> { count, windowStart, flagged } — کران‌دار: پاک‌سازیِ پنجره‌های مرده */
const wantedKeys = new Map();   /* uid -> ۱ (این فرایند این کلید را خوانده است) */
let admissionAccepted = 0, admissionRejected = 0, tenantEvictions = 0, hotkeyFlagged = 0;

function noteCacheHit(uid) {
  const id = Number(uid);
  if (!Number.isFinite(id)) return;
  wantedKeys.set(id, 1);
  const now = Date.now();
  let h = hotkeyHits.get(id);
  if (!h || now - h.windowStart >= HOTKEY_WINDOW_MS) {
    h = { count: 0, windowStart: now, flagged: false };
    hotkeyHits.set(id, h);
  }
  h.count += 1;
  if (h.count >= HOTKEY_MIN_HITS && !h.flagged) {
    h.flagged = true;
    hotkeyFlagged += 1;
    metrics.inc('payesh_cache_hotkey_hits', { outcome: 'flagged' });
  }
  /* بهداشتِ حافظه: اگر نقشهٔ داغ از ۴×سقفِ L1 گذشت، پنجره‌های مرده پاک می‌شوند */
  if (hotkeyHits.size > l1MaxEntries * 4) {
    for (const [k, v] of hotkeyHits) {
      if (now - v.windowStart >= HOTKEY_WINDOW_MS) hotkeyHits.delete(k);
    }
  }
}
function admissionAllows(uid) {
  if (!ADMISSION_ON) return true;
  if (wantedKeys.has(Number(uid))) return true;
  const fill = localUserBootstrapCache.size / Math.max(1, l1MaxEntries);
  if (fill < ADMISSION_SOFT_FILL) return true;
  return false; /* کلیدِ سرد در مجاورتِ اشباع: ردِ نوشتنِ L2 */
}
function tenantBudgetLimit() {
  if (TENANT_L1_BUDGET_ENV > 0) return TENANT_L1_BUDGET_ENV;
  return Math.max(64, Math.floor(l1MaxEntries / 8));
}
function tenantBudgetTrim(schoolId) {
  if (schoolId == null) return;
  const budget = tenantBudgetLimit();
  const sid = Number(schoolId);
  /* درجِ تازه در انتهای Map است؛ قدیمی‌ترینِ این مدرسه = اولین uid با همین مدرسه */
  const members = [];
  for (const [uid, item] of localUserBootstrapCache.entries()) {
    if (Number(item.school_id) === sid) members.push(uid);
  }
  while (members.length > budget) {
    const victim = members.shift();
    localUserBootstrapCache.delete(victim);
    hotkeyHits.delete(Number(victim));
    tenantEvictions += 1;
    metrics.inc('payesh_cache_tenant_budget_total', { outcome: 'evicted' });
  }
}
function __budgetsForTests() {
  return {
    get admissionAccepted() { return admissionAccepted; },
    get admissionRejected() { return admissionRejected; },
    get tenantEvictions() { return tenantEvictions; },
    get hotkeyFlagged() { return hotkeyFlagged; },
    get hotkeySize() { return hotkeyHits.size; },
    get wantedSize() { return wantedKeys.size; },
    noteHit: (uid, n) => { for (let i = 0; i < (n || 1); i++) noteCacheHit(uid); },
    reset: () => { hotkeyHits.clear(); wantedKeys.clear(); admissionAccepted = 0; admissionRejected = 0; tenantEvictions = 0; hotkeyFlagged = 0; }
  };
}

/* ── Wave 9 — L1 محدود: سقفِ ورودی + LRU + TTL ──────────────────────
   نقشهٔ L1 تا پیش از این فقط-رشد بود (در مقیاسِ ملی = نشتِ حافظه).
   حالا سقفِ ورودی دارد (پیش‌فرض ۲۰۴۸؛ PAYESH_L1_MAX_ENTRIES)، ورودی‌های
   منقضی اول کشته می‌شوند و بعد قدیمی‌ترین‌ها (LRU با ترتیبِ درجِ Map
   و تازگی در خواندن). TTL همان ۶۰ ثانیهٔ قبلی است. */
const L1_DEFAULT_MAX = Number.isFinite(Number(process.env.PAYESH_L1_MAX_ENTRIES)) && Number(process.env.PAYESH_L1_MAX_ENTRIES) > 0
  ? Math.floor(Number(process.env.PAYESH_L1_MAX_ENTRIES))
  : Math.max(1, Number(process.env.PAYESH_CACHE_L1_MAX || 2048));
/* سقفِ L1 — یکدست‌شدهٔ ریبیس: setL1MaxEntries (W9) و setMax (W11) و هرسِ
   l1Set همه روی همین مقدار کار می‌کنند. اولویت: PAYESH_L1_MAX_ENTRIES (W9) >
   PAYESH_CACHE_L1_MAX (W11) > ۲۰۸. */
let l1MaxEntries = L1_DEFAULT_MAX;
let l1Hits = 0;
let l1Misses = 0;

/**
 * Initialize Cache layer and Pub/Sub invalidation listeners
 */
async function init() {
  const r = await redis.init();
  /* P0-13: نتیجهٔ ریدی را به بالا منتشر کن — شکستِ ردیس در تولید یعنی
     سرور نباید سرویس بدهد (بوتر در index.js تصمیم می‌گیرد). */
  if (!r || r.ok === false) return { ok: false, driver: (r && r.driver) || 'none', error: (r && r.error) || 'redis init failed' };

  // Listen for invalidation events from other instances
  await redis.subscribe(INVAL_CHANNEL, (msg) => {
    try {
      const event = JSON.parse(msg);
      if (event.type === 'user' && event.user_id) {
        localUserBootstrapCache.delete(Number(event.user_id));
        /* Wave 11: کلیدِ L2 هم پاک شود — وگرنه تا TTL کشِ کهنه می‌ماند */
        redis.del(`payesh:cache:bootstrap:${event.user_id}`).catch(() => {});
      } else if (event.type === 'school' && event.school_id) {
        for (const [uid, item] of localUserBootstrapCache.entries()) {
          if (item.school_id === Number(event.school_id)) {
            localUserBootstrapCache.delete(uid);
          }
        }
        /* Wave 11: انقضایِ کاملِ L2 از ایندکسِ مشترک (کاربرانِ کش‌شدهٔ مدرسه) */
        purgeSchoolL2(Number(event.school_id)).catch(() => {});
      } else if (event.type === 'all') {
        localUserBootstrapCache.clear();
      }
    } catch (e) {/* swallowed: intentional — e unused */}
  });

  return { ok: true };
}

/* Wave 11: ایندکسِ مشترکِ «مدرسه ⇒ کاربرانِ کش‌شده» — انقضایِ کاملِ L2
   حتی برایِ کاربرانی که در L1ِ این نمونه نیستند (وگرنه تا TTL می‌ماندند). */
const schoolSetKey = (schoolId) => `payesh:cache:school:${schoolId}`;
async function purgeSchoolL2(schoolId) {
  const indexKey = schoolSetKey(schoolId);
  const members = await redis.sMembers(indexKey);
  /* Delete individual keys concurrently (cluster-safe: no cross-slot DEL)
     and remove the membership in the same pass. Without this cleanup the
     school set grew forever even though each bootstrap value had a TTL. */
  await Promise.all(members.map(uid => redis.del(`payesh:cache:bootstrap:${uid}`)));
  if (members.length) await redis.sRem(indexKey, ...members);
  return members.length;
}

/**
 * Get cached Bootstrap payload
 * @param {number} userId 
 */
async function getBootstrapCache(userId) {
  const uid = Number(userId);
  /* M14-B01: ابطالِ معوق — تا replayِ موفق، کاربرِ معوق اجباراً miss
     می‌خورد. این بررسی پیش از هر تماسِ ردیسی است، پس حتی در قطعیِ کامل
     هم کهنه نمی‌خواند. */
  if (pendingUserBlocks(uid)) {
    await replayPendingInvalidations();
    if (pendingUserBlocks(uid)) return null;   /* هنوز معوق: rebuild از DB */
  }
  // L1 Check (LRU + TTL 60s)
  const local = l1Get(uid);
  if (local) {
    l1Hits++;
    noteCacheHit(uid); /* M15-CACHE: ردیابیِ hot-key + علامتِ wanted برایِ admission */
    /* ویو ۱۴ — نرخِ برخوردِ کش (لایهٔ حافظهٔ محلی) */
    metrics.inc('payesh_cache_lookups_total', { layer: 'l1_memory', outcome: 'hit' });
    return local;
  }
  l1Misses++;

  // L2 Redis Check
  const key = `payesh:cache:bootstrap:${userId}`;
  const raw = await redis.get(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      /* W11-2: پاکتِ epochدار اعتبارسنجی می‌شود؛ legacy (بی‌پاکت، از پیش
         از استقرار — حداکثر ۵ دقیقه عمر دارد) همان‌طور پذیرفته می‌شود. */
      if (parsed && parsed.__epoch_env === 1) {
        const schoolId = parsed.data && parsed.data.school ? parsed.data.school.id : null;
        /* M14-B01: ابطالِ معوقِ مدرسه — کلیدِ L2 هنوز زنده است و epochِ
           فعلی همچنان جفتِ قدیمی را تأیید می‌کند. */
        if (pendingSchoolBlocks(schoolId)) {
          await replayPendingInvalidations();
          if (pendingSchoolBlocks(schoolId)) return null;
        }
        const curSe = schoolId != null ? await redis.get(epochSchoolKey(schoolId)) : null;
        const curGe = await redis.get(EPOCH_GLOBAL_KEY);
        /* N-36 §۸: جفتِ epochِ کاربر هم اعتبارسنجی می‌شود. legacy (بی‌`ue`)
           همانندِ legacyِ se/ge پذیرفته است — تنها اگر کسی این کاربر را
           ابطال نکرده باشد (curUe هم null است). */
        const curUe = await redis.get(epochUserKey(parsed.data && parsed.data.user ? parsed.data.user.id : userId));
        if ((parsed.se || null) !== (curSe || null) || (parsed.ge || null) !== (curGe || null)
            || (parsed.ue || null) !== (curUe || null)) {
          metrics.inc('payesh_cache_lookups_total', { layer: 'l2_redis', outcome: 'miss' }); /* ویو ۱۴: کهنه‌خوان = miss */
          return null;   /* ابطال‌شده پس از نوشتن — کهنه نخوان */
        }
        const data = parsed.data;
        l1Set(Number(userId), data, schoolId != null ? Number(schoolId) : null);
        noteCacheHit(Number(userId)); /* M15-CACHE */
        metrics.inc('payesh_cache_lookups_total', { layer: 'l2_redis', outcome: 'hit' }); /* ویو ۱۴ */
        return data;
      }
      const data = parsed;
      l1Set(userId, data, data.school ? data.school.id : null);
      noteCacheHit(Number(userId)); /* M15-CACHE */
      metrics.inc('payesh_cache_lookups_total', { layer: 'l2_redis', outcome: 'hit' }); /* ویو ۱۴ */
      return data;
    } catch (e) {/* swallowed: intentional — e unused */}
  }
  metrics.inc('payesh_cache_lookups_total', { layer: 'l2_redis', outcome: 'miss' });
  return null;
}

/**
 * Set cached Bootstrap payload
 * @param {number} userId 
 * @param {Object} data 
 * @param {number} [ttlSeconds=300] 5 minutes default
 */
async function setBootstrapCache(userId, data, ttlSeconds = 300) {
  const key = `payesh:cache:bootstrap:${userId}`;
  const schoolId = data && data.school ? data.school.id : null;
  l1Set(userId, data, schoolId);
  /* M15-CACHE (#433): gate admission L2 — کلیدِ «سرد» در مجاورتِ اشباعِ L1 رد
     می‌شود (فقط نوشتنِ L2 صرف‌نظر می‌شود؛ L1 همان‌طور نشسته است و خوانشِ
     بعدی L1 را می‌خورد). کلیدِ wanted همیشه پذیرفته می‌شود. */
  const admit = admissionAllows(Number(userId));
  if (admit) admissionAccepted += 1; else admissionRejected += 1;
  metrics.inc('payesh_cache_admission_total', { decision: admit ? 'accepted' : 'rejected' });
  if (!admit) return;
  /* W11-2: جفتِ جاریِ epoch در پاکتِ L2 دوخته می‌شود (خوانشِ بعدی اعتبارسنجی
     می‌کند). در خطایِ ردیس می‌پراند — مثلِ خودِ set امروز (fail-closed).
     N-36 §۸: جفتِ epochِ کاربر هم دوخته می‌شود تا بازنویسیِ دیرهنگامِ یک
     buildِ کهنه قابل تشخیص باشد. */
  const se = schoolId != null ? await redis.get(epochSchoolKey(schoolId)) : null;
  const ge = await redis.get(EPOCH_GLOBAL_KEY);
  const ue = await redis.get(epochUserKey(userId));
  await redis.set(key, JSON.stringify({ __epoch_env: 1, data, se: se || null, ge: ge || null, ue: ue || null }), 'EX', ttlSeconds);
  /* Wave 11: عضویت در ایندکسِ مدرسه برای انقضایِ کامل. The set itself
     needs a TTL too; otherwise expired bootstrap keys leave user ids in
     Redis/memory forever and every later invalidation scans stale members. */
  if (schoolId) {
    const indexKey = schoolSetKey(schoolId);
    await redis.sAdd(indexKey, String(userId));
    const valueTtl = Number(ttlSeconds);
    const indexTtl = (Number.isFinite(valueTtl) && valueTtl > 0)
      ? Math.ceil(valueTtl) + SCHOOL_INDEX_GRACE_SECONDS
      : 300 + SCHOOL_INDEX_GRACE_SECONDS;
    await redis.expire(indexKey, indexTtl);
  }
}

/**
 * Invalidate a single user's cache
 * @param {number} userId 
 */
async function invalidateUser(userId, _replay) {
  localUserBootstrapCache.delete(Number(userId));
  const key = `payesh:cache:bootstrap:${userId}`;
  try {
    /* N-36 §۸: اول epochِ کاربر (دوام‌دار) — حتی اگر del/publish بعدی
       بپرند، هر پاکتِ L2 که با جفتِ قدیمی نوشته شده از این لحظه کهنه‌خوان
       نمی‌شود. همان ترتیبی که invalidateSchool برای مدرسه رعایت می‌کند. */
    await redis.set(epochUserKey(userId), newEpoch(), 'EX', EPOCH_TTL_SECONDS);
    await redis.del(key);
    await redis.publish(INVAL_CHANNEL, { type: 'user', user_id: Number(userId) });
  } catch (e) {
    /* M14-B01: قطعیِ ردیس ⇒ ابطال ناقص ماند (publish نرسید، کلید زنده است).
       معوقش کن تا خوانشِ بعدی اجباراً miss بخورد و بازیابیِ ردیس آن را
       replay کند. */
    if (!_replay) recordPending('user', userId);
    throw e;
  }
}

/**
 * Invalidate all cached data for a specific school
 * @param {number} schoolId 
 */
async function invalidateSchool(schoolId, _replay) {
  if (!schoolId) return;
  /* M14-B01: L1 محلی همیشه پاک می‌شود — حتی اگر ردیسِ بعدی قطع باشد؛
     وگرنه ابطالِ ناموفق، ورودیِ L1 را در همین نمونهِ زنده نگه می‌داشت. */
  for (const [uid, item] of Array.from(localUserBootstrapCache.entries())) {
    if (item.school_id === Number(schoolId)) {
      localUserBootstrapCache.delete(uid);
    }
  }
  try {
    /* W11-2: اول epoch (بادوام، تک‌کلید) — حتی اگر publish بعدی بپرد، L2
       از این لحظه کهنه‌خوان نمی‌شود؛ L1 نمونه‌هایِ دیگر حداکثر ۶۰ ثانیه
       (TTL خودشان) عقب می‌ماند و بعد با L2-miss خودترمیم می‌شود. */
    await redis.set(epochSchoolKey(schoolId), newEpoch(), 'EX', EPOCH_TTL_SECONDS);
    await purgeSchoolL2(Number(schoolId));
    await redis.publish(INVAL_CHANNEL, { type: 'school', school_id: Number(schoolId) });
  } catch (e) {
    if (!_replay) recordPending('school', schoolId);
    throw e;
  }
}

/**
 * Invalidate caches when a collection changes
 * @param {string} collection 
 * @param {number} [schoolId] 
 */
async function invalidateCollection(collection, schoolId, _replay) {
  /* ویو ۱۴ — برچسبِ scope از مجموعهٔ بسته (school/global) می‌آید؛ نامِ
     collection وارد label نمی‌شود تا cardinality کران‌دار بماند. */
  metrics.inc('payesh_cache_invalidations_total', { scope: schoolId ? 'school' : 'global' });
  if (schoolId) {
    await invalidateSchool(schoolId, _replay);
  } else {
    /* M14-B01: L1 محلی همیشه پاک می‌شود — حتی اگر ردیسِ بعدی قطع باشد. */
    localUserBootstrapCache.clear();
    try {
      /* W11-2: ابطالِ سراسری هم L2 را می‌پوشاند (همان حفره، مقیاسِ کل) */
      await redis.set(EPOCH_GLOBAL_KEY, newEpoch(), 'EX', EPOCH_TTL_SECONDS);
      await redis.publish(INVAL_CHANNEL, { type: 'all', collection });
    } catch (e) {
      if (!_replay) recordPending('all');
      throw e;
    }
  }
}

/**
 * Wave 11 — Single-flight (stampede protection): هم‌زمانیِ N فراخوان برایِ
 * یک کلیدِ در حالِ build ⇒ فقط یک build؛ بقیه همان Promise را می‌گیرند.
 * (هر نمونهٔ فرایندِ خود را حفظ می‌کند — L2 هم‌چنان یک‌نوشته می‌ماند.)
 * @param {string} key
 * @param {Function} fn — async builder
 * @returns {Promise<*>} نتیجهٔ build
 */
async function withSingleFlight(key, fn) {
  const pend = inflight.get(key);
  if (pend) return pend;
  const p = (async () => {
    try { return await fn(); }
    finally { inflight.delete(key); }
  })();
  inflight.set(key, p);
  return p;
}

/* Wave 15: آمارِ کش برایِ /api/health (L1 + در‌حالت‌پروازِ single-flight) */
function stats() {
  return {
    l1: localUserBootstrapCache.size,
    inflight: inflight.size,
    /* M15-CACHE (#433): سیاست‌های admission/hot-key/tenant-budget */
    admission: { accepted: admissionAccepted, rejected: admissionRejected, enabled: ADMISSION_ON },
    hotkey: { flagged: hotkeyFlagged, tracked: hotkeyHits.size, minHits: HOTKEY_MIN_HITS, windowMs: HOTKEY_WINDOW_MS },
    tenantBudget: { limit: tenantBudgetLimit(), evictions: tenantEvictions }
  };
}

/* Wave 11: دسترسی‌هایِ آزمون — L1 و single-flight را قابلِ مشاهده می‌کنند */
function __l1ForTests() {
  return {
    get size() { return localUserBootstrapCache.size; },
    has: (uid) => !!l1Get(uid),
    clear: () => localUserBootstrapCache.clear(),
    setMax: (n) => { l1MaxEntries = Math.max(1, Number(n) || 1); }
  };
}
function __inflightForTests() {
  return inflight.size;
}
/* M14-B01: مشاهدهٔ ابطال‌هایِ معوق برای آزمون (همان رویهٔ __l1ForTests). */
function __b01PendingForTests() {
  return {
    get users() { return pendingInvalidations.users.size; },
    get schools() { return pendingInvalidations.schools.size; },
    get all() { return pendingInvalidations.all; },
    replay: () => replayPendingInvalidations(),
    clear: () => {
      pendingInvalidations.users.clear();
      pendingInvalidations.schools.clear();
      pendingInvalidations.all = false;
    }
  };
}

/**
 * Distributed Rate Limiting (fixed-window)
 * Wave 6: اتمیک — شمارش با `incrWithTtl` (INCR+EXPIRE در یک اسکرپت)؛
 * نسخهٔ پیشین GET+SET غیراتوم بود و زیر burstِ هم‌زمان سقف را رد می‌کرد.
 * خطا در تولید / با REDIS_URL = fail-closed (REDIS_UNAVAILABLE).
 * fallback RAM فقط وقتی REDIS_URL و NODE_ENV=production هر دو غایب‌اند
 * (واحدهای تست بدون ردیس). مسیر auth از server/rate-limit.js است.
 * @param {string} identifier - e.g., IP address or Phone
 * @param {string} action - e.g., 'send_code', 'login', 'api'
 * @param {number} limit - max allowed attempts
 * @param {number} windowSeconds - time window in seconds
 * @returns {Promise<{ allowed: boolean, remaining: number, resetSeconds: number }>}
 */
function mustFailClosedOnRedis() {
  return !!(process.env.REDIS_URL || process.env.DATABASE_URL || process.env.NODE_ENV === 'production' || process.env.PAYESH_ENV === 'production');
}

async function checkRateLimit(identifier, action, limit = 10, windowSeconds = 60) {
  const key = `payesh:rl:${action}:${identifier}`;
  try {
    const count = await redis.incrWithTtl(key, windowSeconds);
    const allowed = count <= limit;
    /* ویو ۱۴ — برچسبِ action نامِ اقدام است (send_code/login/api)، نه
       شناسهٔ کاربر؛ تصمیم‌هایِ رد‌شده یعنی فشارِ سوءاستفاده. */
    metrics.inc('payesh_rate_limit_decisions_total', { action: String(action || 'unknown').slice(0, 32), decision: allowed ? 'allowed' : 'denied' });
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      resetSeconds: await redis.ttl(key)
    };
  } catch (e) {
    metrics.inc('payesh_rate_limit_redis_failures_total', { action: String(action || 'unknown').slice(0, 32) });
    if (mustFailClosedOnRedis()) {
      const err = new Error('REDIS_UNAVAILABLE');
      err.code = 'REDIS_UNAVAILABLE';
      err.status = 503;
      err.cause = e;
      throw err;
    }
    const fallback = checkLocalFallbackRateLimit(key, limit, windowSeconds);
    metrics.inc('payesh_rate_limit_decisions_total', {
      action: String(action || 'unknown').slice(0, 32),
      decision: fallback.allowed ? 'allowed' : 'denied'
    });
    return fallback;
  }
}

/**
 * Idempotency Check with Redis
 * @param {string} uid 
 * @returns {Promise<boolean>} true if already processed
 */
async function isProcessedUid(uid) {
  if (!uid) return false;
  const key = `payesh:idempotency:${uid}`;
  const exists = await redis.get(key);
  return exists !== null;
}

/**
 * Mark UID as processed with 24-hour retention
 * @param {string} uid 
 * @param {number} [ttlSeconds=86400] 24 hours
 */
async function markProcessedUid(uid, ttlSeconds = 86400) {
  if (!uid) return;
  const key = `payesh:idempotency:${uid}`;
  await redis.set(key, String(Date.now()), 'EX', ttlSeconds);
}

/**
 * Distributed Mutex Lock — P0-14: atomic acquire (SET NX EX) and
 * token-verified release (compare-and-delete). An expired lock can never
 * be deleted by a previous holder, and concurrent acquirers resolve to
 * exactly one winner.
 * @param {string} lockKey
 * @param {number} [ttlSeconds=5]
 * @returns {Promise<string|null>} owner token, or null if the lock is held
 */
async function acquireLock(lockKey, ttlSeconds = 5) {
  const token = `t-${crypto.randomUUID()}`;
  const won = await redis.setNX(`payesh:lock:${lockKey}`, token, ttlSeconds);
  return won ? token : null;
}

/**
 * Release the lock only if we still own it.
 * @param {string} lockKey
 * @param {string} token — token returned by acquireLock
 * @returns {Promise<boolean>} true if we released it
 */
async function releaseLock(lockKey, token) {
  if (!token) return false;
  return redis.compareAndDelete(`payesh:lock:${lockKey}`, token);
}

/* ── Wave 9 — مشاهده‌پذیری و تنظیمِ L1 (بدونِ ری‌استارت) ─────────── */
function l1Stats() {
  return { size: localUserBootstrapCache.size, max: l1MaxEntries, hits: l1Hits, misses: l1Misses };
}
function setL1MaxEntries(n) {
  const v = Math.floor(Number(n));
  if (Number.isFinite(v) && v > 0) {
    l1MaxEntries = v;
    /* اگر سقفِ تازه پایین‌تر از اندازهٔ فعلی است، هم‌جا کوچک کن */
    while (localUserBootstrapCache.size > l1MaxEntries) {
      const k = localUserBootstrapCache.keys().next().value;
      if (k === undefined) break;
      localUserBootstrapCache.delete(k);
    }
  }
  return l1MaxEntries;
}

/* M14-B01: replayِ دوره‌ای — حتی بدونِ ترافیک، ظرفِ ۲ ثانیهٔ بازیابیِ ردیس
   ابطال‌هایِ معوق تخلیه می‌شوند (بقیهٔ نمونه‌ها تا رسیدنِ pubsubِ این
   replay را TTL می‌بندد). unref: مانعِ خروجِ تمیزِ فرایند نمی‌شود —
   همان الگوی cleanExpiredMem در redis.js. */
setInterval(() => {
  replayPendingInvalidations().catch(() => {});
}, 2000).unref();

module.exports = {
  init,
  getBootstrapCache,
  setBootstrapCache,
  invalidateUser,
  invalidateSchool,
  invalidateCollection,
  checkRateLimit,
  isProcessedUid,
  markProcessedUid,
  acquireLock,
  releaseLock,
  l1Stats,
  setL1MaxEntries,
  withSingleFlight,
  stats,
  __l1ForTests,
  __inflightForTests,
  __b01PendingForTests,
  __budgetsForTests};
