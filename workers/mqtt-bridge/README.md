# BinGo! MQTT → Supabase Bridge (FASE 2)

Worker Node.js yang menjadi **jantung** sistem IoT:

```
ESP32 (sensor) ──MQTT──► HiveMQ Cloud ──subscribe──► Worker ini ──UPDATE──► Supabase smart_bins
                                                              │
                                                              ▼
                                                    Trigger DB (fill ≥ 90%)
                                                              │
                                                              ▼
                                                         INSERT tasks
```

---

## Prasyarat

1. Project Supabase sudah jalan + migration `001` + seed
2. Jalankan juga `002_auto_task_on_bin_full.sql` di SQL Editor
3. Akun **HiveMQ Cloud** (gratis) atau EMQX Cloud

---

## Setup HiveMQ Cloud (5 menit)

1. Daftar di [https://www.hivemq.com/mqtt-cloud-broker/](https://www.hivemq.com/mqtt-cloud-broker/)
2. Buat cluster gratis
3. **Access Management** → buat credentials (`username` + `password`)
4. Catat **Cluster URL** (contoh: `xxxxx.s1.eu.hivemq.cloud`)
5. Port TLS: **8883** → URL lengkap: `mqtts://xxxxx.s1.eu.hivemq.cloud:8883`

---

## Setup Worker Lokal

```bash
cd workers/mqtt-bridge
cp .env.example .env
# isi MQTT_* dan SUPABASE_* (pakai SERVICE_ROLE key!)
npm install
npm start
```

Ambil **service_role** key dari: Supabase → Project Settings → API  
⚠️ Key ini **hanya** untuk server worker — jangan masukkan ke app mobile / `.env` Expo.

---

## Format Payload ESP32

Topik: `bingo/bins/status`

```json
{
  "bin_id": "bin-016",
  "fill_level": 92,
  "distance_cm": 6,
  "battery_level": 78,
  "temperature": 33.0
}
```

| Field | Wajib | Keterangan |
|-------|-------|------------|
| `bin_id` | ✅ | Harus cocok dengan id di `smart_bins` (mis. `bin-016`) |
| `fill_level` | ✅* | 0–100. *Atau kirim `distance_cm` saja |
| `distance_cm` | ✅* | Jarak ultrasonik; bridge hitung fill jika fill_level kosong |
| `battery_level` | ❌ | 0–100 |
| `temperature` | ❌ | °C |

---

## Uji tanpa ESP32 (Simulator)

Terminal 1 — jalankan bridge:

```bash
npm start
```

Terminal 2 — kirim data palsu:

```bash
BIN_ID=bin-016 FILL_LEVEL=95 npm run simulate
```

Cek hasil:
1. Log bridge: `Updated bin-016 (Pasar Cinde) → 95% [full]`
2. Supabase **Table Editor** → `smart_bins` → fill_level berubah
3. Tabel `tasks` → baris baru `smart-bin-alert` (dari trigger)

---

## Deploy 24/7 ke Render.com

1. Push repo ke GitHub
2. [Render](https://render.com) → **New → Background Worker** (atau Web Service)
3. Root Directory: `workers/mqtt-bridge`
4. Build: `npm install`
5. Start: `npm start`
6. Tambahkan Environment Variables dari `.env`
7. Deploy

Health check (jika Web Service): `GET /` → `{ "ok": true }`

Alternatif: **Railway.app** — sama, set root ke `workers/mqtt-bridge`.

---

## Troubleshooting

| Gejala | Cek |
|--------|-----|
| `Missing env` | File `.env` belum diisi |
| MQTT reconnect terus | URL `mqtts://`, port 8883, username/password salah |
| `Bin tidak ditemukan` | `bin_id` tidak ada di seed (pakai `bin-001` … `bin-030`) |
| Update OK tapi task tidak muncul | Belum run migration `002_auto_task_on_bin_full.sql` |
| `permission denied` Supabase | Pakai **service_role**, bukan anon key |

---

## File terkait

| File | Fungsi |
|------|--------|
| `src/index.js` | Worker utama |
| `src/simulate-esp32.js` | Uji payload tanpa hardware |
| `../../supabase/migrations/002_auto_task_on_bin_full.sql` | Trigger auto-task |
| `../../hardware/esp32_bingo_mqtt.ino` | Sketsa Arduino ESP32 (FASE 1) |
