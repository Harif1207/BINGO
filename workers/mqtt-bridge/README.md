# BinGo! MQTT → Supabase Bridge (Production IoT)

```
ESP32 (VL53L0X + SIM800L)
   │  MQTT  bingo/sensor/bin-001/status
   │  { tinggi_sampah_cm, persentase }
   ▼
broker.hivemq.com:1883
   │
   ▼
workers/mqtt-bridge (Node.js)
   │  UPDATE smart_bins.fill_level
   ▼
Supabase Realtime  →  React Native binStore.subscribeToBins()
```

Firmware: `hardware/bingo_iot_production/bingo_iot_production.ino`  
Kalibrasi tong: **35 cm**, batas aman **5 cm**, max payload **30 cm**.

---

## Production gratis (tanpa laptop)

Deploy ke **Render Free** + keep-alive ping `/health` tiap 10 menit:

→ Panduan lengkap: [`docs/DEPLOY_BRIDGE_RENDER.md`](../../docs/DEPLOY_BRIDGE_RENDER.md)  
→ Blueprint: `render.yaml` di root repo

Setelah live, **tidak perlu** `npm start` di laptop.

---

## Setup Bridge (lokal / demo sekali)

```bash
cd workers/mqtt-bridge
cp .env.example .env
# Isi SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (Settings → API → service_role)
# + MQTT HiveMQ Cloud (mqtts://…:8883)
npm install
npm start
```

Log yang diharapkan: `Bridge siap — menunggu ESP32 / simulator…`  
Health: `http://localhost:3000/health` → `{ "ok": true, "mqtt_connected": true }`

### Uji tanpa hardware

Terminal lain:

```bash
cd workers/mqtt-bridge
BIN_ID=bin-001 PERSENTASE=92 npm run simulate
```

Cek: log bridge `→ 92% [full]` · Table Editor `smart_bins` · app map/realtime.

---

## Flash ESP32

1. Arduino IDE → board **ESP32 Dev Module**
2. Install library: TinyGSM, PubSubClient, Adafruit VL53L0X, ArduinoJson
3. Buka `hardware/bingo_iot_production/bingo_iot_production.ino`
4. Sesuaikan `BIN_ID`, `GPRS_APN` (operator SIM), pastikan MQTT = `broker.hivemq.com:1883`
5. Upload · Serial Monitor **115200**

Wiring ringkas: VL53L0X SDA21/SCL22 · SIM800L TX→GPIO16 RX→GPIO17 (supply 4V terpisah!).

---

## Troubleshooting

| Gejala | Cek |
|--------|-----|
| Missing SUPABASE_* | `.env` belum diisi service_role |
| Bin tidak ditemukan | `BIN_ID` harus ada di seed (`bin-001` …) |
| App tidak live | Pastikan realtime publication `smart_bins` + `subscribeToBins()` |
| GPRS gagal | APN, antena, power SIM800L ≥2A peak |
| VL53L0X error | Wiring I2C / 3V3 |

⚠️ `SUPABASE_SERVICE_ROLE_KEY` hanya untuk worker — jangan masukkan ke Expo / APK.
