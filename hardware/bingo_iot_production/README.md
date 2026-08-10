# Firmware ESP32 BinGo! (FULL) — Panduan Koneksi Alat

File utama: **`bingo_iot_production.ino`**

## Checklist sebelum nyala

| # | Yang harus benar | Nilai thesis |
|---|------------------|--------------|
| 1 | `BIN_ID` | **`bin-uigm-01`** (sama dengan 1 tong di app) |
| 2 | `WIFI_SSID` / `WIFI_PASS` | WiFi **2.4 GHz** (ESP32 tidak support 5 GHz) |
| 3 | `MQTT_PASS` | **Sudah diisi production** di `.ino` (sama Access Management + bridge `.env`) |
| 4 | Migrasi Supabase `010` | Sudah dijalankan (seed `bin-uigm-01`) |
| 5 | Bridge hidup | GitHub Actions / `npm start` di `workers/mqtt-bridge` |

Host MQTT: `c7f36a1bb1d8404789377b45eccc627f.s1.eu.hivemq.cloud:8883` · user `BINGO`.

## Wiring VL53L0X → ESP32

```
  VL53L0X                ESP32 Dev Module
  ┌──────┐               ┌──────────────┐
  │ VIN  │──────────────►│ 3V3          │
  │ GND  │──────────────►│ GND          │
  │ SDA  │──────────────►│ GPIO 21      │
  │ SCL  │──────────────►│ GPIO 22      │
  └──────┘               └──────────────┘
```

**Tips fisik:**
- Sensor menghadap **ke dalam tong** (mengukur jarak ke permukaan sampah).
- Pasang di **tutup / pinggir atas** tong, jarak kosong ≈ **40 cm** (kalibrasi `TINGGI_TONG_CM`).

## Kategori tinggi volume (firmware)

| Mentah (contoh) | Hasil |
|-----------------|--------|
| 0 cm | Kosong (0%) |
| 4–5 cm | **Kategori 5 cm** (akurat) |
| 6, 7, 8 cm | **Tidak akurat** — tidak dipublish ke app |
| 9–10 cm | **Kategori 10 cm** (akurat; 9 → 10) |
| … pola sama tiap 5 cm … | |
| 39–40 cm | **Kategori 40 cm** / penuh (≥90% → auto-request) |
- Kabel pendek & kencang; jangan longgar (I2C sering gagal kalau kontak jelek).
- USB power laptop / powerbank 5V OK untuk demo.

## Library Arduino (Library Manager)

1. PubSubClient (Nick O'Leary)
2. Adafruit VL53L0X
3. ArduinoJson

**Board:** ESP32 Dev Module · **Upload / Serial:** 115200

## Alur koneksi (end-to-end)

```
ESP32 + VL53L0X
    │  WiFi 2.4 GHz
    ▼
HiveMQ Cloud (MQTT TLS :8883)
    │  topik: bingo/sensor/bin-uigm-01/status
    ▼
Bridge Node.js (GitHub Actions / laptop)
    │  UPDATE smart_bins.fill_level
    ▼
Supabase Realtime
    │
    ▼
App warga / petugas / admin  →  lihat tong UIGM saja
```

## Uji langkah demi langkah

1. Isi `WIFI_*`, `MQTT_PASS`, pastikan `BIN_ID = bin-uigm-01`.
2. Upload firmware → buka **Serial Monitor 115200**.
3. Harus muncul berurutan:
   - `WiFi OK`
   - `MQTT CONNECTED`
   - `PUBLISH OK` (tiap ~7 detik)
4. Trigger bridge (Actions → Run workflow / `npm start`).
5. Di app / Table Editor Supabase → `smart_bins` id `bin-uigm-01` → `fill_level` berubah.
6. Tutup sensor (sampah “penuh”) → ≥90% → auto-request petugas.

## Troubleshooting cepat

| Gejala | Cek |
|--------|-----|
| `WiFi FAIL` | SSID/pass salah · WiFi 5 GHz · jarak terlalu jauh |
| `MQTT FAIL` / reconnect | `MQTT_PASS` salah · cluster HiveMQ mati · port bukan 8883 |
| `PUBLISH OK` tapi app kosong | `BIN_ID` bukan `bin-uigm-01` · migrasi 010 belum · bridge mati |
| Sensor selalu 0 / error I2C | Wiring SDA/SCL · VIN harus 3V3 (bukan 5V) · kontak longgar |

## Catatan sidang

- Versi ini = **WiFi + TLS** (cocok HiveMQ Cloud).
- SIM800L lama **tidak** TLS-ready ke port 8883 — pakai WiFi untuk demo.
- App hanya menampilkan **1 titik: UIGM** (`bin-uigm-01`).
