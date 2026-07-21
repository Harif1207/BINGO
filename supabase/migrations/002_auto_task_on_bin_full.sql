-- BinGo! — Auto-create task saat tong hampir/penuh
-- Jalankan di Supabase SQL Editor SETELAH 001_initial_schema.sql
--
-- Logika:
--   JIKA fill_level naik menjadi >= 90
--   DAN belum ada task 'smart-bin-alert' aktif (new / in-progress) untuk bin itu
--   MAKA INSERT task baru untuk petugas

CREATE OR REPLACE FUNCTION public.create_task_when_bin_full()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Hanya bereaksi saat melewati ambang 90% (atau tetap tinggi setelah update)
  IF NEW.fill_level >= 90 AND (OLD.fill_level IS DISTINCT FROM NEW.fill_level OR OLD.status IS DISTINCT FROM NEW.status) THEN

    -- Update status bin ke 'full'
    NEW.status := 'full';
    NEW.last_updated := NOW();

    -- Cegah duplikat task untuk bin yang sama
    IF NOT EXISTS (
      SELECT 1
      FROM public.tasks
      WHERE smart_bin_id = NEW.id
        AND type = 'smart-bin-alert'
        AND status IN ('new', 'in-progress')
    ) THEN
      INSERT INTO public.tasks (
        type,
        smart_bin_id,
        latitude,
        longitude,
        address,
        description,
        priority,
        status
      ) VALUES (
        'smart-bin-alert',
        NEW.id,
        NEW.latitude,
        NEW.longitude,
        NEW.address,
        '🚨 Tong penuh: ' || NEW.name || ' (' || NEW.fill_level || '%) — segera angkut!',
        CASE
          WHEN NEW.fill_level >= 95 THEN 'high'::priority_level
          ELSE 'medium'::priority_level
        END,
        'new'
      );
    END IF;
  END IF;

  -- Jika dikosongkan (< 20%), kembalikan status active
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
  FOR EACH ROW
  EXECUTE FUNCTION public.create_task_when_bin_full();

COMMENT ON FUNCTION public.create_task_when_bin_full() IS
  'Otomatis buat task petugas saat smart_bins.fill_level >= 90';
