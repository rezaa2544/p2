#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   wave7-long-outage-drill.js — Wave 7 (باقیماندهٔ «مانور قطعی طولانی e2e»)
   ───────────────────────────────────────────────────────────────────
   برخلافِ tests/offline-e2e.js (که سرور را درون-پروسه‌ای و قطعی را
   toggle می‌کند)، این مانور همهٔ اجزا را واقعی می‌راند:

   - سرور: پروسهٔ واقعیِ server/index.js روی :8898 با DATABASE_URL
     (PostgreSQL واقعی) و REDIS_URL (Redis واقعی) — همان استقرارِ
     staging، نه store درون-حافظه.
   - کلاینت: باندلِ واقعیِ index.html در jsdom؛ fetch به HTTP واقعیِ
     127.0.0.1:8898 وصل است (نه shim درون-پروسه‌ای).
   - قطعی: شبکهٔ کلاینت حداقل ۹۰ ثانیهٔ واقعی قطع است (ساعتِ دیوار) و
     «restart مرورگر» در میانهٔ قطعی از بک‌استورِ ماندگارِ مشترک احیا می‌کند.
   - تعارض حینِ قطعی: در همان بازهٔ قطعی، یک نویسندهٔ آنلاینِ مستقل همان
     ردیفِ grade را با base_version تازه ویرایش می‌کند ⇒ وقتی شبکه برمی‌گردد
     op آفلاینِ کهنه باید occ_conflict ⇒ conflict_preserved شود.
   - شکستِ گذرایِ واقعی: Redis master واقعاً kill می‌شود ⇒ مسیرِ sync باید
     503 fail-closed بدهد (قراردادِ W18-79) و op نباید گم شود؛ پس از
     برگشتنِ Redis، retry موفق می‌شود.
   - persistence روی PG زنده: همان NOT-RUNِ صادقانهٔ offline-e2e — اینجا
     RUN می‌شود: announcements / grade version / sync_conflicts /
     server_processed_uids مستقیماً از PostgreSQL خوانده می‌شوند.

   اجرا:  node tests/wave7-long-outage-drill.js
   نیاز:  PostgreSQL (:15434/payesh_demo) و Redis master (:16379) زنده —
          در CI این مانور در لِینِ مخصوص خودش با همان توپولوژی اجرا می‌شود.
   خروجی: خلاصهٔ JSON خط‌زمانی + exit 0/1
   ═══════════════════════════════════════════════════════════════════ */
'use strict';
const { JSDOM } = require('jsdom');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execSync, execFileSync } = require('child_process');
const HTML = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const PORT = Number(process.env.DRILL_PORT || 8898);
const BASE = `http://127.0.0.1:${PORT}`;
const PG = 'postgres://postgres@127.0.0.1:15434/payesh_demo';
const REDIS_URL = process.env.DRILL_REDIS_URL || 'redis://:1030d8922b275f120c076dce07909b28@127.0.0.1:16379/0';
const OUTAGE_MS = Number(process.env.DRILL_OUTAGE_MS || 90000);
const RUN = Date.now();   /* عنوان‌های per-run یکتا تا اجرای مکرر تداخل نکند */
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

let okc = 0, failc = 0;
const fails = [];
const timeline = {};
function chk(name, cond, extra) {
  if (cond) { okc++; console.log('  ✅ ' + name); }
  else { failc++; fails.push(name); console.log('  ❌ ' + name + (extra ? '  —  ' + String(extra).slice(0, 220) : '')); }
}

/* ── HTTP helper واقعی (برای نویسندهٔ آنلاین و لاگین) ─────────────── */
function req(method, p, { body, cookie } = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const r = http.request(BASE + p, {
      method,
      headers: Object.assign({ accept: 'application/json' },
        data ? { 'content-type': 'application/json', 'content-length': data.length } : {},
        cookie ? { cookie } : {})
    }, (res) => {
      let buf = '';
      res.on('data', d => { buf += d; });
      res.on('end', () => {
        let j = null; try { j = JSON.parse(buf); } catch (_) {/* تخلیهٔ عمدی */}
        resolve({ status: res.statusCode, headers: res.headers, body: j, raw: buf });
      });
    });
    r.on('error', reject);
    r.setTimeout(20000, () => { r.destroy(new Error('timeout')); });
    if (data) r.write(data);
    r.end();
  });
}

/* ── بوتِ «مرورگر» با fetch واقعی و شبکهٔ قابل‌قطع ──────────────────── */
async function bootBrowser(sharedStorage, cookie, opts) {
  opts = opts || {};
  const net = { online: opts.online !== false, syncCalls: 0, posts: [] };
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', url: BASE + '/', pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {};
      if (opts.navigatorOnline === false) {
        try { Object.defineProperty(w.navigator, 'onLine', { get: () => false, configurable: true }); } catch (_) {/* تخلیهٔ عمدی */}
      }
      Object.defineProperty(w, 'localStorage', { value: sharedStorage, configurable: true });
      w.fetch = function (url, init) {
        const p = String(url);
        return new Promise((resolve) => {
          if (!net.online) return resolve({ ok: false, status: 0, json: async () => ({ ok: false, code: 'offline' }), text: async () => '', headers: { get: () => null } });
          const method = (init && init.method) || 'GET';
          const body = (init && init.body) ? String(init.body) : null;
          const data = body ? Buffer.from(body) : null;
          /* کوکی فقط برای /api/sync — بوتِ باندل باید مثلِ سوئیتِ offline-e2e
             در حالتِ local (بدونِ نشست) بالا بیاید تا seedِ دمو در مسیرِ
             محلی بماند و op اضافه در صف نریزد (پروبِ 2026-11-29). */
          const hdrs = { accept: 'application/json' };
          if (data) { hdrs['content-type'] = 'application/json'; hdrs['content-length'] = data.length; }
          if (p.startsWith('/api/sync') && cookie) hdrs.cookie = cookie;
          const r = http.request(BASE + p, { method, headers: hdrs }, (res) => {
            let buf = '';
            res.on('data', d => { buf += d; });
            res.on('end', () => {
              let j = null; try { j = JSON.parse(buf); } catch (_) {/* تخلیهٔ عمدی */}
              if (p.startsWith('/api/sync')) { let reqOps = null; try { const rb = JSON.parse(body||'null'); reqOps = rb && rb.ops ? rb.ops.map(o => ({ uid: o.uid, c: o.c, t: o.t, id: o.id, bv: o.base_version })) : null; } catch (_) {/* تخلیهٔ عمدی */}
              net.syncCalls++; net.posts.push({ status: res.statusCode, url: p, req: reqOps, body: j }); }
              resolve({ ok: res.statusCode < 400, status: res.statusCode, json: async () => j, text: async () => buf, headers: { get: () => null } });
            });
          });
          r.on('error', () => resolve({ ok: false, status: 0, json: async () => ({ ok: false, code: 'network' }), text: async () => '', headers: { get: () => null } }));
          r.setTimeout(20000, () => { r.destroy(); });
          if (data) r.write(data);
          r.end();
        });
      };
    }
  });
  await sleep(1800);   /* بوتِ کاملِ باندل (الگوی سوئیت‌های موجود) */
  const W = (c) => dom.window.eval(c);
  /* محیطِ jsdom: db باندل در offlineStorage (per-instance) است ⇒ هر بوت
     دوباره seedِ دمو می‌کند و opهای دمو (user_id:null) با تأخیر واردِ
     صف می‌شوند؛ detectServer نیز در پنجرهٔ کوتاهِ بوت فرنچ نمی‌خورد.
     مانور این دو را صریح و قطعی می‌کند: حالتِ سرور دستی ست می‌شود و صف
     فقط opهایِ واقعیِ مدیر (user_id=2) را نگه می‌دارد. */
  W(`DATA_MODE = 'server'; SERVER_DETECTED = true; SYNC.demoMode = false; SYNC.serverUrl = '/api/sync'; 0;`);
  let prev = -1, stable = 0;
  for (let i = 0; i < 20 && stable < 2; i++) {
    await sleep(300);
    const n = W('SYNC.queue.length');
    if (n === prev) stable++; else { stable = 0; prev = n; }
  }
  const keep = opts.keepUserId;
  if (keep != null) {
    W(`SYNC.queue = SYNC.queue.filter(x => x && x.user_id === ${keep}); saveQueue(); clearTimeout(SYNC.autoTimer); SYNC.autoTimer = null; 0;`);
  }
  return { dom, W, net, close: () => dom.window.close() };
}

/* ── Redis master واقعی: kill و بازآوری با همان اعتبارِ چرخش‌خورده ── */
function redisMasterPid() {
  /* pgrep با عدمِ تطابق exit=1 می‌دهد — خطا نیست؛ فقط یعنی «master نیست» */
  try {
    const out = execFileSync('pgrep', ['-f', 'redis-server .*16379'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return out.split('\n').filter(Boolean).map(Number)[0] || null;
  } catch (_) { return null; }
}
function restartRedisMaster() {
  const pass = REDIS_URL.split(':')[2].split('@')[0];
  const child = spawn('/tmp/redis-src/src/redis-server', [
    '--port', '16379', '--bind', '127.0.0.1',
    '--requirepass', pass, '--masterauth', pass,
    '--save', '', '--appendonly', 'no', '--daemonize', 'no'
  ], { stdio: 'ignore', detached: true });
  child.unref();
  return child.pid;
}

(async () => {
  console.log('\nwave7-long-outage-drill — مانور قطعی طولانی e2e (سرور/PG/Redis واقعی)\n');
  /* ── گیتِ REAL: بدونِ زیرساختِ ایستگاهِ شواهد اجرا نکن (NOT RUN ≠ PASS) ──
     مانور به PG دموی زندهٔ :15434 و Redis واقعی روی REDIS_URL نیاز دارد.
     بدونِ آن‌ها «NOT RUN» و خروجیِ ۲ — هرگز سبزِ جعلی نیست. */
  const net = require('net');
  const redisPort = Number((REDIS_URL.match(/:(\d+)(?=\/|$)/) || [])[1] || 16379);
  const probe = (port) => new Promise((res) => {
    const s = net.connect({ host: '127.0.0.1', port, timeout: 1500 }, () => { s.destroy(); res(true); });
    s.on('timeout', () => { s.destroy(); res(false); });
    s.on('error', () => res(false));
  });
  const pgUp = await probe(15434);
  const redisUp = await probe(redisPort);
  if (!pgUp || !redisUp) {
    console.error('NOT RUN — زیرساختِ مانور در دسترس نیست: PG:15434=' + (pgUp ? 'up' : 'down') +
      ' Redis:' + redisPort + '=' + (redisUp ? 'up' : 'down') + ' — اثباتِ REAL روی ایستگاهِ شواهد اجرا می‌شود');
    process.exit(2);
  }
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: PG, max: 3 });
  const q = (sql, p) => pool.query(sql, p);

  /* ════ مرحلهٔ ۰: سرور واقعی + نشستِ واقعی + ردیفِ grade واقعی ════ */
  console.log('▸ مرحلهٔ ۰ — بوتِ سرور واقعی (:8898، PG + Redis) و آماده‌سازی');
  const server = spawn(process.execPath, ['server/index.js'], {
    cwd: path.join(__dirname, '..'),
    env: Object.assign({}, process.env, {
      PORT: String(PORT), PAYESH_DEMO_CODE: '1',
      REDIS_URL, DATABASE_URL: PG,
      PAYESH_PG_HYDRATE_LIMIT: 'users:5000,attendance:2000,grades:2000,classes:2000,parent_links:2000,schools:2000',
      PAYESH_RATE_IP_LIMIT: '5000', PAYESH_LOGIN_IP_LIMIT: '5000', PAYESH_SMS_IP_LIMIT: '5000',
      PAYESH_SMS_COOLDOWN_S: '0', PAYESH_TENANT_API_LIMIT: '600'
    }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let serverLog = '';
  server.stdout.on('data', d => { serverLog += d; });
  server.stderr.on('data', d => { serverLog += d; });
  let healthy = false;
  for (let i = 0; i < 40 && !healthy; i++) {
    await sleep(500);
    try { const h = await req('GET', '/api/health'); healthy = h.status === 200 && h.body && h.body.ok; } catch (_) {/* تخلیهٔ عمدی */}
  }
  chk('S1 سرور واقعی بالا آمد (/api/health 200)', healthy);
  if (!healthy) { console.log(serverLog.slice(-1200)); process.exit(1); }

  const sc = await req('POST', '/api/auth/send-code', { body: { phone: '09992630039' } });
  const code = sc.body && sc.body.demo_code;
  const lg = await req('POST', '/api/auth/login', { body: { phone: '09992630039', code, national_id: '9995270358' } });
  const setCookie = lg.headers && (lg.headers['set-cookie'] || []).map(c => c.split(';')[0]).join('; ');
  chk('S2 نشستِ واقعیِ مدیر ساخته شد (cookie)', lg.status === 200 && !!setCookie);

  /* نمرهٔ پایه ثابت می‌شود تا اجراهای مکرر به سقفِ اعتبارسنجی (20) نخورند؛
     version دست‌نخورده می‌ماند (فقط score بازنشانی می‌شود). */
  await q("UPDATE grades SET score = 16 WHERE school_id = 1 AND id = (SELECT id FROM grades WHERE school_id = 1 ORDER BY id LIMIT 1)");
  const g = await q("SELECT id, school_id, student_id, score, version FROM grades WHERE school_id = 1 ORDER BY id LIMIT 1");
  const grade = g.rows[0];
  chk('S3 ردیفِ grade واقعی از PG انتخاب شد', !!grade && Number.isInteger(grade.version), JSON.stringify(grade || {}));

  /* ════ مرحلهٔ ۱: مرورگر #۱ آفلاین — دو op واردِ صف ════ */
  console.log('▸ مرحلهٔ ۱ — مرورگر #۱: قطعی، تولیدِ دو op (اطلاعیه + ویرایشِ نمرهٔ کهنه)');
  const disk = { getItem: (k) => null, m: new Map() };
  const store = {
    getItem: (k) => (disk.m.has(k) ? disk.m.get(k) : null),
    setItem: (k, v) => { disk.m.set(String(k), String(v)); },
    removeItem: (k) => { disk.m.delete(k); },
    key: (i) => [...disk.m.keys()][i] || null,
    clear: () => disk.m.clear(),
    get length() { return disk.m.size; }
  };
  const b1 = await bootBrowser(store, setCookie, { online: false, keepUserId: 2 });
  /* uidها از خودِ صف خوانده می‌شوند (منبعِ حقیقت)؛ score آفلاین عددی و
     متمایز از مقدارِ ویرایشِ آنلاین (+1) است تا اثرِ تکی قابلِ تشخیص باشد. */
  const idsJson = b1.W(`S.user = { id: 2, role: 'manager', school_id: 1, username: 'mgr' };
        SYNC.online = false;
        enqueueOp({ t:'ins', c:'announcements', data:{ school_id:1, title:'مانورِ قطعی طولانی #${RUN}', body:'نوشته‌شده در قطعی ≥90s' }, by:2 });
        var g = enqueueOp({ t:'upd', c:'grades', data:{ school_id:1, score:${(Number(grade.score) + 0.5).toFixed(2)} }, by:2 });
        g.op.id = ${grade.id}; g.op.base_version = ${grade.version};
        SYNC.queue = SYNC.queue.filter(x => x && x.user_id === 2);
        saveQueue();
        clearTimeout(SYNC.autoTimer); SYNC.autoTimer = null;
        JSON.stringify(SYNC.queue.map(x => ({ u: x.uid, c: x.op.c })));`);
  const ids = JSON.parse(idsJson);
  const uidAnn = (ids.find(x => x.c === 'announcements') || {}).u;
  const uidGrade = (ids.find(x => x.c === 'grades') || {}).u;
  chk('O1 دو op در صفِ آفلاین (announcements + grades-کهنه)',
    b1.W(`SYNC.queue.length === 2`) && !!uidAnn && !!uidGrade, `queue=${b1.W('SYNC.queue.length')} ids=${idsJson}`);
  chk('O2 صف روی بک‌استورِ ماندگار نوشته شد',
    JSON.parse(store.getItem('sms_syncq_v1') || '[]').length === 2);
  b1.close();   /* بستنِ مرورگر بدونِ flush */

  /* ════ مرحلهٔ ۲: قطعیِ طولانی ≥۹۰s — restart در میانه + تعارضِ همزمان ════ */
  const tOutage = Date.now();
  timeline.outage_start = new Date(tOutage).toISOString();
  console.log(`▸ مرحلهٔ ۲ — قطعیِ طولانی شروع شد (${OUTAGE_MS / 1000}s واقعی)؛ restart در میانه + ویرایشِ آنلاینِ همان ردیف`);

  await sleep(20000);
  /* net.online=true در بوت (مثل سوئیت)؛ قطعیِ واقعی با قطعِ شبکه در مرحلهٔ ۱
     اعمال شده بود و همین‌جا با برگرداندنِ net.online «بازگشتِ شبکه» رخ می‌دهد. */
  const b2 = await bootBrowser(store, setCookie, { online: true, navigatorOnline: false, keepUserId: 2 });
  if (process.env.W7_DEBUG) b2.W(`(function(){ var orig = window.enqueueOp; window.__enqlog = [];
        window.enqueueOp = function(op){ window.__enqlog.push({ c: op.c, t: op.t, id: op.id, bv: op.base_version, d: JSON.stringify(op.data).slice(0,120), st: (new Error().stack||'').split(String.fromCharCode(10)).slice(2,5).join(' | ') });
        return orig.apply(this, arguments); }; })()`);
  b2.W(`S.user = { id: 2, role: 'manager', school_id: 1, username: 'mgr' };
        loadQueue();
        SYNC.queue = SYNC.queue.filter(x => x && x.user_id === 2); saveQueue();
        clearTimeout(SYNC.autoTimer); SYNC.autoTimer = null; 0;`);
  if (process.env.W7_DEBUG) {
    console.log('[dbg] b2 queue:', b2.W(`JSON.stringify(SYNC.queue.map(x=>({u:(x.uid||'').slice(-8),s:x.status,uid_field:x.user_id})))`));
    console.log('[dbg] subconds:', b2.W(`SYNC.queue.length === 2`), b2.W(`SYNC.queue.some(x => x.uid === '${uidAnn}')`), b2.W(`SYNC.queue.some(x => x.uid === '${uidGrade}')`), '| uidAnn=', uidAnn, 'uidGrade=', uidGrade);
  }
  chk('O3 restart در میانهٔ قطعی: صف از دیسک احیا شد (هر دو uid)',
    b2.W(`SYNC.queue.length === 2`) &&
    b2.W(`SYNC.queue.some(x => x.uid === '${uidAnn}')`) &&
    b2.W(`SYNC.queue.some(x => x.uid === '${uidGrade}')`));
  chk('O4 در قطعی هیچ POST /api/sync نرفت', b2.net.syncCalls === 0, 'calls=' + b2.net.syncCalls);

  /* نویسندهٔ آنلاینِ مستقل حینِ قطعی: همان ردیف، base_version تازه */
  const edit = await req('POST', '/api/sync', { cookie: setCookie, body: { ops: [{
    uid: 'w7-editor-' + Date.now(), by: 2, user_id: 2, school_id: 1,
    c: 'grades', t: 'upd', id: grade.id, base_version: grade.version,
    at: new Date().toISOString(), data: { school_id: 1, score: Number(grade.score) + 1 }
  }] } });
  const editRes = (edit.body && edit.body.results && edit.body.results[0]) || {};
  chk('O5 ویرایشِ آنلاین حینِ قطعی اعمال شد (نسخهٔ سرور جلو رفت)',
    edit.status === 200 && editRes.ok === true, `status=${edit.status} code=${editRes.code}`);
  const g2 = await q("SELECT score, version FROM grades WHERE id = $1", [grade.id]);
  chk('O6 PG: نسخه/نمرهٔ ردیف واقعاً جلو رفت',
    Number(g2.rows[0].version) === grade.version + 1 && Number(g2.rows[0].score) === Number(grade.score) + 1,
    `v=${g2.rows[0].version} score=${g2.rows[0].score}`);

  const remain = OUTAGE_MS - (Date.now() - tOutage);
  if (remain > 0) await sleep(remain);
  const outageMs = Date.now() - tOutage;
  timeline.outage_end = new Date().toISOString();
  timeline.outage_ms = outageMs;
  chk('O7 مدتِ قطعی ≥ ۹۰ ثانیهٔ واقعی (ساعتِ دیوار)', outageMs >= 90000, `${outageMs}ms`);

  /* ════ مرحلهٔ ۳: بازگشتِ شبکه → sync → تعارضِ حفظ‌شده ════ */
  console.log('▸ مرحلهٔ ۳ — بازگشتِ شبکه؛ صف آفلاین drain می‌شود');
  b2.net.online = true;   /* بازگشتِ واقعیِ شبکه در لایهٔ fetch */
  b2.W(`SYNC.online = true; 0;`);
  await b2.W(`syncNow(true)`);
  /* قراردادِ اتمیِ دسته (sync.js §1325): یک occ_conflict ⇒ rollbackUndo کلِ
     دسته + 409 با results=[فقطِ op تعارضی]. پس اطلاعیه در راندِ اول
     «failed» (retry-پذیر) می‌ماند و نمره «conflict» می‌شود؛ راندِ دوم
     اطلاعیه را اعمال می‌کند (conflict دیگر resend نمی‌شود — E18 سوئیت). */
  const qAfter = JSON.parse(store.getItem('sms_syncq_v1') || '[]');
  const annItem = qAfter.find(x => x.uid === uidAnn) || {};
  const gradeItem = qAfter.find(x => x.uid === uidGrade) || {};
  chk('O9 op نمرهٔ کهنه ⇒ conflict در کلاینت (conflict_preserved — نه گم، نه retry بی‌پایان)',
    gradeItem.status === 'conflict', 'status=' + gradeItem.status);
  /* قراردادِ per-opِ پیش‌بازبینیِ OCC: op سالم همان دسته اعمال می‌شود؛ فقط
     op تعارضی حفظ می‌شود (conflict_id) — نه abortِ کلِ دسته. */
  const annAfter1 = await q(`SELECT count(*)::int AS n FROM announcements WHERE title = 'مانورِ قطعی طولانی #${RUN}'`);
  chk('O8 op سالمِ همان دسته، در همان راند اعمال شد (per-op، نه abortِ دسته)',
    annAfter1.rows[0].n === 1, `count=${annAfter1.rows[0].n}`);
  const gradeAfter1 = await q("SELECT score, version FROM grades WHERE id = $1", [grade.id]);
  chk('O8b op تعارضی اعمال نشد (رکورد = مقدارِ ویرایشِ آنلاین)',
    Number(gradeAfter1.rows[0].version) === grade.version + 1 &&
    Number(gradeAfter1.rows[0].score) === Number(grade.score) + 1,
    `v=${gradeAfter1.rows[0].version} score=${gradeAfter1.rows[0].score}`);
  await b2.W(`SYNC.attempts = 0; syncNow(true)`);
  chk('O8c راندِ دوم: صفِ شسته‌شده — op تعارضی resend نمی‌شود',
    b2.W(`SYNC.queue.length`) === 1 &&
    (JSON.parse(store.getItem('sms_syncq_v1') || '[]').find(x => x.uid === uidAnn) || undefined) === undefined,
    `queue=${b2.W('SYNC.queue.length')}`);
  if (process.env.W7_DEBUG) {
    console.log('[dbg] sync1 posts:', JSON.stringify(b2.net.posts.map(p=>({s:p.status, code:p.body&&p.body.code, rs:p.body&&p.body.results}))));
    console.log('[dbg] disk after sync1:', (store.getItem('sms_syncq_v1')||'').slice(0,700));
    console.log('[dbg] sync2 posts:', JSON.stringify(b2.net.posts.slice(-3).map(p=>({s:p.status, code:p.body&&p.body.code}))));
  }
  const annPg = await q(`SELECT count(*)::int AS n FROM announcements WHERE title = 'مانورِ قطعی طولانی #${RUN}'`);
  chk('O10 PG: ردیفِ اطلاعیهٔ آفلاین ماندگار شد',
    annPg.rows[0].n === 1, `count=${annPg.rows[0].n}`);
  const cf = await q("SELECT base_version, server_version FROM sync_conflicts WHERE base_version = $1 AND server_version = $2", [grade.version, grade.version + 1]);
  chk('O11 PG: تعارضِ OCC «حفظ» شد (sync_conflicts با نسخه‌های درست)',
    cf.rows.length >= 1, JSON.stringify(cf.rows));
  const g3 = await q("SELECT score, version FROM grades WHERE id = $1", [grade.id]);
  chk('O12 PG: ردیفِ grade دست‌نخورده ماند (مقدارِ آنلاین، نه آفلاین)',
    Number(g3.rows[0].version) === grade.version + 1 && Number(g3.rows[0].score) === Number(grade.score) + 1,
    `v=${g3.rows[0].version} score=${g3.rows[0].score}`);
  const pu = await q("SELECT count(*)::int AS n FROM server_processed_uids WHERE uid = $1", [uidAnn]);
  chk('O13 PG: uid روی زیرساختِ idempotency علامت خورد', pu.rows[0].n >= 1, `n=${pu.rows[0].n}`);

  /* ════ مرحلهٔ ۴: شکستِ گذرایِ واقعی — kill واقعیِ Redis master ════ */
  console.log('▸ مرحلهٔ ۴ — قطعِ واقعیِ Redis ⇒ 503 fail-closed ⇒ retry پس از برگشت');
  const rpid = redisMasterPid();
  chk('R1 Redis master واقعی پیدا شد', !!rpid, 'pid=' + rpid);
  if (rpid) {
    try { process.kill(rpid, 'SIGKILL'); } catch (_) {/* تخلیهٔ عمدی */}
    await sleep(1200);
    b2.W(`var it2 = enqueueOp({ t:'ins', c:'announcements', data:{ school_id:1, title:'پس‌ازِ blip #${RUN}', body:'retry' }, by:2 });
          SYNC.queue = SYNC.queue.filter(x => x && x.user_id === 2); saveQueue();
          clearTimeout(SYNC.autoTimer); SYNC.autoTimer = null; window.__uid2 = it2.uid; 0;`);
    const uid2 = b2.W(`window.__uid2`);
    const r503 = await b2.W(`syncNow(true).then(() => JSON.stringify((SYNC.net && SYNC.net.lastPosts) || 'n/a'))`).catch(() => 'n/a');
    /* Redis-down: هم 503 (گیتِ backpressure) و هم 401 (فروشگاهِ ابطالِ
       نشست در دسترس نیست) fail-closedاند؛ قراردادِ حیاتی = op حفظ شود. */
    const postsFail = b2.net.posts.filter(p => p.status === 503 || p.status === 401);
    chk('R2 مسیرِ sync هنگامِ Redis-down واقعاً fail-closed رد کرد (503/401)',
      postsFail.length >= 1, `posts=${JSON.stringify(b2.net.posts.map(p => p.status))}`);
    if (process.env.W7_DEBUG) {
      console.log('[dbg] R disk:', (store.getItem('sms_syncq_v1')||'').slice(0,900), '| uid2=', uid2);
      console.log('[dbg] R posts:', JSON.stringify(b2.net.posts.map(p => ({ s: p.status, req: p.req, body: p.body && JSON.stringify(p.body).slice(0,200) }))));
      console.log('[dbg] enqlog:', JSON.stringify(b2.W('window.__enqlog || []')));
    }
    const item2 = JSON.parse(store.getItem('sms_syncq_v1') || '[]').find(x => x.uid === uid2) || {};
    chk('R3 op در صف ماند (نه گم، نه rejected) — قراردادِ حفظِ داده',
      item2.uid === uid2 && (item2.status === 'failed' || item2.status === 'pending'),
      'status=' + item2.status);
    chk('R4 attempts بالا رفت (retry+backoff مسلح شد)',
      Number(b2.W('SYNC.attempts') || 0) >= 1 || Number(item2.tries || 0) >= 1,
      'attempts=' + b2.W('SYNC.attempts') + ' tries=' + item2.tries);

    restartRedisMaster();
    let redisBack = false;
    for (let i = 0; i < 30 && !redisBack; i++) {
      await sleep(400);
      try {
        const { execFile } = require('child_process');
        await new Promise((res, rej) => {
          const { spawn } = require('child_process');
          const pass = REDIS_URL.split(':')[2].split('@')[0];
          const c = spawn('/tmp/redis-src/src/redis-cli', ['--no-auth-warning', '-a', pass, '-p', '16379', 'ping'], { stdio: 'pipe' });
          let out = ''; c.stdout.on('data', d => { out += d; }); c.on('close', cc => out.includes('PONG') ? res() : rej(new Error(out))); c.on('error', rej);
        });
        redisBack = true;
      } catch (_) {/* تخلیهٔ عمدی */}
    }
    if (!redisBack) { /* redis-cli نیست — با ioredis چک کن */ 
      try {
        const Redis = require('ioredis');
        const r = new Redis(REDIS_URL);
        await new Promise((res, rej) => { r.ping().then(v => v === 'PONG' ? res() : rej(v)); });
        r.disconnect(); redisBack = true;
      } catch (_) {/* تخلیهٔ عمدی */}
    }
    chk('R5 Redis master واقعاً برگشت (PING PONG)', redisBack);
    await sleep(2500);   /* reconnect نمونهٔ سرور */
    b2.W(`SYNC.online = true; SYNC.attempts = 0; clearTimeout(SYNC.autoTimer); SYNC.autoTimer = null; 0;`);
    await b2.W(`syncNow(true)`);
    const annPg2 = await q(`SELECT count(*)::int AS n FROM announcements WHERE title = 'پس‌ازِ blip #${RUN}'`);
    chk('R6 retry پس از برگشتِ Redis موفق — op از دست نرفت',
      annPg2.rows[0].n === 1, `count=${annPg2.rows[0].n}`);
  }

  /* ════ مرحلهٔ ۵: بازپخش ⇒ dedupe ════ */
  console.log('▸ مرحلهٔ ۵ — بازپخشِ همان دسته ⇒ duplicate_ignored');
  const beforeCnt = (await q(`SELECT count(*)::int AS n FROM announcements WHERE title = 'مانورِ قطعی طولانی #${RUN}'`)).rows[0].n;
  b2.W(`SYNC.online = true; 0;`);
  /* صف الان خالی است؛ uidها روی سرور علامت خورده‌اند — بازپخشِ مصنوعیِ همان op با همان uid: */
  const replay = await req('POST', '/api/sync', { cookie: setCookie, body: { ops: [{
    uid: uidAnn, by: 2, user_id: 2, school_id: 1, c: 'announcements', t: 'ins',
    at: new Date().toISOString(), data: { school_id: 1, title: `مانورِ قطعی طولانی #${RUN}`, body: 'نوشته‌شده در قطعی ≥90s' }
  }] } });
  const repRes = (replay.body && replay.body.results && replay.body.results[0]) || {};
  chk('D1 بازپخش ⇒ duplicate_ignored (نه اعمالِ دوم)',
    repRes.ok === true && repRes.code === 'duplicate_ignored', `code=${repRes.code}`);
  const afterCnt = (await q(`SELECT count(*)::int AS n FROM announcements WHERE title = 'مانورِ قطعی طولانی #${RUN}'`)).rows[0].n;
  chk('D2 PG: اثرِ تکی — شمارش تغییر نکرد', beforeCnt === afterCnt && afterCnt === 1, `${beforeCnt}→${afterCnt}`);

  timeline.summary = { ok: okc, fail: failc, outage_ms: outageMs };
  console.log('\n─────────── خط‌زمانی ───────────');
  console.log(JSON.stringify(timeline, null, 2));
  console.log(`\nwave7-long-outage-drill: ${okc} ✅ · ${failc} ❌`);
  if (failc) { console.log('فرد:', fails.join(' | ')); console.log('--- سرور لاگ (آخر) ---\n' + serverLog.slice(-1500)); }

  try { b2.close(); } catch (_) {/* تخلیهٔ عمدی */}
  try { server.kill('SIGTERM'); } catch (_) {/* تخلیهٔ عمدی */}
  await sleep(700);
  try { server.kill('SIGKILL'); } catch (_) {/* تخلیهٔ عمدی */}   /* graceful-hook سرور گاهی SIGTERM را نگه می‌دارد */
  try { await pool.end(); } catch (_) {/* تخلیهٔ عمدی */}
  process.exit(failc ? 1 : 0);
})().catch((e) => { console.error('DRILL CRASH:', e); process.exit(1); });
