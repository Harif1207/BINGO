-- =============================================================================
-- 006 — Fix infinite recursion on profiles RLS
-- =============================================================================
-- Policy "Staff can view all profiles" used EXISTS (SELECT … FROM profiles …).
-- That subquery re-enters RLS on the same table → 42P17 infinite recursion.
-- Then the app cannot read profiles.role and falls back to warga (user).
--
-- Fix: read role via SECURITY DEFINER helper (bypasses RLS once).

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

-- profiles: own row OR staff may read all (no self-referential EXISTS)
DROP POLICY IF EXISTS "Collectors can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view all profiles" ON public.profiles;
CREATE POLICY "Staff can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.current_profile_role() IN ('collector', 'admin'));

-- Other tables: same helper (avoids profiles RLS from those policies too)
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
