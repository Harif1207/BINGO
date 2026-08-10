-- Thesis scope: 1 tong UIGM + bukti before/after untuk petugas
-- Jalankan di Supabase SQL Editor (sekali).

-- ---------- 1) Single campus bin: UIGM ----------
INSERT INTO public.smart_bins (
  id, name, address, latitude, longitude, type,
  fill_level, capacity, battery_level, temperature, status
) VALUES (
  'bin-uigm-01',
  'UIGM Gerbang Utama',
  'Universitas Indo Global Mandiri (UIGM), Palembang',
  -2.962914,
  104.740876,
  'public',
  35,
  120,
  95,
  31.0,
  'active'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  last_updated = NOW();

-- Soft-hide tong IGM lama dari app (status maintenance) — data tetap ada
UPDATE public.smart_bins
SET status = 'maintenance', last_updated = NOW()
WHERE id LIKE 'bin-igm-%'
  AND id <> 'bin-uigm-01';

-- ---------- 2) Task proof before / after ----------
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS before_proof_url TEXT,
  ADD COLUMN IF NOT EXISTS after_proof_url TEXT;

COMMENT ON COLUMN public.tasks.before_proof_url IS 'Foto kondisi SEBELUM diangkut';
COMMENT ON COLUMN public.tasks.after_proof_url IS 'Foto kondisi SESUDAH diangkut';

-- Pastikan bucket task_proofs ada (idempotent)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'task_proofs',
  'task_proofs',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket foto request pickup warga
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pickup_proofs',
  'pickup_proofs',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Authenticated can upload pickup proofs" ON storage.objects;
DROP POLICY IF EXISTS "Public can view pickup proofs" ON storage.objects;

CREATE POLICY "Authenticated can upload pickup proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'pickup_proofs');

CREATE POLICY "Public can view pickup proofs"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'pickup_proofs');
