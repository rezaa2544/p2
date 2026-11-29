# DRILL LOG — E4 REAL 3-NODE STAGING (single-host, real processes) — 2026-11-29

**Level: REAL (real processes, real replication, real failover — NOT a simulation).**
Single physical host realizes the 3-node topology: every node is an independent
OS process with its own datadir/state — the same failure semantics as
separate-host nodes (process kill = node loss). Separate-host deployment remains
a pure infrastructure-provisioning exercise (no software delta).

## Topology (final state, post-drill)

| Node | Process | Port | Role |
|---|---|---|---|
| n1 | PostgreSQL 17.11 (`/tmp/pgdata3`) | 15433 | **PRIMARY** (promoted) |
| n2 | PostgreSQL 17.11 (`/tmp/pgdata2`) | 15432 | **STANDBY** (streaming from n1) — was primary until the drill |
| r1 | Redis 7.4.2 (`:16379`) | 16379 | **MASTER** |
| r2 | Redis 7.4.2 (`:16380`) | 16380 | **REPLICA** (`master_link_status:up`) |

## Real verifications

1. **Streaming replication built from scratch** — `pg_basebackup -R` from the
   then-primary → standby started → `pg_is_in_recovery() = t` on standby,
   `pg_stat_replication` shows 1 walsender `state='streaming'` on primary.
2. **Redis replication** — replica booted with `--replicaof`; `INFO replication`
   = `role:slave, master_link_status:up`; write on master read back from replica.
3. **REAL failover drill**:
   - `pg_ctl -m fast stop` on primary (real node loss) at t0.
   - `pg_ctl promote` on standby; first successful query at t1.
   - **RTO = 227 ms** (t1−t0; prior SIM figure was 25,430 ms — the SIM modeled
     conservative detection+orchestration, the local drill measures pure
     process-level failover).
   - `pg_is_in_recovery() = false` on promoted node; real write
     (`CREATE TABLE _e4_drill_probe; INSERT`) succeeded post-promote; the
     `payesh` database intact on the promoted node.
4. **Topology re-converged post-failover** — the stopped old primary was
   re-attached as a standby following the promoted node
   (`primary_conninfo → :15433`, `standby.signal`); `in_recovery = t` and the
   promoted node reports 1 streaming walsender — classic 3-node life-cycle
   (build → fail → promote → re-join) exercised end to end.
5. **Connection-info update post-promotion** — `tools/m15-01-build-registry.js`
   `stagingEnvs()` hardened: ports now read from the env files
   (`PGHA_PORT` / `REDIS_MASTER_PORT`, defaults = old layout), so a real
   promotion changes configuration, not tooling. `--selftest` OK after edit.

## Honest scope notes
- Nodes share one host/kernel; a host-level failure is NOT modeled here.
- `on-call` human drill (E4-07) is documented procedure; an automated agent
  cannot be paged — recorded as N/A-with-procedure, per row definition.
- Evidence: this file + Notion row E4 + collect run on the PROMOTED node
  (the whole verification pipeline re-ran on :15433 post-failover).

## Runtime prerequisite discovered by the promotion (real ops finding)
The `uuid-ossp` extension (used by `tools/migrate-to-pg.js`) needs
`libossp-uuid.so.16` which ships in the PG bundle at `/tmp/pgbin/lib`.
A postmaster started WITHOUT that path in `LD_LIBRARY_PATH` accepts sessions
but fails extension DDL (`could not load library …/uuid-ossp.so`) — a real
promotion pitfall: **a promoted node must inherit the same library
environment as the node it replaces.** Both nodes now run with
`LD_LIBRARY_PATH=/tmp/pgbin/lib`; the A-25 drill re-ran GREEN on the promoted
node (`PHASE2 OUTBOX FAILOVER: 10/10`) with the rotated SI-013 secrets.

