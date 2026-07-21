-- BinGo! Palembang - Skema Database Supabase
-- Jalankan di: Supabase Dashboard → SQL Editor → New query → Run

-- ==================== ENUM TYPES ====================

CREATE TYPE user_role AS ENUM ('user', 'collector');
CREATE TYPE waste_type AS ENUM ('organic', 'recyclable', 'hazardous', 'general');
CREATE TYPE bin_type AS ENUM ('public', 'residential');
CREATE TYPE bin_status AS ENUM ('active', 'maintenance', 'full');
CREATE TYPE pickup_status AS ENUM ('pending', 'assigned', 'in-progress', 'completed', 'cancelled');
CREATE TYPE task_type AS ENUM ('pickup-request', 'smart-bin-alert');
CREATE TYPE task_status AS ENUM ('new', 'in-progress', 'completed');
CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high');

-- ==================== PROFILES ====================
-- Profil pengguna (terhubung ke auth.users)

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile saat user daftar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==================== SMART BINS ====================

CREATE TABLE smart_bins (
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

-- ==================== PICKUP REQUESTS ====================

CREATE TABLE pickup_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  waste_type waste_type NOT NULL DEFAULT 'general',
  estimated_weight NUMERIC(6,2) NOT NULL,
  photo_url TEXT,
  status pickup_status NOT NULL DEFAULT 'pending',
  collector_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  collector_name TEXT,
  priority priority_level NOT NULL DEFAULT 'medium',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  scheduled_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- ==================== TASKS ====================

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type task_type NOT NULL,
  pickup_request_id UUID REFERENCES pickup_requests(id) ON DELETE SET NULL,
  smart_bin_id TEXT REFERENCES smart_bins(id) ON DELETE SET NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  description TEXT NOT NULL,
  priority priority_level NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- ==================== INDEXES ====================

CREATE INDEX idx_smart_bins_fill_level ON smart_bins(fill_level);
CREATE INDEX idx_pickup_requests_user_id ON pickup_requests(user_id);
CREATE INDEX idx_pickup_requests_status ON pickup_requests(status);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_type ON tasks(type);

-- ==================== ROW LEVEL SECURITY ====================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_bins ENABLE ROW LEVEL SECURITY;
ALTER TABLE pickup_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Profiles: baca profil sendiri, collector bisa baca semua
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Collectors can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'collector'
    )
  );

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Smart bins: semua user login bisa baca
CREATE POLICY "Authenticated users can view bins"
  ON smart_bins FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Collectors can update bins"
  ON smart_bins FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'collector'
    )
  );

-- Pickup requests: warga buat & lihat milik sendiri, collector lihat semua
CREATE POLICY "Users can create own pickup requests"
  ON pickup_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own pickup requests"
  ON pickup_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Collectors can view all pickup requests"
  ON pickup_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'collector'
    )
  );

CREATE POLICY "Collectors can update pickup requests"
  ON pickup_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'collector'
    )
  );

-- Tasks: collector kelola, warga bisa lihat task terkait request mereka
CREATE POLICY "Collectors can manage tasks"
  ON tasks FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'collector'
    )
  );

CREATE POLICY "Users can view tasks from own requests"
  ON tasks FOR SELECT
  TO authenticated
  USING (
    pickup_request_id IN (
      SELECT id FROM pickup_requests WHERE user_id = auth.uid()
    )
  );

-- ==================== REALTIME ====================
-- Aktifkan realtime untuk update live di app

ALTER PUBLICATION supabase_realtime ADD TABLE smart_bins;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE pickup_requests;
