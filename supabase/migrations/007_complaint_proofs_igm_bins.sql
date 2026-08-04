-- Complaint photo storage + IGM campus smart bins
-- Jalankan di Supabase SQL Editor (sekali)

-- ---------- 1) Bucket complaint_proofs ----------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaint_proofs',
  'complaint_proofs',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Authenticated can upload complaint proofs" ON storage.objects;
DROP POLICY IF EXISTS "Public can view complaint proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own complaint proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own complaint proofs" ON storage.objects;

CREATE POLICY "Authenticated can upload complaint proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'complaint_proofs');

CREATE POLICY "Public can view complaint proofs"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'complaint_proofs');

CREATE POLICY "Users can update own complaint proofs"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'complaint_proofs' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'complaint_proofs');

CREATE POLICY "Users can delete own complaint proofs"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'complaint_proofs' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ---------- 2) Seed tong kampus IGM / UIGM ----------
INSERT INTO public.smart_bins (
  id, name, address, latitude, longitude, type,
  fill_level, capacity, battery_level, temperature, status
) VALUES
  ('bin-igm-01', 'IGM Gerbang Utama', 'Kampus IGM / UIGM, Palembang', -2.96290, 104.74090, 'public', 42, 120, 95, 31.0, 'active'),
  ('bin-igm-02', 'IGM Parkiran', 'Parkiran Utama Kampus IGM', -2.96273, 104.74005, 'public', 58, 120, 92, 31.2, 'active'),
  ('bin-igm-03', 'IGM Gedung A', 'Area Gedung A · Kampus IGM', -2.96310, 104.74120, 'public', 35, 120, 94, 30.8, 'active'),
  ('bin-igm-04', 'IGM Kantin', 'Area Kantin Kampus IGM', -2.96340, 104.74060, 'public', 71, 120, 88, 32.0, 'active'),
  ('bin-igm-05', 'UIGM Gerbang Belakang', 'Gerbang Belakang UIGM', -2.96291, 104.74088, 'public', 49, 120, 91, 31.1, 'active')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  last_updated = NOW();
