-- Rollback of 031_wave9_schools_active.sql
BEGIN;
DROP INDEX IF EXISTS idx_schools_active_id;
COMMIT;
