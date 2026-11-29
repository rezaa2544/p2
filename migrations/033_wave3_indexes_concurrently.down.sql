-- rollback 033: drop the seven Wave 3 keyset indexes (they remain declared
-- in server/schema.sql and in 007; re-running 007 or schema.sql recreates
-- them non-concurrently).
BEGIN;
DROP INDEX IF EXISTS idx_users_school_role_id;
DROP INDEX IF EXISTS idx_users_role_school_id;
DROP INDEX IF EXISTS idx_classes_school_grade_id;
DROP INDEX IF EXISTS idx_attendance_school_date_id;
DROP INDEX IF EXISTS idx_attendance_student_date_id;
DROP INDEX IF EXISTS idx_grades_school_id_id;
DROP INDEX IF EXISTS idx_grades_school_student_id;
COMMIT;
