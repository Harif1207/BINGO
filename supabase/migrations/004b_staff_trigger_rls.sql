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

-- Role check MUST use SECURITY DEFINER — EXISTS on profiles inside a
-- profiles policy causes infinite recursion (42P17) and breaks login RBAC.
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

DROP POLICY IF EXISTS "Collectors can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view all profiles" ON public.profiles;
CREATE POLICY "Staff can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can update bins" ON public.smart_bins;
DROP POLICY IF EXISTS "Staff can update bins" ON public.smart_bins;
CREATE POLICY "Staff can update bins"
  ON public.smart_bins FOR UPDATE TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can view all pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can view all pickup requests" ON public.pickup_requests;
CREATE POLICY "Staff can view all pickup requests"
  ON public.pickup_requests FOR SELECT TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can update pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can update pickup requests" ON public.pickup_requests;
CREATE POLICY "Staff can update pickup requests"
  ON public.pickup_requests FOR UPDATE TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

DROP POLICY IF EXISTS "Collectors can manage tasks" ON public.tasks;
DROP POLICY IF EXISTS "Staff can manage tasks" ON public.tasks;
CREATE POLICY "Staff can manage tasks"
  ON public.tasks FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));
