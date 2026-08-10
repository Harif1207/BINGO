-- Admin reply to citizen complaints
-- Jalankan di Supabase SQL Editor (sekali).

-- Kolom balasan admin + waktu penyelesaian (idempotent).
ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS admin_reply TEXT,
  ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

-- Pastikan admin boleh UPDATE complaints (balasan + status).
-- Sesuaikan jika sudah punya policy admin sendiri.
DROP POLICY IF EXISTS "Admin can update complaints" ON public.complaints;
CREATE POLICY "Admin can update complaints"
ON public.complaints FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);
