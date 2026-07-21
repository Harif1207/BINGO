-- Seed: 30 Tempat Sampah Pintar Palembang
-- JANGAN jalankan file ini sendirian jika tabel belum ada.
-- Lebih mudah: jalankan supabase/SETUP_ONCE.sql (schema + seed sekaligus).
--
-- Cek dulu apakah tabel ada:

DO $$
BEGIN
  IF to_regclass('public.smart_bins') IS NULL THEN
    RAISE EXCEPTION
      'Tabel public.smart_bins belum ada. Jalankan dulu SETUP_ONCE.sql atau migrations/001_initial_schema.sql';
  END IF;
END $$;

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
