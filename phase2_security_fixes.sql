-- =============================================================================
-- BinGo! Phase 2 — Security + workflow fixes (jalankan SETELAH phase1)
-- Idempotent. Paste di SQL Editor → Run.
-- =============================================================================

-- ---------- 1) Kunci role: warga tidak bisa self-promote ke admin/collector ----------
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role THEN
    -- Hanya service_role / postgres yang boleh ganti role (bypass RLS + JWT role)
    IF coalesce(auth.role(), '') <> 'service_role' THEN
      RAISE EXCEPTION 'Forbidden: tidak boleh mengubah profiles.role';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE OF role ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_escalation();

-- Perketat policy update profil (role harus sama dengan row lama)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

-- ---------- 2) Auto-create task saat warga buat pickup (bypass RLS staff-only) ----------
CREATE OR REPLACE FUNCTION public.create_task_on_pickup_request()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.tasks
    WHERE pickup_request_id = NEW.id
      AND type = 'pickup-request'
      AND status IN ('new', 'in-progress')
  ) THEN
    INSERT INTO public.tasks (
      type,
      pickup_request_id,
      latitude,
      longitude,
      address,
      description,
      priority,
      status
    ) VALUES (
      'pickup-request',
      NEW.id,
      NEW.latitude,
      NEW.longitude,
      NEW.address,
      'Pickup ' || NEW.waste_type::text || ' · tinggi volume '
        || NEW.estimated_weight::text || ' cm',
      NEW.priority,
      'new'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_create_task_on_pickup ON public.pickup_requests;
CREATE TRIGGER trg_create_task_on_pickup
  AFTER INSERT ON public.pickup_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.create_task_on_pickup_request();

-- Backfill: pickup pending tanpa task
INSERT INTO public.tasks (
  type, pickup_request_id, latitude, longitude, address, description, priority, status
)
SELECT
  'pickup-request',
  pr.id,
  pr.latitude,
  pr.longitude,
  pr.address,
  'Pickup ' || pr.waste_type::text || ' · tinggi volume '
    || pr.estimated_weight::text || ' cm (backfill)',
  pr.priority,
  'new'
FROM public.pickup_requests pr
WHERE pr.status IN ('pending', 'assigned', 'in-progress')
  AND NOT EXISTS (
    SELECT 1 FROM public.tasks t
    WHERE t.pickup_request_id = pr.id
  );

-- ---------- 3) Verifikasi ----------
SELECT 'phase2_ok' AS status,
  EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_prevent_role_escalation'
  ) AS has_role_lock,
  EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_create_task_on_pickup'
  ) AS has_pickup_task_trigger;
