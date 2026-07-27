-- =============================================================================
-- 004a — HANYA tambah enum 'admin' (jalankan SENDIRI, lalu tunggu Success)
-- Jangan gabung dengan UPDATE/policy yang memakai 'admin' di query yang sama.
-- =============================================================================

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'user_role' AND e.enumlabel = 'admin'
  ) THEN
    ALTER TYPE user_role ADD VALUE 'admin';
  END IF;
END $$;

-- Cek: harus muncul baris 'admin'
SELECT e.enumlabel
FROM pg_enum e
JOIN pg_type t ON e.enumtypid = t.oid
WHERE t.typname = 'user_role'
ORDER BY e.enumsortorder;
