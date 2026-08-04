-- Driver location for thesis-safe tracking (profiles.lat / profiles.lng)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

COMMENT ON COLUMN public.profiles.lat IS 'Last known driver latitude (collector tracking)';
COMMENT ON COLUMN public.profiles.lng IS 'Last known driver longitude (collector tracking)';

CREATE INDEX IF NOT EXISTS profiles_role_lat_lng_idx
  ON public.profiles (role)
  WHERE lat IS NOT NULL AND lng IS NOT NULL;
