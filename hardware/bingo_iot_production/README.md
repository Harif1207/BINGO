# Firmware ESP32 BinGo! (FULL)

File utama: **`bingo_iot_production.ino`**

## Yang perlu diganti di kode

| Konstanta | Isi |
|-----------|-----|
| `WIFI_SSID` / `WIFI_PASS` | WiFi 2.4 GHz |
| `MQTT_PASS` | Password HiveMQ (sama bridge `.env`) |
| `BIN_ID` | `bin-001` … (harus ada di Supabase) |

Host MQTT sudah: `c7f36a1bb1d8404789377b45eccc627f.s1.eu.hivemq.cloud:8883` user `BINGO`.

## Library Arduino

1. PubSubClient (Nick O'Leary)
2. Adafruit VL53L0X
3. ArduinoJson

Board: **ESP32 Dev Module** · Serial **115200**

## Wiring VL53L0X

| Sensor | ESP32 |
|--------|-------|
| VIN | 3V3 |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

## Uji

1. Upload firmware → Serial Monitor: `WiFi OK`, `MQTT CONNECTED`, `PUBLISH OK`
2. Bridge hidup (Actions / `npm start`)
3. App / Table Editor → `smart_bins.fill_level` berubah

## Catatan

- Versi ini = **WiFi + TLS** (cocok HiveMQ Cloud).
- Versi SIM800L lama tidak TLS-ready ke port 8883; pakai WiFi untuk sidang.
