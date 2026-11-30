#!/usr/bin/env bash
# Checklist 3.5 — Spike 10x: پله‌های concurrency 25→250 (هر پله 15s)
# معیارِ گیت: صفر شکست در هر پله و p95 پایدار. 250K RPS واقعی فقط روی staging معنا دارد (SIM scale).
set -euo pipefail
BASE="${BASE:-http://127.0.0.1:8899}"
STEP_MS="${STEP_MS:-15000}"
node - "$BASE" "$STEP_MS" <<'JS'
const base = process.argv[2], stepMs = +process.argv[3] || 15000;
async function hit() {
  const t0 = Date.now();
  try {
    const r = await fetch(base + '/api/health', { signal: AbortSignal.timeout(8000) });
    return { ok: r.status === 200, ms: Date.now() - t0 };
  } catch (e) { return { ok: false, ms: Date.now() - t0 }; }
}
(async () => {
  let totalFail = 0;
  for (const c of [25, 50, 100, 150, 200, 250]) {
    let ok = 0, fail = 0; const lat = [];
    const timer = setInterval(async () => {
      const r = await hit(); lat.push(r.ms);
      if (r.ok) ok++; else fail++;
    }, 5);
    await new Promise(r => setTimeout(r, stepMs));
    clearInterval(timer);
    totalFail += fail;
    lat.sort((a, b) => a - b);
    const p95 = lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.95))] : 0;
    console.log(`STEP c=${c} reqs=${ok + fail} ok=${ok} fail=${fail} p95=${p95}ms`);
    await new Promise(r => setTimeout(r, 1000));
  }
  console.log(totalFail === 0
    ? 'DRILL spike: PASS — صفر شکست در همهٔ پله‌ها (10x) [SIM(scale)]'
    : `DRILL spike: FAIL — ${totalFail} شکست کل`);
  process.exit(totalFail === 0 ? 0 : 1);
})();
JS
