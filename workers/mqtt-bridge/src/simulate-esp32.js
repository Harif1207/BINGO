/**
 * Simulator ESP32 — kirim payload palsu ke MQTT (tanpa hardware).
 * Berguna untuk uji bridge sebelum ESP32 fisik siap.
 *
 * Usage:
 *   npm run simulate
 *   BIN_ID=bin-016 FILL_LEVEL=95 npm run simulate
 */

import 'dotenv/config';
import mqtt from 'mqtt';

const {
  MQTT_BROKER_URL,
  MQTT_USERNAME,
  MQTT_PASSWORD,
  MQTT_TOPIC = 'bingo/bins/status',
} = process.env;

const binId = process.env.BIN_ID || 'bin-016';
const fillLevel = Number(process.env.FILL_LEVEL ?? 92);

if (!MQTT_BROKER_URL) {
  console.error('Set MQTT_BROKER_URL di .env');
  process.exit(1);
}

const payload = {
  bin_id: binId,
  fill_level: fillLevel,
  distance_cm: Math.round(80 * (1 - fillLevel / 100)),
  battery_level: 78,
  temperature: 33.0,
  ts: new Date().toISOString(),
};

const client = mqtt.connect(MQTT_BROKER_URL, {
  clientId: `bingo-esp32-sim-${Date.now()}`,
  username: MQTT_USERNAME || undefined,
  password: MQTT_PASSWORD || undefined,
});

client.on('connect', () => {
  console.log('Connected. Publishing to', MQTT_TOPIC);
  console.log(JSON.stringify(payload, null, 2));
  client.publish(MQTT_TOPIC, JSON.stringify(payload), { qos: 1 }, (err) => {
    if (err) console.error('Publish error:', err.message);
    else console.log('Published OK');
    client.end();
  });
});

client.on('error', (err) => {
  console.error('MQTT error:', err.message);
  process.exit(1);
});
