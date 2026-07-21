/**
 * BinGo! MQTT → Supabase Bridge
 *
 * Alur:
 *   ESP32 ──MQTT──► HiveMQ ──subscribe──► Worker ini ──UPDATE──► smart_bins (Supabase)
 *
 * Payload yang diharapkan dari ESP32 (topik: bingo/bins/status):
 * {
 *   "bin_id": "bin-016",
 *   "distance_cm": 12,
 *   "fill_level": 92,
 *   "battery_level": 78,
 *   "temperature": 33.0
 * }
 */

import 'dotenv/config';
import mqtt from 'mqtt';
import { createClient } from '@supabase/supabase-js';

const {
  MQTT_BROKER_URL,
  MQTT_USERNAME,
  MQTT_PASSWORD,
  MQTT_TOPIC = 'bingo/bins/status',
  MQTT_CLIENT_ID = 'bingo-supabase-bridge',
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  LOG_LEVEL = 'info',
} = process.env;

function log(level, message, meta) {
  const levels = { error: 0, warn: 1, info: 2, debug: 3 };
  if ((levels[level] ?? 2) > (levels[LOG_LEVEL] ?? 2)) return;
  const stamp = new Date().toISOString();
  if (meta !== undefined) {
    console.log(`[${stamp}] [${level.toUpperCase()}] ${message}`, meta);
  } else {
    console.log(`[${stamp}] [${level.toUpperCase()}] ${message}`);
  }
}

function requireEnv(name, value) {
  if (!value) {
    console.error(`Missing env: ${name}`);
    process.exit(1);
  }
}

requireEnv('MQTT_BROKER_URL', MQTT_BROKER_URL);
requireEnv('SUPABASE_URL', SUPABASE_URL);
requireEnv('SUPABASE_SERVICE_ROLE_KEY', SUPABASE_SERVICE_ROLE_KEY);

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function deriveStatus(fillLevel) {
  if (fillLevel >= 90) return 'full';
  if (fillLevel >= 0) return 'active';
  return 'active';
}

/**
 * Hitung fill_level dari jarak ultrasonik jika ESP32 hanya kirim distance_cm.
 * Asumsi tinggi tong kosong ~80 cm (bisa disesuaikan per bin nanti).
 */
function fillFromDistance(distanceCm, binHeightCm = 80) {
  const usable = clamp(binHeightCm - distanceCm, 0, binHeightCm);
  return Math.round((usable / binHeightCm) * 100);
}

function parsePayload(raw) {
  let data;
  try {
    data = typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(raw.toString());
  } catch {
    throw new Error('Payload bukan JSON valid');
  }

  const binId = data.bin_id || data.binId || data.id;
  if (!binId || typeof binId !== 'string') {
    throw new Error('Field bin_id wajib ada');
  }

  let fillLevel =
    data.fill_level ?? data.fillLevel ?? data.volume ?? data.volume_percent;

  if (fillLevel == null && data.distance_cm != null) {
    fillLevel = fillFromDistance(Number(data.distance_cm), Number(data.bin_height_cm) || 80);
  }

  if (fillLevel == null || Number.isNaN(Number(fillLevel))) {
    throw new Error('Butuh fill_level atau distance_cm');
  }

  fillLevel = clamp(Math.round(Number(fillLevel)), 0, 100);

  const updates = {
    fill_level: fillLevel,
    status: deriveStatus(fillLevel),
    last_updated: new Date().toISOString(),
  };

  if (data.battery_level != null || data.batteryLevel != null) {
    updates.battery_level = clamp(
      Math.round(Number(data.battery_level ?? data.batteryLevel)),
      0,
      100
    );
  }

  if (data.temperature != null) {
    updates.temperature = Number(data.temperature);
  }

  return { binId, updates, raw: data };
}

async function updateSmartBin(binId, updates) {
  const { data, error } = await supabase
    .from('smart_bins')
    .update(updates)
    .eq('id', binId)
    .select('id, name, fill_level, status')
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase update gagal: ${error.message}`);
  }

  if (!data) {
    throw new Error(`Bin tidak ditemukan di DB: ${binId}`);
  }

  return data;
}

async function handleMessage(topic, message) {
  const raw = message.toString();
  log('debug', `MQTT message on ${topic}`, raw);

  try {
    const { binId, updates, raw: payload } = parsePayload(raw);
    const row = await updateSmartBin(binId, updates);

    log('info', `Updated ${row.id} (${row.name}) → ${row.fill_level}% [${row.status}]`, {
      battery: updates.battery_level,
      temp: updates.temperature,
      from: payload.distance_cm != null ? `distance ${payload.distance_cm}cm` : 'fill_level',
    });
  } catch (err) {
    log('error', err.message, { raw });
  }
}

function connectMqtt() {
  log('info', `Connecting MQTT → ${MQTT_BROKER_URL}`);

  const client = mqtt.connect(MQTT_BROKER_URL, {
    clientId: `${MQTT_CLIENT_ID}-${process.pid}`,
    username: MQTT_USERNAME || undefined,
    password: MQTT_PASSWORD || undefined,
    clean: true,
    reconnectPeriod: 5000,
    connectTimeout: 30_000,
  });

  client.on('connect', () => {
    log('info', `MQTT connected. Subscribe: ${MQTT_TOPIC}`);
    client.subscribe(MQTT_TOPIC, { qos: 1 }, (err) => {
      if (err) log('error', `Subscribe gagal: ${err.message}`);
      else log('info', 'Bridge siap — menunggu data ESP32...');
    });
  });

  client.on('message', (topic, message) => {
    handleMessage(topic, message);
  });

  client.on('reconnect', () => log('warn', 'MQTT reconnecting...'));
  client.on('error', (err) => log('error', `MQTT error: ${err.message}`));
  client.on('close', () => log('warn', 'MQTT connection closed'));

  return client;
}

// Health endpoint sederhana untuk Render/Railway (HTTP check)
import http from 'node:http';

const PORT = process.env.PORT || 3000;
http
  .createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'bingo-mqtt-bridge', topic: MQTT_TOPIC }));
  })
  .listen(PORT, () => log('info', `Health server on :${PORT}`));

const client = connectMqtt();

function shutdown(signal) {
  log('info', `${signal} received — shutting down`);
  client.end(false, {}, () => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
