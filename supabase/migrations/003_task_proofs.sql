-- Phase 5: Proof of Work — kolom bukti + bucket Storage
-- Jalankan di Supabase SQL Editor

-- 1) Kolom bukti di tasks
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS proof_url TEXT;

COMMENT ON COLUMN public.tasks.proof_url IS 'Public URL foto bukti penyelesaian (bucket task_proofs)';

-- 2) Bucket Storage (public read)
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

-- 3) Policies Storage
DROP POLICY IF EXISTS "Authenticated collectors can upload task proofs" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can upload task proofs" ON storage.objects;
DROP POLICY IF EXISTS "Public can view task proofs" ON storage.objects;
DROP POLICY IF EXISTS "Collectors can update own proofs" ON storage.objects;
DROP POLICY IF EXISTS "Collectors can delete own proofs" ON storage.objects;

-- Upload: user login (petugas)
CREATE POLICY "Authenticated can upload task proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'task_proofs');

-- Baca publik (URL public)
CREATE POLICY "Public can view task proofs"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'task_proofs');

-- Update/replace file sendiri
CREATE POLICY "Collectors can update own proofs"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'task_proofs' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'task_proofs');

CREATE POLICY "Collectors can delete own proofs"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'task_proofs' AND auth.uid()::text = (storage.foldername(name))[1]);
