# 🗺️ Roadmap Implementasi Penuh BinGo! (IoT - MQTT - Supabase - Mobile)

Sistem dari hulu (tong sampah Palembang) ke hilir (HP petugas/warga) dibagi **5 fase**.  
**Jangan kerjakan berbarengan** — selesaiin satu fase, uji, baru lanjut.

---

## Status Saat Ini

| Fase | Status | Catatan |
|------|--------|---------|
| 1 Infrastruktur IoT | 🔲 Belum | Sketsa ESP32 ada di `hardware/esp32_bingo_mqtt.ino` |
| 2 MQTT → Supabase | 🟡 Siap kode | Worker di `workers/mqtt-bridge/` + trigger `002` |
| 3 Mobile Auth & Maps | 🟡 Auth mulai | Supabase Auth sudah di `authStore`; peta masih mock |
| 4 Realtime & Notif | 🔲 Belum | Realtime publication sudah di migration 001 |
| 5 Admin Dashboard | 🔲 Belum | — |

---

## FASE 1: Infrastruktur IoT & Konektivitas (Hardware)

**Tujuan:** Tong membaca data dan mengirim ke internet dengan stabil.

1. **MQTT Broker** — HiveMQ Cloud / EMQX Cloud (jangan self-host dulu)
2. **Koding ESP32** — HC-SR04 + WiFi + PubSubClient → topik `bingo/bins/status`
3. **Uji lapangan** — cek JSON masuk di dashboard HiveMQ

📄 Sketsa: `hardware/esp32_bingo_mqtt.ino`

---

## FASE 2: Jembatan MQTT → Supabase ⬅️ fokus sekarang

**Tujuan:** Data MQTT tersimpan permanen di Supabase.

1. **Node.js Worker** — subscribe MQTT, `UPDATE smart_bins`
2. **Hosting** — Render.com / Railway 24/7
3. **DB Trigger** — jika `fill_level >= 90` → INSERT `tasks`

📄 Panduan: `workers/mqtt-bridge/README.md`  
📄 SQL: `supabase/migrations/002_auto_task_on_bin_full.sql`

---

## FASE 3: Mobile App (React Native)

1. Auth Supabase (sudah dimulai)
2. Navigasi berbasis role (RBAC)
3. Peta dari `smart_bins` + warna pin by fill_level

📄 Panduan: `docs/SUPABASE_SETUP.md`

---

## FASE 4: Realtime & Notifikasi

1. Supabase Realtime channel di app
2. (Opsional) Expo Push / FCM ke petugas saat task baru

---

## FASE 5: Admin & Operasional Lapangan

1. Web dashboard Dinas Kebersihan
2. Komunikasi lapangan: GSM (SIM800L) / LoRaWAN (bukan WiFi jalanan)

---

## Urutan Kerja yang Disarankan

```
Hari ini     → Setup HiveMQ + jalankan mqtt-bridge lokal + trigger 002
Minggu depan → Deploy bridge ke Render + uji dengan simulator
Lanjut       → ESP32 fisik (FASE 1) ATAU sinkron peta mobile (FASE 3)
Baru kemudian→ Realtime (FASE 4)
```
