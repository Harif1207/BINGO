-- =============================================================================
-- 004b — Trigger warga-only + RLS staff (jalan AFTER 004a sudah Success)
-- =============================================================================

-- Registrasi publik SELALU role 'user'
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Collectors can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view all profiles" ON public.profiles;
CREATE POLICY "Staff can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('collector', 'admin')
    )
  );

DROP POLICY IF EXISTS "Collectors can update bins" ON public.smart_bins;
DROP POLICY IF EXISTS "Staff can update bins" ON public.smart_bins;
CREATE POLICY "Staff can update bins"
  ON public.smart_bins FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('collector', 'admin')
    )
  );

DROP POLICY IF EXISTS "Collectors can view all pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can view all pickup requests" ON public.pickup_requests;
CREATE POLICY "Staff can view all pickup requests"
  ON public.pickup_requests FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('collector', 'admin')
    )
  );

DROP POLICY IF EXISTS "Collectors can update pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can update pickup requests" ON public.pickup_requests;
CREATE POLICY "Staff can update pickup requests"
  ON public.pickup_requests FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('collector', 'admin')
    )
  );

DROP POLICY IF EXISTS "Collectors can manage tasks" ON public.tasks;
DROP POLICY IF EXISTS "Staff can manage tasks" ON public.tasks;
CREATE POLICY "Staff can manage tasks"
  ON public.tasks FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('collector', 'admin')
    )
  );
