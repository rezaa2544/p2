# DRILL LOG — SI-013 REAL CREDENTIAL ROTATION — 2026-11-29

**Level: REAL — secrets were actually rotated live and the old values verified REJECTED.**
Executed under explicit owner direction (owner tasks performed by the agent on
the owner's behalf, 2026-11-29). No secret value is written here or anywhere
repo-tracked; env files are gitignored (verified via `git check-ignore`) mode 600.

## Redis (master :16379 + replica :16380)
1. `CONFIG SET requirepass <new>` on master (live, zero downtime).
2. `CONFIG SET masterauth <new>` + `CONFIG SET requirepass <new>` on replica,
   then `REPLICAOF 127.0.0.1 16379` to force re-auth/re-attach.
3. Verified with NEW pass: `role:slave | master_link_status:up`; replicated
   probe key read back from the replica after rotation.
4. Verified OLD pass **rejected** on the master (`old-pass-rejected: OK`).
5. `infra/redis/.env.sentinel` rewritten (`REDIS_PASSWORD` + `REDIS_MASTER_PORT`),
   chmod 600, gitignored.

## PostgreSQL (primary = promoted node :15433)
1. `ALTER ROLE postgres WITH PASSWORD '<new>'` on the new primary.
2. Verified in catalog: `pg_authid.rolpassword` changed
   (`… → SCRAM-SHA-256$40…`, recorded as changed=YES — hash prefix only).
3. `infra/postgres/.env.ha` rewritten (`PGHA_PASSWORD`, `PGHA_REPLICATION_PASSWORD`,
   `PGHA_PORT=15433`), chmod 600, gitignored.
4. Replication unaffected (local pg_hba trust for the streaming user) —
   standby stayed `streaming` through the rotation.

## Post-rotation sanity
- `tools/m15-01-build-registry.js --selftest` OK (with env-driven ports).
- Demo server (`:8899/api/health`) still `ok:true` after both rotations.
- The full collect pipeline re-ran against the rotated secrets + promoted
  primary (see registry evidence commit bound to this day).
