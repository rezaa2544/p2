#!/usr/bin/env node
/* W3 (2026-11-29) — گیتِ tenancy سخت‌گیرانه، اثباتِ واقعیِ دو-مود.
 *
 * قرارداد: پیش‌فرض (Legacy) تومبستونِ بدونِ school_id از pullِ مدرسه‌ای
 * عبور می‌کند؛ با PAYESH_TENANCY_STRICT=1 همان مسیر مثلِ strict anchorِ
 * موج‌۵ (dbquery.js) عمل می‌کند و تومبستونِ NULL-tenant پنهان می‌شود.
 * هر دو رفتار باید REAL و از مسیرِ HTTP واقعی (/api/v1/pull) اثبات شوند —
 * شکلِ SQL در syncdelta.tombstonesSql و فیلترِ JS در pull.js هم‌زمان
 * پوشش داده می‌شوند.
 *
 * اجرا: node tests/wave3-tenancy-strict.js
 * نیازمندی: DATABASE_URL (سرورِ PG زنده) + REDIS_URL (ریت‌لیمیتِ تولید).
 * خودش دو فرزند با دو مود spawn می‌کند و هر دو را می‌سنجد.
 */
'use strict';
const { spawnSync } = require('child_process');
const path = require('path');

function main() {
  const DATABASE_URL = process.env.DATABASE_URL || '';
  const REDIS_URL = process.env.REDIS_URL || '';
  if (!DATABASE_URL || !REDIS_URL) {
    console.error('❌ DATABASE_URL و REDIS_URL لازم است (اثبات روی PG/Redis زنده).');
    process.exit(2);
  }
  let ok = 0, fail = 0;
  const fails = [];
  const chk = (name, cond, extra) => {
    if (cond) { ok++; console.log('  ✅ ' + name); }
    else { fail++; fails.push(name); console.log('  ❌ ' + name + (extra ? ' — ' + String(extra).slice(0, 200) : '')); }
  };

  for (const mode of ['legacy', 'strict']) {
    const r = spawnSync(process.execPath, [__filename, '--child', mode], {
      encoding: 'utf8',
      timeout: 180000,
      env: Object.assign({}, process.env, { PAYESH_TENANCY_STRICT: mode === 'strict' ? '1' : '' }),
      cwd: path.join(__dirname, '..'),
    });
    let parsed = null;
    try { parsed = JSON.parse((r.stdout || '').split('__JSON__')[1].trim()); } catch (e) { /* intentional */ }
    console.log('\n▸ مودِ ' + mode + (parsed && parsed.shape ? ' (SQL: ' + parsed.shape + ')' : ''));
    chk(mode + ': بوتِ فرزند و pull واقعی', r.status === 0 && !!parsed, (r.stderr || '').split('\n').slice(-3).join(' | '));
    if (!parsed) continue;
    chk(mode + ': شکلِ SQLِ tombstonesSql با گیت هم‌خوان',
      mode === 'strict' ? /WHERE deleted_at > \$1 AND school_id = \$2 ORDER/.test(parsed.shape || '')
                        : /WHERE deleted_at > \$1 AND \(school_id IS NULL OR school_id = \$2\) ORDER/.test(parsed.shape || ''),
      parsed.shape);
    chk(mode + ': تومبستونِ مدرسهٔ دیگر (school_id=2) هرگز دیده نمی‌شود', parsed.crossTenantHidden === true, JSON.stringify(parsed.deleted));
    if (mode === 'legacy') {
      chk('legacy: تومبستونِ NULL-tenant دیده می‌شود (سازگاریِ Legacy)', parsed.nullTenantVisible === true, JSON.stringify(parsed.deleted));
    } else {
      chk('strict: تومبستونِ NULL-tenant پنهان می‌شود (strict anchor)', parsed.nullTenantVisible === false, JSON.stringify(parsed.deleted));
    }
  }

  console.log('\n────────────────────────────────────────────');
  console.log('wave3-tenancy-strict: ' + (ok + fail) + ' بررسی — ✅ ' + ok + ' · ❌ ' + fail);
  if (fail) { console.log('شکست‌ها:\n  - ' + fails.join('\n  - ')); process.exit(1); }
}

async function child(mode) {
  const fs = require('fs'), os = require('os');
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'payesh-w3-tenancy-'));
  fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'payesh.json'), path.join(TMP, 'store.json'));
  process.env.PAYESH_STORE = path.join(TMP, 'store.json');
  process.env.PAYESH_AUDIT = path.join(TMP, 'audit.log');
  process.env.PAYESH_KEY = path.join(TMP, 'jwt.key');
  process.env.PAYESH_DEMO_CODE = '1';
  process.env.PAYESH_SMS_COOLDOWN_S = '0';
  process.env.PAYESH_SMS_DAILY_CAP = '1000000';
  process.env.PAYESH_SMS_PHONE_LIMIT = '1000000';
  process.env.PAYESH_SMS_IP_LIMIT = '1000000';
  process.env.PAYESH_LOGIN_IP_LIMIT = '1000000';
  process.env.PAYESH_LOGIN_TRIES = '1000000';
  const { Client } = require('pg');
  const pgc = new Client({ connectionString: process.env.DATABASE_URL });
  await pgc.connect();
  const { server, store } = require('../server/index.js');
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const BASE = 'http://127.0.0.1:' + port;

  /* readiness gate: با DATABASE_URL/REDIS_URL، health تا اتصالِ PG/Redis
     503 می‌دهد (رفتارِ صحیح) — اول سلامتِ کامل، بعد درخواستِ واقعی. */
  for (let i = 0; i < 60; i++) {
    try {
      const h = await fetch(BASE + '/api/health').then((r) => r.json());
      if (h && h.ok === true) break;
    } catch (e) { /* intentional: هنوز آماده نیست */ }
    await new Promise((r) => setTimeout(r, 250));
  }

  // دو تومبستونِ تازه: یکی از مدرسهٔ دیگر (2)، یکی بدونِ tenant (NULL)
  const T1 = 910001, T2 = 910002;
  await pgc.query("DELETE FROM server_tombstones WHERE record_id IN ($1,$2)", [T1, T2]);
  await pgc.query(
    "INSERT INTO server_tombstones (collection, record_id, school_id, deleted_at) VALUES ('announcements',$1,2,now()), ('announcements',$2,NULL,now())",
    [T1, T2]);

  // لاگینِ واقعیِ مدیرِ مدرسهٔ ۱
  const j = (p, opts) => fetch(BASE + p, opts).then(async (r) => ({ s: r.status, b: await r.json().catch(() => null), h: r.headers }));
  const mgr = (store.users || []).find((u) => u.role === 'manager' && Number(u.school_id) === 1);
  const sc = await j('/api/auth/send-code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: mgr.phone }) });
  const lg = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: mgr.phone, code: String(sc.b.demo_code || ''), national_id: String(mgr.national_id) }) });
  const cookie = (lg.headers.get('set-cookie') || '').split(';')[0];

  // pullِ دلتای واقعی — تا رفعِ 503ِ گذرای AUTHORITY (hydrateِ control-plane
  // پس از سبزشدنِ health تمام می‌شود) پول می‌کنیم، بعد assert.
  const since = new Date(Date.now() - 60 * 1000).toISOString();
  let pr = null;
  for (let i = 0; i < 60; i++) {
    pr = await j('/api/v1/pull?since=' + encodeURIComponent(since) + '&collections=announcements', { headers: { cookie } });
    if (!(pr.s === 503 && pr.b && pr.b.code === 'AUTHORITY_UNAVAILABLE')) break;
    await new Promise((r) => setTimeout(r, 300));
  }
  if (pr.s !== 200) throw new Error('pull status=' + pr.s + ' ' + JSON.stringify(pr.b).slice(0, 120));
  const deleted = (pr.b && (pr.b.deleted_records || pr.b.deleted || pr.b.tombstones)) || [];

  const shape = (() => {
    const syncdelta = require('../server/syncdelta');
    return syncdelta.tombstonesSql({ sinceISO: since, schoolId: 1 }).sql.replace(/\s+/g, ' ');
  })();

  await pgc.query("DELETE FROM server_tombstones WHERE record_id IN ($1,$2)", [T1, T2]);
  await pgc.end();
  server.close();

  const out = {
    shape,
    deleted: deleted.map((d) => ({ c: d.c, id: d.id })),
    crossTenantHidden: !deleted.some((d) => Number(d.id) === T1),
    nullTenantVisible: deleted.some((d) => Number(d.id) === T2),
  };
  console.log('__JSON__' + JSON.stringify(out));
}

if (process.argv.includes('--child')) {
  const mode = process.argv[process.argv.indexOf('--child') + 1];
  process.env.PAYESH_TENANCY_STRICT = mode === 'strict' ? '1' : '';
  child(mode).then(() => process.exit(0)).catch((e) => { console.error('CHILD FATAL', e && e.message); process.exit(1); });
} else {
  main();
}
