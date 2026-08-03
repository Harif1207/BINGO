-- DEPRECATED: jangan jalankan file ini utuh.
-- PostgreSQL menolak ADD VALUE + pakai 'admin' dalam satu transaksi.
--
-- Pakai berurutan (query terpisah):
--   1) 004a_add_admin_enum.sql
--   2) 004b_staff_trigger_rls.sql
--   3) 005_promote_staff_roles.sql
--   4) 006_fix_profiles_rls_recursion.sql  ← wajib (hindari infinite recursion RLS)
SELECT 'Gunakan 004a → 004b → 005 → 006 (terpisah)' AS instruksi;
