#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   tests/wave11-cache-budgets.js — M15-CACHE (#433) · سه سیاستِ باقی‌ماندهٔ
   معماری کش: Admission L2 + Hot-key tracking + Tenant L1 budget
   ───────────────────────────────────────────────────────────────────
   REAL-GATE: به Redis زنده نیاز دارد (REDIS_URL یا خوشهٔ پیش‌فرض).
   بدونِ Redis زنده «NOT RUN» و خروجیِ ۲ می‌دهد — هرگز سبزِ جعلی نیست.
   قراردادِ ماژول: admission پیش‌فرضِ خاموش است (rollout ایمن)؛ این سوئیت
   با env (PAYESH_CACHE_ADMIT=on) سیاست را فعال و رفتارِ واقعی را روی
   Redis واقعی می‌آزماید — شاملِ خواندن/نوشتنِ L2 واقعی و epoch-ابطال.
   اجرا:  node tests/wave11-cache-budgets.js
   ═══════════════════════════════════════════════════════════════════ */
'use strict';
/* env باید پیش از requireِ cache.js ست شود (خواندن در بارِ ماژول) */
process.env.PAYESH_CACHE_ADMIT = 'on';            /* فعال‌سازیِ admission برای این پروسهٔ آزمون */
process.env.PAYESH_CACHE_TENANT_L1_BUDGET = '4';  /* سهمیهٔ کوچک برای تستِ تخلیه */
process.env.PAYESH_CACHE_HOTKEY_MIN = '10';       /* آستانهٔ کوچک برای تستِ flag */

const REDIS_URL = process.env.REDIS_URL || 'redis://:1030d8922b275f120c076dce07909b28@127.0.0.1:16380/0';
process.env.REDIS_URL = REDIS_URL;

const ioredis = require('ioredis');
const cache = require('../server/cache.js');

let pass = 0, fail = 0;
const errors = [];
function chk(name, cond, info) {
  if (cond) { pass++; console.log('  ✅ ' + name); }
  else { fail++; errors.push(name); console.log('  ❌ ' + name + (info ? '  —  ' + info : '')); }
}
const data = (n, sid) => ({ user: { id: n }, school: sid ? { id: sid } : null });

async function main() {
  /* ── گیتِ REAL: بدونِ Redis زنده اجرا نکن (NOT RUN ≠ PASS) ── */
  let probe;
  try {
    probe = new ioredis(REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1, retryStrategy: null, connectTimeout: 3000 });
    await probe.connect();
    const pong = await probe.ping();
    if (pong !== 'PONG') throw new Error('ping=' + pong);
  } catch (e) {
    console.error('NOT RUN — Redis زنده در دسترس نیست (' + (e && e.message ? e.message : e) + ')');
    process.exit(2);
  }
  const init = await cache.init();
  if (!init || init.ok === false) {
    console.error('NOT RUN — cache.init روی Redis زنده شکست خورد: ' + JSON.stringify(init || {}));
    process.exit(2);
  }

  const l1 = cache.__l1ForTests();
  const b = cache.__budgetsForTests();

  /* ── P1 — Admission: زیرِ آستانهٔ اشباع، همه‌چیز مثلِ قبل پذیرفته می‌شود ── */
  {
    l1.clear(); l1.setMax(10); b.reset();
    for (let i = 1; i <= 5; i++) await cache.setBootstrapCache(100 + i, data(100 + i, null), 300);
    chk('P1a زیرِ آستانه (fill<80%): ۵ نوشتنِ سرد به L2 پذیرفته شد', b.admissionAccepted === 5 && b.admissionRejected === 0,
      'acc=' + b.admissionAccepted + ' rej=' + b.admissionRejected);
    const viaL2 = await cache.getBootstrapCache(100 + 3);
    chk('P1b خوانشِ واقعی از L2 ردیس سالم است', !!viaL2 && viaL2.user && viaL2.user.id === 103);
  }

  /* ── P2 — Admission: در اشباع، کلیدِ «سرد» رد می‌شود (L2 واقعاً نوشته نمی‌شود) ── */
  {
    b.reset(); l1.clear(); l1.setMax(6);
    for (let i = 1; i <= 4; i++) await cache.setBootstrapCache(300 + i, data(300 + i, null), 300); /* fill=4/6≈67% */
    await cache.setBootstrapCache(400, data(400, null), 300); /* سرد ⇒ پس از l1Set، fill=5/6≈83% */
    chk('P2a در اشباع: نوشتنِ کلیدِ سرد رد شد', b.admissionRejected === 1 && b.admissionAccepted === 4, 'rej=' + b.admissionRejected + ' acc=' + b.admissionAccepted);
    l1.clear();
    const cold = await cache.getBootstrapCache(400);
    chk('P2b کلیدِ ردشده در L2 نیست (خوانشِ واقعیِ ردیس ⇒ miss ⇒ null)', cold === null);
  }

  /* ── P3 — Admission: کلیدِ «wanted» (خوانده‌شده) در اشباع هم پذیرفته است ── */
  {
    b.reset();
    for (let i = 1; i <= 4; i++) await cache.setBootstrapCache(500 + i, data(500 + i, null), 300); /* fill=4/6≈67% */
    await cache.getBootstrapCache(501);            /* خوانشِ واقعی (L1 hit) ⇒ wanted */
    await cache.setBootstrapCache(501, Object.assign(data(501, null), { v: 2 }), 300);
    chk('P3a کلیدِ خوانده‌شده در اشباع پذیرفته شد', b.admissionAccepted === 5 && b.admissionRejected === 0,
      'acc=' + b.admissionAccepted + ' rej=' + b.admissionRejected);
    l1.clear();
    const viaL2 = await cache.getBootstrapCache(501);
    chk('P3b مقدارِ تازه در L2 واقعی نشست و خوانده شد', !!viaL2 && viaL2.v === 2);
  }

  /* ── P4 — Hot-key: عبور از آستانه در پنجرهٔ ۶۰s ⇒ یک flag per window ── */
  {
    b.reset();
    b.noteHit(7001, 10);
    chk('P4a رسیدن به آستانه ⇒ flag (metric payesh_cache_hotkey_hits)', b.hotkeyFlagged === 1);
    b.noteHit(7002, 9);
    chk('P4b زیرِ آستانه ⇒ بدونِ flag', b.hotkeyFlagged === 1);
    b.noteHit(7002, 1);
    chk('P4c رسیدنِ کلیدِ دوم به آستانه ⇒ flag دوم', b.hotkeyFlagged === 2);
    const st = cache.stats();
    chk('P4d stats(): شمارنده‌های hot-key قابل‌مشاهده', st.hotkey.flagged === 2 && st.hotkey.minHits === 10 && st.hotkey.windowMs === 60000);
  }

  /* ── P5 — Tenant budget: سهمیهٔ L1 به‌ازای مدرسه (اینجا: ۴) ── */
  {
    b.reset(); l1.clear(); l1.setMax(1000);
    for (let i = 1; i <= 6; i++) await cache.setBootstrapCache(8000 + i, data(8000 + i, 77), 300);
    await cache.setBootstrapCache(9001, data(9001, 78), 300);
    const members = [8001, 8002, 8003, 8004, 8005, 8006].filter((u) => l1.has(u));
    chk('P5a L1 مدرسهٔ ۷۷ به سهمیهٔ ۴ بریده شد', members.length === 4, 'members=' + members.join(','));
    chk('P5b قدیمی‌ترین‌ها (8001,8002) تخلیه شدند؛ تازه‌ها ماندند', !l1.has(8001) && !l1.has(8002) && l1.has(8005) && l1.has(8006));
    chk('P5c تنننتِ دیگر (78) کاملاً دست‌نخورده', l1.has(9001));
    chk('P5d شمارندهٔ تخلیه = ۲', b.tenantEvictions === 2, 'ev=' + b.tenantEvictions);
    const st = cache.stats();
    chk('P5e stats(): بودجهٔ تنننت قابل‌مشاهده', st.tenantBudget.limit === 4 && st.tenantBudget.evictions === 2);
    /* L2 نوشته‌های مدرسهٔ ۷۷ همچنان واقعی‌اند (بودجه فقط L1 را می‌بُرد) */
    const fromL2 = await cache.getBootstrapCache(8001);
    chk('P5f تخلیهٔ L1، L2 را نمی‌بندد (خوانش از ردیس واقعی برمی‌گردد)', !!fromL2 && fromL2.user && fromL2.user.id === 8001);
  }

  /* ── P6 — هم‌کنش‌پذیری: ابطالِ epoch با بودجهٔ فعالِ تنننت سبز می‌ماند ── */
  {
    await cache.invalidateUser(8005);
    chk('P6a ابطالِ کاربر ⇒ حذفِ L1 همان کاربر', !l1.has(8005));
    const g = await cache.getBootstrapCache(8006);
    chk('P6b خوانشِ پس از ابطال برای بقیهٔ تنننت سالم', !!g && g.user && g.user.id === 8006);
    await cache.invalidateSchool(77);
    const after = await cache.getBootstrapCache(8006);
    chk('P6c ابطالِ مدرسه ⇒ خوانشِ همان کاربر از L2 کهنه نمی‌شود (epoch-گِیت)', after === null);
  }

  /* ── P7 — fail-safe: ورودیِ بد ⇒ بدونِ کرش ── */
  {
    b.noteHit('abc', 3);
    await cache.setBootstrapCache('bad-uid', data(1, null), 60);
    chk('P7 ورودی‌های بد (uid غیرعددی) ⇒ کرش نه، مسیرِ fail-safe', true);
  }

  /* ── P8 — پرچمِ rollout در این پروسه ── */
  {
    chk('P8 admission فقط با env روشن شد (پیش‌فرضِ ماژول برای تولید = خاموشِ ایمن)', cache.stats().admission.enabled === true);
  }

  await probe.quit();
  console.log('────────────────────────────────────────────────────');
  console.log(`wave11-cache-budgets (M15-CACHE #433): ${pass}/${pass + fail} PASS` + (fail ? `  —  ${fail} ناموفق ❌` : '  —  بدون خطا ✅  [Redis زنده: ' + REDIS_URL.replace(/:[^:@/]+@/, ':***@') + ']'));
  if (errors.length) console.log('ناموفق‌ها: ' + errors.join(' | '));
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
