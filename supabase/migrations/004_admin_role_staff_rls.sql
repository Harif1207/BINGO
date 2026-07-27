-- DEPRECATED: jangan jalankan file ini utuh.
-- PostgreSQL menolak ADD VALUE + pakai 'admin' dalam satu transaksi.
--
-- Pakai berurutan (3 query terpisah):
--   1) 004a_add_admin_enum.sql
--   2) 004b_staff_trigger_rls.sql
--   3) 005_promote_staff_roles.sql
SELECT 'Gunakan 004a → 004b → 005 (terpisah)' AS instruksi;
