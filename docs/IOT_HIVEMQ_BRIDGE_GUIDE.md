# Panduan Lengkap BinGo! IoT — HiveMQ, Bridge & Cara Pakai

Panduan jujur untuk sidang / demo. Dibaca dari atas ke bawah.

---

## 1. Tech stack (apa saja yang dipakai)

| Lapisan | Teknologi | Peran |
|--------|-----------|--------|
| Sensor | ESP32 + VL53L0X (+ SIM800L / WiFi) | Ukur tinggi sampah → hitung % |
| Broker MQTT | **HiveMQ Cloud** | “Kantor pos” pesan IoT (cloud) |
| Bridge | Node.js di `workers/mqtt-bridge` (lokal **atau** Render Free) | Ambil pesan dari HiveMQ → tulis ke Supabase |
| Database | **Supabase** (PostgreSQL + Realtime) | Simpan `smart_bins.fill_level` |
| Aplikasi | Expo / React Native (APK) | Tampilkan isi tong live ke warga/petugas/admin |

**Yang TIDAK ada:** pairing Bluetooth di HP, auto-detect tong di WiFi lokal, Google Maps berbayar (peta pakai OpenStreetMap).

---

## 2. Alur data (wajib dipahami)

```
ESP32 (atau simulator)
    │  publish JSON ke topic
    │  bingo/sensor/bin-001/status
    ▼
HiveMQ Cloud  ←── ini HANYA pengantar pesan
    │  subscribe
    ▼
Bridge Node.js  ←── lokal (`npm start`) **ATAU** cloud (Render Free 24/7)
    │  UPDATE smart_bins
    ▼
Supabase
    │  Realtime
    ▼
App BinGo (APK / web)  →  badge LIVE, isi tong berubah
```

**Disarankan production:** deploy bridge ke Render (gratis) → lihat `docs/DEPLOY_BRIDGE_RENDER.md`. Laptop tidak perlu hidup.

### HiveMQ vs Bridge — jangan tertukar

| | **HiveMQ Cloud** | **Bridge** |
|--|------------------|------------|
| Apa | Broker MQTT di internet | Program kecil di laptop **atau** Render |
| Analogi | Jalan tol / kantor pos | Petugas yang ambil surat lalu masukkan ke database |
| Sudah punya? | Ya (cluster Free kamu) | Lokal: `npm start` · Cloud: Render Free |
| Tanpa ini… | ESP32 tidak punya tempat kirim | App **tidak** update meski ESP32 nyala |

---

## 3. Persiapan sekali (HiveMQ Cloud)

### 3.1 Cluster
1. Login [HiveMQ Cloud](https://console.hivemq.cloud/)
2. Pilih cluster (contoh: **Free #1**)
3. Catat:
   - **URL:** `xxxxxxxx.s1.eu.hivemq.cloud`
   - **Port TLS:** `8883`

### 3.2 Username & password
1. Tab **Access Management**
2. Buat credential (contoh: user `BINGO`, password kamu sendiri)
3. Simpan — dipakai di file `.env` bridge **dan** (nanti) firmware ESP32

### 3.3 Apa yang dilakukan HiveMQ?
- Menerima publish dari ESP32/simulator
- Menyimpan pesan sementara untuk yang subscribe (bridge)
- **Tidak** menulis ke Supabase sendiri

---

## 4. Cara menjalankan Bridge (detail)

### 4.1 Satu kali setup
Di folder project BinGo:

```bash
cd workers/mqtt-bridge
cp .env.example .env
```

Edit file `.env` (contoh):

```bash
# HiveMQ Cloud (TLS)
MQTT_BROKER_URL=mqtts://c7f36a1bb1d8404789377b45eccc627f.s1.eu.hivemq.cloud:8883
MQTT_USERNAME=BINGO
MQTT_PASSWORD=password-hivemq-kamu
MQTT_TOPIC=bingo/sensor/+/status
MQTT_CLIENT_ID=bingo-supabase-bridge

# Supabase — pakai SERVICE_ROLE (bukan anon key Expo)
SUPABASE_URL=https://fxrdqsjxnqywegxsystg.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...   # dari Supabase → Settings → API → service_role

BIN_HEIGHT_CM=35
SAFE_MARGIN_CM=5
LOG_LEVEL=info
```

Lalu:

```bash
npm install
```

### 4.2 Setiap kali mau demo IoT
```bash
cd workers/mqtt-bridge
npm start
```

Log yang **benar**:

```
Connecting MQTT → mqtts://....hivemq.cloud:8883
MQTT connected
Bridge siap — menunggu ESP32 / simulator…
```

Biarkan terminal ini **tetap terbuka**. Jangan ditutup selama demo.

### 4.3 Uji tanpa ESP32 (wajib coba dulu)
Buka **terminal kedua**:

```bash
cd workers/mqtt-bridge
BIN_ID=bin-001 PERSENTASE=88 npm run simulate
```

Yang harus terjadi:
1. Terminal bridge: `✓ bin-001 (...) → 88%`
2. Supabase → Table Editor → `smart_bins` → `bin-001` fill_level ≈ 88
3. App → tab Tong → angka tong berubah (badge LIVE)

Kalau langkah ini gagal, **jangan** salahkan ESP32 dulu — perbaiki HiveMQ user/pass atau `.env` dulu.

---

## 5. ESP32 (alat fisik)

### 5.1 Yang harus sama dengan bridge
| Di firmware `.ino` | Harus cocok dengan |
|--------------------|--------------------|
| `BIN_ID = "bin-001"` | Baris `id` di tabel `smart_bins` |
| Host HiveMQ + port 8883 | Sama seperti `MQTT_BROKER_URL` (tanpa `mqtts://`) |
| Username / password MQTT | Sama Access Management HiveMQ |
| Topic | `bingo/sensor/<BIN_ID>/status` |
| Payload | `{ "tinggi_sampah_cm": ..., "persentase": ... }` |

### 5.2 Catatan jujur TLS
HiveMQ Cloud **wajib TLS (8883)**.  
Firmware production dengan SIM800L + TinyGSM **tanpa SSL** sering gagal connect ke Cloud.  
Untuk sidang yang aman:
- Buktikan pipeline dengan **simulator** + bridge, **atau**
- ESP32 pakai WiFi + client TLS, **atau**
- Pastikan firmware sudah pakai koneksi aman ke port 8883

### 5.3 “Auto detect”?
**Tidak.** Tong tidak otomatis muncul di HP.
- Tong sudah terdaftar di DB (seed `bin-001` …)
- ESP32 dikunci ke satu `BIN_ID` di kode
- Saat publish + bridge hidup → **isi** tong itu yang update otomatis

---

## 6. Alur penggunaan app (per role)

### Warga
1. Install APK / buka app → daftar/login  
2. Tab **Tong** → lihat isi live (butuh bridge jika mau data dari alat)  
3. **Request Pickup** → pilih tong (alamat otomatis) → kirim  
4. Tab **Metrics** → riwayat request  

### Petugas (`petugas1@bingo.palembang` / `BingoPetugas2026!`)
1. Login → **Dashboard**  
2. Terima tugas → SLA 1 jam  
3. **Rute** → peta OSM + tombol Navigasi  
4. **Pickup** → foto bukti → selesai  
5. **Completed** → daftar selesai  

### Admin (`admin@bingo.palembang` / `BingoAdmin2026!`)
1. Login → monitoring tong live + pengaduan  
2. Bukan “pairing alat” — hanya pantau data yang sudah masuk DB  

---

## 7. Checklist hari sidang (urut)

- [ ] HiveMQ cluster **Running**, credential masih valid  
- [ ] Laptop: `cd workers/mqtt-bridge && npm start` → “Bridge siap”  
- [ ] Uji `BIN_ID=bin-001 PERSENTASE=90 npm run simulate` → app berubah  
- [ ] APK terbaru terpasang (yang OSM, bukan Google Maps blank)  
- [ ] Login petugas/admin berhasil  
- [ ] (Opsional) ESP32 nyala & Serial Monitor menunjukkan PUBLISH OK  

Kalau ESP32 bermasalah di sidang: **tetap demo dengan simulator** — alur ke app sama persis.

---

## 8. Troubleshooting cepat

| Gejala | Penyebab umum | Perbaiki |
|--------|----------------|----------|
| Bridge `Missing env` | `.env` belum diisi | Isi `SUPABASE_*` + MQTT |
| MQTT reconnect terus | User/pass/URL salah | Cek Access Management HiveMQ |
| Simulate OK, app tidak berubah | App belum subscribe / salah akun | Buka tab Tong, pull refresh |
| ESP32 nyala, app diam | Bridge mati **atau** TLS gagal | Cek `npm start` + Serial Monitor |
| `Bin tidak ditemukan` | `BIN_ID` tidak ada di seed | Pakai `bin-001` … `bin-030` |
| Peta blank di APK lama | Masih Google Maps key palsu | Install APK build terbaru (OSM) |

---

## 9. Ringkas satu kalimat

**HiveMQ = tempat pesan IoT; Bridge = yang menulis ke Supabase; App = yang menampilkan. Ketiganya harus nyambung; laptop cukup satu untuk menjalankan bridge saat demo.**

File terkait:
- Bridge: `workers/mqtt-bridge/`
- Firmware: `hardware/bingo_iot_production/`
- Setup Supabase: `docs/SUPABASE_SETUP.md`
