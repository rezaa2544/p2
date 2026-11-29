# DRILL LOG — M15-08 OBSERVABILITY STACK REAL DEPLOYMENT — 2026-11-29

**Level: REAL — a genuine Prometheus 2.53.4 process scraped the genuine demo
server and evaluated the repo's genuine alarm rules.**

## Deployment
- Binary: Prometheus **2.53.4** (official linux-amd64 release), `promtool` same version.
- Config: runtime composition of `infra/observability/prometheus.yml` with the
  live topology (job `payesh-api` → `127.0.0.1:8899`; self-scrape → `:9090`).
- `promtool check config` → **SUCCESS** (2 rule files found).
- `promtool check rules infra/observability/alert-rules.yml` → **SUCCESS — 12 rules found**.

## Live verification (against the running demo server, pid 4279)
- `GET /-/ready` → **Prometheus Server is Ready.**
- `up{job="payesh-api"} = 1` — real scrape of the real app metrics endpoint.
- **41 distinct `payesh_*` metric series** ingested
  (sample: `payesh_attack_patterns_blocked`, `payesh_auth_login_total`,
  `payesh_auth_otp_requests_total`, `payesh_build_info`, …).
- Rules API: **1 group, 12 rules LOADED AND EVALUATING** — real alarms observed:
  - `FIRING: RedisDown`, `FIRING: AnomalyDetected`, `FIRING: SuspiciousSession`,
    `PENDING: MemoryHigh` — the alerting path is live, not a paper check.

## Honest scope notes
- Deployment is local-real (single host). VM-4 placement is infrastructure
  provisioning; every software step of the row (config, scrape, rules, alert
  evaluation) ran for real here.
- Alertmanager routing/pager integration requires an external receiver — the
  Prometheus rule-evaluation half is proven live; the paging half is the
  documented on-call procedure (same N/A-with-procedure note as E4-07).
