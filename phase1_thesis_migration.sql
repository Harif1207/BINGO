-- =============================================================================
-- BinGo! Phase 1 — Thesis Defense Database Migration (BULLETPROOF)
-- =============================================================================
-- Cara pakai: Supabase Dashboard → SQL Editor → New query → paste SELURUH file → Run
--
-- Idempotent: aman dijalankan ulang (IF NOT EXISTS / DROP POLICY IF EXISTS).
-- Tidak memakai ADD VALUE enum di sini (hindari error transaksi Postgres).
--
-- Audit skema (lokal):
--   - types/supabase.ts      → TIDAK ADA
--   - types/database.ts      → profiles, smart_bins, pickup_requests, tasks
--   - supabase/migrations/   → ada (001 … 006)
--   - MCP Supabase           → tidak tersedia di environment ini
--
-- Catatan RLS penting:
--   JANGAN pakai (auth.jwt() ->> 'role') untuk admin/collector.
--   Di Supabase, claim JWT "role" = 'authenticated' / 'anon', BUKAN role app.
--   Role app ada di public.profiles.role → dibaca lewat SECURITY DEFINER
--   function public.current_profile_role() agar tidak infinite recursion.
-- =============================================================================

-- ---------- 0) Extensions (uuid) ----------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------- 1) profiles.eco_points ----------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'eco_points'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN eco_points INTEGER NOT NULL DEFAULT 0;
  END IF;
END $$;

-- ---------- 2) tasks.accepted_at ----------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'tasks'
      AND column_name = 'accepted_at'
  ) THEN
    ALTER TABLE public.tasks
      ADD COLUMN accepted_at TIMESTAMPTZ;
  END IF;
END $$;

-- ---------- 3) complaints table ----------
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT,
  description TEXT NOT NULL,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Pastikan kolom ada jika tabel sudah pernah dibuat versi lama
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'complaints' AND column_name = 'user_name'
  ) THEN
    ALTER TABLE public.complaints ADD COLUMN user_name TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'complaints' AND column_name = 'photo_url'
  ) THEN
    ALTER TABLE public.complaints ADD COLUMN photo_url TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'complaints' AND column_name = 'status'
  ) THEN
    ALTER TABLE public.complaints ADD COLUMN status TEXT NOT NULL DEFAULT 'open';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'complaints' AND column_name = 'resolved_at'
  ) THEN
    ALTER TABLE public.complaints ADD COLUMN resolved_at TIMESTAMPTZ;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS complaints_user_id_idx ON public.complaints (user_id);
CREATE INDEX IF NOT EXISTS complaints_status_idx ON public.complaints (status);
CREATE INDEX IF NOT EXISTS complaints_created_at_idx ON public.complaints (created_at DESC);

-- ---------- 4) Fix profile RLS recursion + helper role ----------
-- SECURITY DEFINER: baca role sendiri tanpa memicu policy profiles lagi.
CREATE OR REPLACE FUNCTION public.current_profile_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_profile_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_profile_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_profile_role() TO anon;

-- Pastikan policy "own profile" tetap ada
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Hapus policy lama yang menyebabkan recursion (EXISTS ke profiles)
DROP POLICY IF EXISTS "Collectors can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view all profiles" ON public.profiles;

CREATE POLICY "Staff can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (public.current_profile_role() IN ('collector', 'admin'));

-- Samakan policy staff di tabel terkait (hindari EXISTS recursion juga)
DROP POLICY IF EXISTS "Collectors can update bins" ON public.smart_bins;
DROP POLICY IF EXISTS "Staff can update bins" ON public.smart_bins;
CREATE POLICY "Staff can update bins"
  ON public.smart_bins
  FOR UPDATE
  TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can view all pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can view all pickup requests" ON public.pickup_requests;
CREATE POLICY "Staff can view all pickup requests"
  ON public.pickup_requests
  FOR SELECT
  TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can update pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can update pickup requests" ON public.pickup_requests;
CREATE POLICY "Staff can update pickup requests"
  ON public.pickup_requests
  FOR UPDATE
  TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can manage tasks" ON public.tasks;
DROP POLICY IF EXISTS "Staff can manage tasks" ON public.tasks;
CREATE POLICY "Staff can manage tasks"
  ON public.tasks
  FOR ALL
  TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

-- ---------- 5) RLS complaints ----------
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert own complaints" ON public.complaints;
DROP POLICY IF EXISTS "Users can view own complaints" ON public.complaints;
DROP POLICY IF EXISTS "Users can select own complaints" ON public.complaints;
DROP POLICY IF EXISTS "Admins can view all complaints" ON public.complaints;
DROP POLICY IF EXISTS "Admins can update all complaints" ON public.complaints;
DROP POLICY IF EXISTS "Admins can select all complaints" ON public.complaints;

CREATE POLICY "Users can insert own complaints"
  ON public.complaints
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own complaints"
  ON public.complaints
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all complaints"
  ON public.complaints
  FOR SELECT
  TO authenticated
  USING (public.current_profile_role() = 'admin');

CREATE POLICY "Admins can update all complaints"
  ON public.complaints
  FOR UPDATE
  TO authenticated
  USING (public.current_profile_role() = 'admin')
  WITH CHECK (public.current_profile_role() = 'admin');

-- ---------- 6) Grants ----------
GRANT SELECT, INSERT ON public.complaints TO authenticated;
GRANT UPDATE ON public.complaints TO authenticated;

-- ---------- 7) Realtime (opsional, aman jika sudah ada) ----------
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
  EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
  END;
END $$;

-- ---------- 8) Verifikasi cepat ----------
SELECT 'phase1_ok' AS status,
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'eco_points'
  ) AS has_eco_points,
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'tasks' AND column_name = 'accepted_at'
  ) AS has_accepted_at,
  to_regclass('public.complaints') IS NOT NULL AS has_complaints,
  EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'current_profile_role'
  ) AS has_role_helper;
