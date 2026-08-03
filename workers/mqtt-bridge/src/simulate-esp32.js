/**
 * Simulator ESP32 — uji bridge tanpa hardware (payload production).
 *
 * Usage:
 *   npm run simulate
 *   BIN_ID=bin-001 PERSENTASE=57 npm run simulate
 */

import 'dotenv/config';
import mqtt from 'mqtt';

const {
  MQTT_BROKER_URL = 'mqtt://broker.hivemq.com:1883',
  MQTT_USERNAME,
  MQTT_PASSWORD,
  BIN_HEIGHT_CM = '35',
  SAFE_MARGIN_CM = '5',
} = process.env;

const binId = process.env.BIN_ID || 'bin-001';
const binHeight = Number(BIN_HEIGHT_CM) || 35;
const safeMargin = Number(SAFE_MARGIN_CM) || 5;
const maxPayload = Math.max(1, binHeight - safeMargin);

const persentase = Number(process.env.PERSENTASE ?? process.env.FILL_LEVEL ?? 57);
const tinggiSampahCm = Math.round((persentase / 100) * maxPayload * 10) / 10;
const jarakCm = Math.round((binHeight - tinggiSampahCm) * 10) / 10;

const topic = `bingo/sensor/${binId}/status`;

const payload = {
  tinggi_sampah_cm: tinggiSampahCm,
  persentase: Math.max(0, Math.min(100, Math.round(persentase))),
  jarak_cm: jarakCm,
  bin_id: binId,
  tinggi_tong_cm: binHeight,
};

const client = mqtt.connect(MQTT_BROKER_URL, {
  clientId: `bingo-esp32-sim-${Date.now()}`,
  username: MQTT_USERNAME || undefined,
  password: MQTT_PASSWORD || undefined,
});

client.on('connect', () => {
  console.log('Connected →', MQTT_BROKER_URL);
  console.log('Topic     →', topic);
  console.log(JSON.stringify(payload, null, 2));
  client.publish(topic, JSON.stringify(payload), { qos: 1 }, (err) => {
    if (err) console.error('Publish error:', err.message);
    else console.log('Published OK — cek bridge log & Table Editor smart_bins');
    client.end();
  });
});

client.on('error', (err) => {
  console.error('MQTT error:', err.message);
  process.exit(1);
});
