-- =============================================================================
-- Seed akun PETUGAS + ADMIN (input langsung di database)
-- Warga TIDAK dibuat di sini — warga daftar lewat app (register).
--
-- Cara pakai:
-- 1. Pastikan migration 004 / enum admin sudah dijalankan
-- 2. Paste file ini ke Supabase → SQL Editor → Run
--
-- Password default (ganti di production!):
--   admin@bingo.palembang     → BingoAdmin2026!
--   petugas1@bingo.palembang  → BingoPetugas2026!
--   petugas2@bingo.palembang  → BingoPetugas2026!
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.bingo_upsert_staff_user(
  p_id UUID,
  p_email TEXT,
  p_password TEXT,
  p_name TEXT,
  p_role user_role
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
BEGIN
  IF p_role NOT IN ('collector', 'admin') THEN
    RAISE EXCEPTION 'bingo_upsert_staff_user hanya untuk collector/admin';
  END IF;

  -- Skip jika email sudah ada
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = lower(p_email)) THEN
    UPDATE public.profiles
    SET role = p_role, name = p_name, updated_at = NOW()
    WHERE email = lower(p_email);
    RETURN;
  END IF;

  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    p_id,
    'authenticated',
    'authenticated',
    lower(p_email),
    crypt(p_password, gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('name', p_name, 'role', p_role::text),
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  );

  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    p_id,
    jsonb_build_object('sub', p_id::text, 'email', lower(p_email), 'email_verified', true),
    'email',
    p_id::text,
    NOW(),
    NOW(),
    NOW()
  )
  ON CONFLICT DO NOTHING;

  -- Trigger membuat profiles sebagai 'user' — naikkan ke staff
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (p_id, p_name, lower(p_email), p_role)
  ON CONFLICT (id) DO UPDATE
    SET role = EXCLUDED.role,
        name = EXCLUDED.name,
        email = EXCLUDED.email,
        updated_at = NOW();
END;
$$;

SELECT public.bingo_upsert_staff_user(
  'a1000000-0000-4000-8000-000000000001'::uuid,
  'admin@bingo.palembang',
  'BingoAdmin2026!',
  'Admin BinGo Palembang',
  'admin'
);

SELECT public.bingo_upsert_staff_user(
  'a1000000-0000-4000-8000-000000000011'::uuid,
  'petugas1@bingo.palembang',
  'BingoPetugas2026!',
  'Budi Petugas',
  'collector'
);

SELECT public.bingo_upsert_staff_user(
  'a1000000-0000-4000-8000-000000000012'::uuid,
  'petugas2@bingo.palembang',
  'BingoPetugas2026!',
  'Siti Petugas',
  'collector'
);

-- Verifikasi
SELECT id, email, role, name FROM public.profiles
WHERE role IN ('admin', 'collector')
ORDER BY role, email;
