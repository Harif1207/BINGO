-- =============================================================================
-- BinGo! — JALANKAN FILE INI SEKALI di Supabase SQL Editor
-- (Schema + Seed 30 tong + Trigger auto-task)
-- Aman di-run ulang (idempotent).
-- =============================================================================

-- ---------- ENUMS ----------
DO $$ BEGIN CREATE TYPE user_role AS ENUM ('user', 'collector', 'admin'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'user_role' AND e.enumlabel = 'admin'
  ) THEN
    ALTER TYPE user_role ADD VALUE 'admin';
  END IF;
END $$;
DO $$ BEGIN CREATE TYPE waste_type AS ENUM ('organic', 'recyclable', 'hazardous', 'general'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE bin_type AS ENUM ('public', 'residential'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE bin_status AS ENUM ('active', 'maintenance', 'full'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE pickup_status AS ENUM ('pending', 'assigned', 'in-progress', 'completed', 'cancelled'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE task_type AS ENUM ('pickup-request', 'smart-bin-alert'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE task_status AS ENUM ('new', 'in-progress', 'completed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------- TABLES ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Publik signup SELALU warga. Petugas/admin hanya lewat seed SQL / Dashboard.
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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE IF NOT EXISTS public.smart_bins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  type bin_type NOT NULL DEFAULT 'public',
  fill_level INTEGER NOT NULL DEFAULT 0 CHECK (fill_level >= 0 AND fill_level <= 100),
  capacity INTEGER NOT NULL DEFAULT 120,
  battery_level INTEGER DEFAULT 100 CHECK (battery_level >= 0 AND battery_level <= 100),
  temperature NUMERIC(4,1) DEFAULT 30.0,
  waste_types waste_type[] DEFAULT ARRAY['general']::waste_type[],
  status bin_status NOT NULL DEFAULT 'active',
  last_emptied TIMESTAMPTZ DEFAULT NOW(),
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pickup_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  waste_type waste_type NOT NULL DEFAULT 'general',
  estimated_weight NUMERIC(6,2) NOT NULL,
  photo_url TEXT,
  status pickup_status NOT NULL DEFAULT 'pending',
  collector_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  collector_name TEXT,
  priority priority_level NOT NULL DEFAULT 'medium',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  scheduled_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type task_type NOT NULL,
  pickup_request_id UUID REFERENCES public.pickup_requests(id) ON DELETE SET NULL,
  smart_bin_id TEXT REFERENCES public.smart_bins(id) ON DELETE SET NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  description TEXT NOT NULL,
  priority priority_level NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_smart_bins_fill_level ON public.smart_bins(fill_level);
CREATE INDEX IF NOT EXISTS idx_pickup_requests_user_id ON public.pickup_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_pickup_requests_status ON public.pickup_requests(status);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_type ON public.tasks(type);

-- ---------- RLS ----------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smart_bins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Collectors can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users can view bins" ON public.smart_bins;
DROP POLICY IF EXISTS "Collectors can update bins" ON public.smart_bins;
DROP POLICY IF EXISTS "Staff can update bins" ON public.smart_bins;
DROP POLICY IF EXISTS "Users can create own pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Users can view own pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Collectors can view all pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can view all pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Collectors can update pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Staff can update pickup requests" ON public.pickup_requests;
DROP POLICY IF EXISTS "Collectors can manage tasks" ON public.tasks;
DROP POLICY IF EXISTS "Staff can manage tasks" ON public.tasks;
DROP POLICY IF EXISTS "Users can view tasks from own requests" ON public.tasks;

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

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Staff can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.current_profile_role() IN ('collector', 'admin'));

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Authenticated users can view bins"
  ON public.smart_bins FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can update bins"
  ON public.smart_bins FOR UPDATE TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

CREATE POLICY "Users can create own pickup requests"
  ON public.pickup_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own pickup requests"
  ON public.pickup_requests FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all pickup requests"
  ON public.pickup_requests FOR SELECT TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

CREATE POLICY "Staff can update pickup requests"
  ON public.pickup_requests FOR UPDATE TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

CREATE POLICY "Staff can manage tasks"
  ON public.tasks FOR ALL TO authenticated
  USING (public.current_profile_role() IN ('collector', 'admin'));

CREATE POLICY "Users can view tasks from own requests"
  ON public.tasks FOR SELECT TO authenticated
  USING (pickup_request_id IN (SELECT id FROM public.pickup_requests WHERE user_id = auth.uid()));

-- ---------- REALTIME ----------
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.smart_bins;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.pickup_requests;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ---------- TRIGGER auto-task ----------
CREATE OR REPLACE FUNCTION public.create_task_when_bin_full()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.fill_level >= 90 AND (OLD.fill_level IS DISTINCT FROM NEW.fill_level OR OLD.status IS DISTINCT FROM NEW.status) THEN
    NEW.status := 'full';
    NEW.last_updated := NOW();
    IF NOT EXISTS (
      SELECT 1 FROM public.tasks
      WHERE smart_bin_id = NEW.id AND type = 'smart-bin-alert' AND status IN ('new', 'in-progress')
    ) THEN
      INSERT INTO public.tasks (type, smart_bin_id, latitude, longitude, address, description, priority, status)
      VALUES (
        'smart-bin-alert', NEW.id, NEW.latitude, NEW.longitude, NEW.address,
        'Tong penuh: ' || NEW.name || ' (' || NEW.fill_level || '%) — segera angkut!',
        CASE WHEN NEW.fill_level >= 95 THEN 'high'::priority_level ELSE 'medium'::priority_level END,
        'new'
      );
    END IF;
  END IF;
  IF NEW.fill_level < 20 AND OLD.fill_level >= 20 THEN
    NEW.status := 'active';
    NEW.last_emptied := NOW();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bin_full_create_task ON public.smart_bins;
CREATE TRIGGER trg_bin_full_create_task
  BEFORE UPDATE OF fill_level, status ON public.smart_bins
  FOR EACH ROW EXECUTE FUNCTION public.create_task_when_bin_full();

-- ---------- SEED 30 TONG ----------
INSERT INTO public.smart_bins (id, name, address, latitude, longitude, type, fill_level, capacity, battery_level, temperature, status) VALUES
  ('bin-001', 'Jembatan Ampera', 'Jl. Jend. Sudirman, Ilir Timur I', -2.9881, 104.7617, 'public', 45, 120, 92, 31.5, 'active'),
  ('bin-002', 'Benteng Kuto Besak', 'Jl. Jend. Sudirman, 19 Ilir', -2.9922, 104.7608, 'public', 72, 120, 88, 32.0, 'active'),
  ('bin-003', 'Museum Sultan Mahmud Badaruddin II', 'Jl. Sultan Mahmud Badaruddin, 19 Ilir', -2.9935, 104.7625, 'public', 38, 120, 95, 30.8, 'active'),
  ('bin-004', 'Masjid Agung Palembang', 'Jl. Tengkuruk, Ilir Barat I', -2.9914, 104.7570, 'public', 55, 120, 90, 31.2, 'active'),
  ('bin-005', 'Palembang Trade Center', 'Jl. R. Sukamto, Sako', -2.9650, 104.7458, 'public', 68, 120, 85, 33.0, 'active'),
  ('bin-006', 'Palembang Icon', 'Jl. Basuki Rahmat, 9 Ilir', -2.9817, 104.7456, 'public', 42, 120, 91, 31.0, 'active'),
  ('bin-007', 'Palembang Indah Mall', 'Jl. Angkatan 45, Pakjo', -2.9753, 104.7683, 'public', 78, 120, 82, 32.5, 'active'),
  ('bin-008', 'Palembang Square', 'Jl. Angkatan 45, Ilir Timur II', -2.9808, 104.7556, 'public', 33, 120, 94, 30.5, 'active'),
  ('bin-009', 'Stadion Gelora Sriwijaya', 'Jl. Gubernur H. Bastari, Jakabaring', -3.0108, 104.7733, 'public', 61, 120, 87, 33.5, 'active'),
  ('bin-010', 'Jakabaring Aquatic Center', 'Komplek Jakabaring Sport City', -3.0125, 104.7700, 'public', 50, 120, 89, 33.2, 'active'),
  ('bin-011', 'Jakabaring Tennis Complex', 'Komplek Jakabaring Sport City', -3.0092, 104.7683, 'public', 44, 120, 90, 33.0, 'active'),
  ('bin-012', 'Universitas Sriwijaya Bukit', 'Jl. Raya Palembang-Prabumulih, Indralaya', -3.2167, 104.6500, 'public', 25, 120, 96, 29.5, 'active'),
  ('bin-013', 'Politeknik Negeri Sriwijaya', 'Jl. Srijaya Negara, Bukit Besar', -3.0022, 104.7361, 'public', 58, 120, 88, 31.8, 'active'),
  ('bin-014', 'UIN Raden Fatah', 'Jl. Prof. K.H. Zainal Abidin Fikri, KM 3.5', -2.9506, 104.7133, 'public', 36, 120, 93, 30.2, 'active'),
  ('bin-015', 'Pasar 16 Ilir', 'Jl. Ki Gede Ing Suro, 16 Ilir', -2.9700, 104.7589, 'public', 85, 120, 80, 32.8, 'active'),
  ('bin-016', 'Pasar Cinde', 'Jl. Cinde Baru, 24 Ilir', -2.9844, 104.7506, 'public', 92, 120, 78, 33.0, 'full'),
  ('bin-017', 'Pasar Kuto', 'Jl. Kapten A. Rivai, Kuto', -2.9953, 104.7653, 'public', 70, 120, 86, 31.5, 'active'),
  ('bin-018', 'Perumahan Griya Asri', 'Jl. Gubernur H.A. Bastari, Sako', -2.9589, 104.7378, 'residential', 30, 120, 95, 30.0, 'active'),
  ('bin-019', 'Komplek Polda Sumsel', 'Jl. Jend. Sudirman, Bukit Kecil', -2.9792, 104.7361, 'residential', 48, 120, 91, 31.0, 'active'),
  ('bin-020', 'Komplek TNI AD Talang Semut', 'Jl. Talang Semut, Bukit Kecil', -2.9833, 104.7417, 'residential', 52, 120, 89, 31.2, 'active'),
  ('bin-021', 'Kampung Kapitan', 'Jl. Kapitan Rivai, 13 Ulu', -2.9889, 104.7750, 'public', 65, 120, 84, 32.0, 'active'),
  ('bin-022', 'Pulau Kemaro', 'Sungai Musi, 1 Ulu', -2.9953, 104.7925, 'public', 40, 120, 92, 31.5, 'active'),
  ('bin-023', 'Al-Quran Al-Akbar', 'Jl. Mayor Ruslan, 13 Ulu', -2.9900, 104.7778, 'public', 56, 120, 88, 31.8, 'active'),
  ('bin-024', 'Bandara SMB II', 'Jl. Bandara SMB II, Sukarami', -2.8989, 104.6997, 'public', 35, 120, 94, 30.5, 'active'),
  ('bin-025', 'Terminal Alang-Alang Lebar', 'Jl. MP. Mangkunegara, Alang-Alang Lebar', -2.9417, 104.7092, 'public', 74, 120, 83, 32.5, 'active'),
  ('bin-026', 'Terminal Karya Jaya', 'Jl. Kapten Marzuki, Kertapati', -3.0208, 104.7847, 'public', 88, 120, 79, 33.2, 'active'),
  ('bin-027', 'Balai Kota Palembang', 'Jl. Kapten A. Rivai, Ilir Barat I', -2.9869, 104.7553, 'public', 47, 120, 90, 31.0, 'active'),
  ('bin-028', 'Kantor Gubernur Sumsel', 'Jl. Kapten A. Rivai, Ilir Barat I', -2.9856, 104.7536, 'public', 41, 120, 93, 30.8, 'active'),
  ('bin-029', 'DPRD Kota Palembang', 'Jl. Demang Lebar Daun, Ilir Barat I', -2.9825, 104.7514, 'public', 53, 120, 89, 31.2, 'active'),
  ('bin-030', 'Kantor Walikota Palembang', 'Jl. Kapten A. Rivai, Ilir Barat I', -2.9875, 104.7561, 'public', 60, 120, 87, 31.5, 'active')
ON CONFLICT (id) DO NOTHING;

-- Verifikasi
SELECT count(*) AS total_bins FROM public.smart_bins;
