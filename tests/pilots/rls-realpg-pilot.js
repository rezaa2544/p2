'use strict';
/* tests/pilots/rls-realpg-pilot.js — ردیف ۵۲ (RLS-REALPG-PILOT): پایلوتِ یک‌بارمصرفِ
   جداسازیِ tenant با PostgreSQL واقعی روی Testcontainers.
   ────────────────────────────────────────────────────────────────────────
   دامنهٔ ثابت (تصمیم مالک، ثبت در تسک ۵۲):
   - فقط ۳ سناریوی نشتِ بین‌مدرسه‌ای (S1..S3) + مسیرِ مدیریتی (S4) روی PostgreSQL واقعی
     با مایگریشنِ 030_rls_tenant_isolation.sql (عیناً، بدونِ تغییر) — نه مهاجرتِ کل تست‌ها.
   - نقشِ اپلیکیشن (نه سوپریوزر، نه مالک جدول) — همان چیزی که سرورِ واقعی با اتصالِ عادی می‌بیند.
   - FORCE RLS + سیاستِ واقعی (USING/WITH CHECK روی current_setting('payesh.tenant', true)).
   - برای هر سناریو یک خطِ مقایسه با pg-mem ثبت می‌شود (نقطهٔ کورِ pg-mem مستند شود).
   - معیار توقف: همهٔ سناریوها امن + ثبتِ آنچه pg-mem پنهان می‌کند ⇒ «اطمینان حاصل شد»
     و پایلوت همان‌جا تمام است. اگر نشتِ واقعی پیدا شد ⇒ خروجیِ قرمز + تسکِ اصلاحی جدا.
   - Docker/دیمون در دسترس نباشد ⇒ self-skip صادقانه (الگوی wave3-parity؛ NOT-RUN هرگز PASS نیست).

   Run (نیازمند Docker):  node tests/pilots/rls-realpg-pilot.js
   Evidence doc:          docs/DRILL_LOG_R52_RLS_REALPG_PILOT_2026-11-29.md
   این پرونده در tests/pilots/ است تا رانِرِ canonical (ls tests/*.js) آن را به‌عنوان
   گِیتِ هر کامیت اجرا نکند — ارتقا به گِیت فقط با تسکِ جدا (اجتناب از گِیتِ سنگینِ داکری). */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const MIG = path.join(ROOT, 'migrations', '030_rls_tenant_isolation.sql');

let ok = 0, fail = 0, skip = 0;
function chk(name, cond, extra) {
  if (cond) { ok++; console.log('  ✅ ' + name); }
  else { fail++; console.log('  ❌ ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function sk(name, why) { skip++; console.log('  ⏭️ ' + name + ' (' + why + ')'); }
/* مقایسهٔ یک‌خطی pg-mem: ثبتِ رفتار، نه قضاوت */
const pgmemLines = [];
function pgmem(note) { pgmemLines.push(note); console.log('  📎 pg-mem: ' + note); }

async function main() {
  console.log('\n▸ RLS-REALPG-PILOT — ردیف ۵۲: جداسازیِ tenant روی PostgreSQL واقعی (Testcontainers)');
  const headSha = (() => {
    try { return require('child_process').execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim(); }
    catch (_) { return 'unknown'; }
  })();
  console.log('  HEAD: ' + headSha);
  console.log('  Migration: migrations/030_rls_tenant_isolation.sql (عیناً، بدونِ تغییر)');

  /* ── ابزار در دسترس؟ (قبل از هر منبعی — skip بدونِ cleanup) ── */
  let PostgreSqlContainer;
  try { ({ PostgreSqlContainer } = require('@testcontainers/postgresql')); }
  catch (e) {
    sk('S1..S4 (PostgreSQL واقعی)', 'بارگذاریِ @testcontainers/postgresql ناموفق: ' + (e && e.message ? String(e.message).slice(0, 160) : String(e)) + ' — NOT-RUN هرگز PASS نیست');
    return summary(null, null, null);
  }
  try {
    require('child_process').execFileSync('docker', ['info', '--format', 'ok'], { stdio: 'pipe', timeout: 20000 });
  } catch (_) {
    sk('S1..S4 (PostgreSQL واقعی)', 'Docker daemon در دسترس نیست — self-skip صادقانه؛ NOT-RUN هرگز PASS نیست');
    return summary(null, null, null);
  }

  const { Pool } = require('pg');
  const IMAGE = process.env.RLS_PILOT_PG_IMAGE || 'postgres:16-alpine';
  console.log('  Image: ' + IMAGE + ' (@testcontainers/postgresql)');

  let container = null, adminPool = null, appPool = null;
  try {
    /* ── کانتینر واقعی ── */
    const started = Date.now();
    container = await new PostgreSqlContainer(IMAGE).withDatabase('payesh_pilot').start();
    const csAdmin = 'postgresql://' + container.getUsername() + ':' + encodeURIComponent(container.getPassword()) +
      '@' + container.getHost() + ':' + container.getMappedPort(5432) + '/' + container.getDatabase();
    console.log('  Container started in ' + ((Date.now() - started) / 1000).toFixed(1) + 's (mapped port ' + container.getMappedPort(5432) + ')');
    adminPool = new Pool({ connectionString: csAdmin, connectionTimeoutMillis: 10000 });
    const ver = await adminPool.query('SHOW server_version');
    const pgVer = ver.rows[0].server_version;
    console.log('  server_version: ' + pgVer);

    /* ── اسکیمای مینیمالِ دو مدرسه (بازسازیِ واقعیتِ دامنه) ── */
    await adminPool.query(`
      CREATE TABLE schools (id int PRIMARY KEY, name text NOT NULL);
      CREATE TABLE report_logs (
        id bigserial PRIMARY KEY,
        school_id int NOT NULL REFERENCES schools(id),
        kind text NOT NULL,
        payload text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      INSERT INTO schools (id, name) VALUES (1, 'school-A'), (2, 'school-B');
      INSERT INTO report_logs (school_id, kind, payload) VALUES
        (1, 'attendance', 'row-A1'), (1, 'attendance', 'row-A2'), (2, 'attendance', 'row-B1');

      CREATE ROLE payesh_app LOGIN PASSWORD 'app_pw_pilot';   -- نقشِ اپ: نه سوپریوزر، نه مالکِ جدول
      GRANT CONNECT ON DATABASE payesh_pilot TO payesh_app;
      GRANT USAGE ON SCHEMA public TO payesh_app;
      GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO payesh_app;
      GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO payesh_app;
    `);

    /* ── مایگریشن ۰۳۰ عیناً ── */
    await adminPool.query(fs.readFileSync(MIG, 'utf8'));

    /* در تولید، مسیرِ مدیریتی با اتصالِ مالک/سوپریوزر کار می‌کند؛ اینجا
       مینیممِ همان دسترسی به payesh_admin داده می‌شود تا SET ROLE معنا‌دار باشد.
       (تنظیمِ پایلوت است — مایگریشنِ ۰۳۰ دست‌نخورده.) */
    await adminPool.query('GRANT SELECT ON ALL TABLES IN SCHEMA public TO payesh_admin');

    /* R0: وضعیتِ RLS پس از مایگریشن — مطابقِ دامنهٔ مایگریشن (فقط جداولِ دارایِ school_id) */
    const rls = await adminPool.query(`
      SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r'
      ORDER BY c.relname`);
    const byName = Object.fromEntries(rls.rows.map((r) => [r.relname, r]));
    console.log('\n— R0: وضعیتِ RLS پس از مایگریشن ۰۳۰ —');
    chk('R0a: report_logs دارایِ ENABLE+FORCE RLS است',
      byName.report_logs && byName.report_logs.relrowsecurity && byName.report_logs.relforcerowsecurity);
    chk('R0b: schools بی‌RLS است (بدونِ ستونِ school_id ⇒ خارج از دامنهٔ مایگریشن — رفتارِ ثبت‌شده)',
      byName.schools && !byName.schools.relrowsecurity);
    const pol = await adminPool.query(`SELECT cmd, qual, with_check FROM pg_policies WHERE policyname = 'tenant_isolation' AND tablename = 'report_logs'`);
    chk('R0c: policy «tenant_isolation» روی report_logs با USING و WITH CHECK ثبت شده است',
      pol.rows.length === 1 && !!pol.rows[0].qual && !!pol.rows[0].with_check);

    /* اتصالِ اپ — دقیقاً با نقشِ payesh_app */
    appPool = new Pool({ connectionString: csAdmin.replace(/\/\/[^/@:]+:[^@]+@/, '//payesh_app:app_pw_pilot@'), connectionTimeoutMillis: 10000 });

    /* هر سناریو روی client اختصاصی: SET رویِ اتصالِ همانِ سناریو می‌ماند (Pool نشست ندارد) */
    const appClient = await appPool.connect();
    const admClient = await adminPool.connect();
    try {
      const who = await appClient.query('SELECT current_user, session_user');
      chk('R0d: اتصالِ سناریوها با payesh_app است',
        who.rows[0].current_user === 'payesh_app' && who.rows[0].session_user === 'payesh_app', JSON.stringify(who.rows[0]));
      const appIsSuper = await appClient.query('SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = current_user');
      chk('R0e: payesh_app نه سوپریوزر است و نه BYPASSRLS', !appIsSuper.rows[0].rolsuper && !appIsSuper.rows[0].rolbypassrls);

      /* ── S1: fail-closed — بدونِ SET tenant هیچ سطری دیده/نوشته نمی‌شود ── */
      console.log('\n— S1: fail-closed (بدونِ SET payesh.tenant) —');
      {
        const c = await appClient.query('SELECT count(*)::int AS n FROM report_logs');
        chk('S1a: SELECT بدونِ tenant = 0 سطر', c.rows[0].n === 0, 'n=' + c.rows[0].n + ' ⇒ نشتِ خواندن');
        let writeErr = null;
        try { await appClient.query("INSERT INTO report_logs (school_id, kind, payload) VALUES (1, 'attendance', 's1-write')"); }
        catch (e) { writeErr = e; }
        chk('S1b: INSERT بدونِ tenant رد می‌شود (WITH CHECK ⇒ fail-closed)', !!writeErr,
          writeErr ? String(writeErr.message).slice(0, 100) : 'INSERT بی‌خطا ⇒ نشتِ نوشتن');
        pgmem('S1 — pg-mem سیاستِ RLS ندارد: همان SELECT همهٔ ۳ سطر را می‌بیند و همان INSERT می‌پذیرد (کورِ کامل).');
      }

      /* ── S2: جداسازیِ خواندنِ متقاطع ── */
      console.log('\n— S2: جداسازیِ خواندن (tenant=1 ⇒ فقط A؛ tenant=2 ⇒ فقط B) —');
      {
        await appClient.query("SET payesh.tenant = '1'");
        const a = await appClient.query('SELECT count(*)::int AS n, min(school_id) AS mn, max(school_id) AS mx FROM report_logs');
        chk('S2a: tenant=1 ⇒ فقط ۲ سطرِ مدرسهٔ ۱', a.rows[0].n === 2 && a.rows[0].mn === 1 && a.rows[0].mx === 1, JSON.stringify(a.rows[0]));
        await appClient.query("SET payesh.tenant = '2'");
        const b = await appClient.query('SELECT count(*)::int AS n, min(school_id) AS mn, max(school_id) AS mx FROM report_logs');
        chk('S2b: tenant=2 ⇒ فقط ۱ سطرِ مدرسهٔ ۲', b.rows[0].n === 1 && b.rows[0].mn === 2 && b.rows[0].mx === 2, JSON.stringify(b.rows[0]));
        await appClient.query("RESET payesh.tenant");
        pgmem('S2 — pg-mem: SET payesh.tenant بی‌اثر است؛ SELECT همیشه هر ۳ سطرِ هر دو مدرسه را برمی‌گرداند (نشتِ خواندنِ نامرئی برایِ تست‌های pg-mem).');
      }

      /* ── S3: جداسازیِ نوشتنِ متقاطع (WITH CHECK) ── */
      console.log('\n— S3: جداسازیِ نوشتن (tenant=1 ⇒ سطرِ مدرسهٔ B رد می‌شود) —');
      {
        await appClient.query("SET payesh.tenant = '1'");
        let insErr = null;
        try { await appClient.query("INSERT INTO report_logs (school_id, kind, payload) VALUES (2, 'attendance', 's3-cross')"); }
        catch (e) { insErr = e; }
        chk('S3a: INSERT با school_id=2 تحتِ tenant=1 رد می‌شود', !!insErr,
          insErr ? String(insErr.message).slice(0, 100) : 'INSERT بی‌خطا ⇒ نشتِ نوشتن');
        let updErr = null;
        try { await appClient.query("UPDATE report_logs SET payload='s3-upd' WHERE school_id = 2"); }
        catch (e) { updErr = e; }
        const up = updErr ? -1 : (await appClient.query("SELECT count(*)::int AS n FROM report_logs WHERE payload='s3-upd'")).rows[0].n;
        chk('S3b: UPDATE متقاطع اثری ندارد (سطرِ B تحتِ tenant=1 نامرئی)', up === 0, updErr ? String(updErr.message).slice(0, 100) : 'affected=' + up);
        const truth = await admClient.query("SELECT count(*)::int AS n FROM report_logs WHERE payload IN ('s3-cross','s1-write','s3-upd')");
        chk('S3c: هیچ سطرِ تزریقی/به‌روزشده‌ای در پایگاه باقی نمانده (بررسی از مسیرِ مدیریتی)', truth.rows[0].n === 0, 'n=' + truth.rows[0].n);
        await appClient.query("RESET payesh.tenant");
        await appClient.query("SET payesh.tenant = '2'");
        const b2 = await appClient.query('SELECT count(*)::int AS n, count(DISTINCT school_id)::int AS s, max(payload) AS p FROM report_logs');
        chk('S3d: شمارشِ نهایی از دیدِ tenant=2: فقط ۱ سطرِ Bِ سالم', b2.rows[0].n === 1 && b2.rows[0].s === 1 && b2.rows[0].p === 'row-B1', JSON.stringify(b2.rows[0]));
        await appClient.query("RESET payesh.tenant");
        pgmem('S3 — pg-mem: WITH CHECK ندارد؛ INSERT و UPDATE متقاطع هر دو می‌پذیرند (نشتِ نوشتنِ نامرئی).');
      }

      /* ── S4: مسیرِ مدیریتی (معیار ۴ برگه): payesh_admin با BYPASSRLS همه را می‌بیند ── */
      console.log('\n— S4: مسیرِ مدیریتی (payesh_admin NOLOGIN BYPASSRLS — از طریقِ SET ROLE) —');
      {
        await admClient.query('SET ROLE payesh_admin');
        const adm = await admClient.query('SELECT count(*)::int AS n, count(DISTINCT school_id)::int AS s FROM report_logs');
        chk('S4: payesh_admin همهٔ ۳ سطرِ هر دو مدرسه را می‌بیند (مسیرِ مهاجرت/ابزار باز است)',
          adm.rows[0].n === 3 && adm.rows[0].s === 2, JSON.stringify(adm.rows[0]));
        await admClient.query('RESET ROLE');
        pgmem('S4 — pg-mem: مفهومِ BYPASSRLS ندارد؛ تمایزِ مسیرِ مدیریتی اصلاً مدل نمی‌شود.');
      }
    } finally {
      appClient.release();
      admClient.release();
    }

    return summary(pgVer, IMAGE, headSha);
  } finally {
    if (appPool) { try { await appPool.end(); } catch (_) {} }
    if (adminPool) { try { await adminPool.end(); } catch (_) {} }
    if (container) { try { await container.stop({ timeout: 10000 }); } catch (_) {} }
  }
}

function summary(pgVer, image, headSha) {
  console.log('\n────────────────────────────────────────────────────');
  console.log('RLS-REALPG-PILOT: ' + ok + ' ✅ / ' + fail + ' ❌ / ' + skip + ' ⏭️' +
    (pgVer ? ' — PostgreSQL ' + pgVer + ' (image ' + image + ', HEAD ' + headSha + ')' : ''));
  if (pgmemLines.length) {
    console.log('— مقایسهٔ یک‌خطی با pg-mem (نقطهٔ کور) —');
    for (const l of pgmemLines) console.log('  ' + l);
  }
  if (fail) {
    console.log('\n::error::نشتِ واقعی بین‌مدرسه‌ای روی PostgreSQL واقعی یافت شد — تسکِ اصلاحی جدا لازم است (طبق معیارِ توقفِ تسک ۵۲).');
    process.exitCode = 1;
  } else if (skip === 0) {
    console.log('\nاطمینان حاصل شد: هیچ نشتی بین‌مدرسه‌ای روی PostgreSQL واقعی یافت نشد؛ نقطه‌هایِ کورِ pg-mem ثبت شد — پایلوت در همین‌جا تمام است (معیارِ توقفِ تسک ۵۲).');
  } else {
    console.log('\nNOT-RUN صادقانه: پایلوت اجرا نشد — هرگز به‌عنوان PASS شمرده نمی‌شود (False-Green Law).');
  }
}

main().catch((e) => { console.error('CRASH', e && (e.stack || e.message || e)); process.exit(2); });
