# Deploy Bridge Gratis (Render) — tanpa laptop hidup

Setelah ini, ESP32 → HiveMQ → **bridge di cloud** → Supabase → app. Laptop boleh mati.

## Syarat

- Akun [Render.com](https://render.com) (gratis, tanpa kartu kredit)
- Kode bridge sudah di GitHub (`workers/mqtt-bridge` + `render.yaml`)
- Nilai env dari `workers/mqtt-bridge/.env` (lokal) — **jangan** commit file `.env`

## 1. Deploy Web Service

### Opsi A — Blueprint (paling cepat)

1. Buka [Render Dashboard](https://dashboard.render.com/) → **New** → **Blueprint**
2. Connect repo **BINGO** (GitHub)
3. Render baca `render.yaml` → service `bingo-mqtt-bridge`
4. Isi env yang `sync: false` (lihat tabel di bawah) → **Apply**

### Opsi B — Manual

1. **New** → **Web Service**
2. Connect repo → **Root Directory:** `workers/mqtt-bridge`
3. **Runtime:** Node · **Build:** `npm install --omit=dev` · **Start:** `npm start`
4. **Instance type:** Free
5. **Health Check Path:** `/health`
6. Tambah Environment Variables (tabel) → **Create Web Service**

## 2. Environment Variables (wajib)

Salin dari `.env` lokal:

| Key | Contoh |
|-----|--------|
| `MQTT_BROKER_URL` | `mqtts://….s1.eu.hivemq.cloud:8883` |
| `MQTT_USERNAME` | `BINGO` |
| `MQTT_PASSWORD` | (password HiveMQ) |
| `SUPABASE_URL` | `https://….supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role (Settings → API) |

Opsional (sudah di `render.yaml`): `MQTT_TOPIC`, `BIN_HEIGHT_CM`, `SAFE_MARGIN_CM`.

`PORT` diisi otomatis oleh Render — jangan hardcode.

## 3. Cek hidup

Setelah deploy sukses, buka URL Render:

```
https://bingo-mqtt-bridge-xxxx.onrender.com/health
```

Harus JSON mirip:

```json
{ "ok": true, "mqtt_connected": true, "service": "bingo-mqtt-bridge" }
```

Log Render: `Bridge siap — menunggu ESP32 / simulator…`

Uji dari laptop (sekali saja):

```bash
cd workers/mqtt-bridge
BIN_ID=bin-001 PERSENTASE=77 npm run simulate
```

Cek Table Editor `smart_bins` / app → isi tong berubah **tanpa** `npm start` lokal.

## 4. Keep-alive (penting di Free)

Render Free **tidur setelah 15 menit** tanpa HTTP request. Saat tidur, MQTT putus → data IoT hilang sampai ada yang hit URL lagi.

**Solusi gratis:** ping `/health` tiap **10 menit**.

1. Daftar [cron-job.org](https://cron-job.org) (gratis) atau [UptimeRobot](https://uptimerobot.com)
2. URL: `https://…onrender.com/health`
3. Interval: **10 menit**
4. Method: GET

Dengan ini + 750 jam/bulan Free ≈ cukup 1 service 24/7.

## 5. Sidang / demo

Checklist:

- [ ] Bridge Render = Live, `/health` → `mqtt_connected: true`
- [ ] Keep-alive cron aktif
- [ ] ESP32/simulator publish ke HiveMQ
- [ ] App BinGo buka map/tong → isi update
- [ ] Laptop **tidak** perlu `npm start` bridge

## Batasan jujur (Free)

| Item | Free Render |
|------|-------------|
| Biaya | Rp 0 |
| Sleep tanpa keep-alive | 15 menit idle |
| Jam/bulan | 750 (≈ 1 app 24/7) |
| Cold start | ~30–60 dtk jika sempat tidur |

Kalau jam Free habis di akhir bulan, service suspend sampai bulan berikutnya — untuk sidang cukup asalkan keep-alive jalan.
