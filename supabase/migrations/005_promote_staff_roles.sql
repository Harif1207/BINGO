-- =============================================================================
-- 005 — Promosikan akun seed (jalan AFTER 004a + 004b Success)
-- =============================================================================

-- Pastikan enum admin sudah ada
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'user_role' AND e.enumlabel = 'admin'
  ) THEN
    RAISE EXCEPTION 'Enum admin belum ada. Jalankan dulu 004a_add_admin_enum.sql sendirian, lalu coba lagi.';
  END IF;
END $$;

UPDATE public.profiles
SET role = 'admin', name = 'Admin BinGo Palembang', updated_at = NOW()
WHERE email = 'admin@bingo.palembang';

UPDATE public.profiles
SET role = 'collector', updated_at = NOW()
WHERE email IN ('petugas1@bingo.palembang', 'petugas2@bingo.palembang');

SELECT email, role, name FROM public.profiles
WHERE email LIKE '%@bingo.palembang'
ORDER BY role, email;
