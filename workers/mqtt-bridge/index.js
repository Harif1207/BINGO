/**
 * BinGo! MQTT → Supabase Bridge (Production / Thesis Demo)
 *
 * Pipeline:
 *   ESP32 (VL53L0X) ──MQTT──► Public broker ──subscribe──► Worker ──UPDATE──► smart_bins
 *                                                                      │
 *                                                         Supabase Realtime
 *                                                                      │
 *                                                         React Native (binStore)
 *
 * Subscribe: bingo/sensor/+/status   (e.g. bingo/sensor/bin-001/status)
 * Payload:   { "tinggi_sampah_cm": 15, "persentase": 57 }
 *
 * Env: copy .env.example → .env (SERVICE_ROLE key server-side only).
 */

import 'dotenv/config';
import http from 'node:http';
import mqtt from 'mqtt';
import { createClient } from '@supabase/supabase-js';

const {
  MQTT_BROKER_URL = 'mqtt://broker.hivemq.com:1883',
  MQTT_USERNAME,
  MQTT_PASSWORD,
  MQTT_TOPIC = 'bingo/sensor/+/status',
  MQTT_CLIENT_ID = 'bingo-supabase-bridge',
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  LOG_LEVEL = 'info',
  PORT = '3000',
  BIN_HEIGHT_CM = '35',
  SAFE_MARGIN_CM = '5',
} = process.env;

const DEFAULT_BIN_HEIGHT = Number(BIN_HEIGHT_CM) || 35;
const DEFAULT_SAFE_MARGIN = Number(SAFE_MARGIN_CM) || 5;
const DEFAULT_MAX_PAYLOAD = Math.max(1, DEFAULT_BIN_HEIGHT - DEFAULT_SAFE_MARGIN);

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
    console.error('Copy .env.example → .env and set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
}

requireEnv('SUPABASE_URL', SUPABASE_URL);
requireEnv('SUPABASE_SERVICE_ROLE_KEY', SUPABASE_SERVICE_ROLE_KEY);

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function deriveStatus(fillLevel) {
  return fillLevel >= 90 ? 'full' : 'active';
}

/**
 * Extract bin id from topic bingo/sensor/<binId>/status
 * Fallback: payload.bin_id / binId / id
 */
function binIdFromTopic(topic) {
  const parts = String(topic || '').split('/');
  // bingo / sensor / bin-001 / status
  if (parts.length >= 4 && parts[0] === 'bingo' && parts[1] === 'sensor') {
    return parts[2];
  }
  return null;
}

function fillFromTinggiSampah(tinggiCm, maxPayloadCm = DEFAULT_MAX_PAYLOAD) {
  const tinggi = clamp(Number(tinggiCm) || 0, 0, maxPayloadCm);
  return Math.round((tinggi / maxPayloadCm) * 100);
}

function fillFromDistance(distanceCm, binHeightCm = DEFAULT_BIN_HEIGHT, safeMarginCm = DEFAULT_SAFE_MARGIN) {
  const maxPayload = Math.max(1, binHeightCm - safeMarginCm);
  const tinggi = clamp(binHeightCm - Number(distanceCm), 0, maxPayload);
  return Math.round((tinggi / maxPayload) * 100);
}

function parsePayload(topic, raw) {
  let data;
  try {
    data = typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(raw.toString());
  } catch {
    throw new Error('Payload bukan JSON valid');
  }

  const binId =
    binIdFromTopic(topic) ||
    data.bin_id ||
    data.binId ||
    data.id;

  if (!binId || typeof binId !== 'string') {
    throw new Error('bin id tidak ditemukan (topic atau payload)');
  }

  let fillLevel =
    data.persentase ??
    data.fill_level ??
    data.fillLevel ??
    data.volume ??
    data.volume_percent;

  if (fillLevel == null && data.tinggi_sampah_cm != null) {
    fillLevel = fillFromTinggiSampah(data.tinggi_sampah_cm);
  }

  if (fillLevel == null && (data.distance_cm != null || data.jarak_cm != null)) {
    fillLevel = fillFromDistance(
      data.distance_cm ?? data.jarak_cm,
      Number(data.bin_height_cm) || DEFAULT_BIN_HEIGHT,
      Number(data.safe_margin_cm) || DEFAULT_SAFE_MARGIN
    );
  }

  if (fillLevel == null || Number.isNaN(Number(fillLevel))) {
    throw new Error('Butuh persentase / tinggi_sampah_cm / distance_cm');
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
    throw new Error(`Bin tidak ditemukan di DB: ${binId} (cek seed smart_bins)`);
  }
  return data;
}

async function handleMessage(topic, message) {
  const raw = message.toString();
  log('debug', `MQTT ← ${topic}`, raw);

  try {
    const { binId, updates, raw: payload } = parsePayload(topic, raw);
    const row = await updateSmartBin(binId, updates);

    log(
      'info',
      `✓ ${row.id} (${row.name}) → ${row.fill_level}% [${row.status}]`,
      {
        tinggi_sampah_cm: payload.tinggi_sampah_cm,
        persentase: payload.persentase,
        topic,
      }
    );
  } catch (err) {
    log('error', err.message, { topic, raw });
  }
}

let mqttConnected = false;

function connectMqtt() {
  log('info', `Connecting MQTT → ${MQTT_BROKER_URL}`);
  log('info', `Subscribe topic → ${MQTT_TOPIC}`);

  const client = mqtt.connect(MQTT_BROKER_URL, {
    clientId: `${MQTT_CLIENT_ID}-${process.pid}-${Math.random().toString(16).slice(2, 8)}`,
    username: MQTT_USERNAME || undefined,
    password: MQTT_PASSWORD || undefined,
    clean: true,
    reconnectPeriod: 5000,
    connectTimeout: 30_000,
    keepalive: 60,
  });

  client.on('connect', () => {
    mqttConnected = true;
    log('info', 'MQTT connected');
    client.subscribe(MQTT_TOPIC, { qos: 1 }, (err) => {
      if (err) log('error', `Subscribe gagal: ${err.message}`);
      else log('info', 'Bridge siap — menunggu ESP32 / simulator…');
    });
  });

  client.on('message', (topic, message) => {
    void handleMessage(topic, message);
  });

  client.on('reconnect', () => log('warn', 'MQTT reconnecting…'));
  client.on('offline', () => {
    mqttConnected = false;
    log('warn', 'MQTT offline');
  });
  client.on('error', (err) => log('error', `MQTT error: ${err.message}`));
  client.on('close', () => {
    mqttConnected = false;
    log('warn', 'MQTT connection closed');
  });

  return client;
}

const healthServer = http.createServer((req, res) => {
  const path = (req.url || '/').split('?')[0];
  if (path !== '/' && path !== '/health') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'not_found' }));
    return;
  }

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      ok: true,
      service: 'bingo-mqtt-bridge',
      mqtt_connected: mqttConnected,
      broker: MQTT_BROKER_URL,
      topic: MQTT_TOPIC,
      bin_height_cm: DEFAULT_BIN_HEIGHT,
      max_payload_cm: DEFAULT_MAX_PAYLOAD,
      uptime_s: Math.round(process.uptime()),
    })
  );
});

healthServer.listen(Number(PORT), '0.0.0.0', () => {
  log('info', `Health HTTP on 0.0.0.0:${PORT}`);
});

const client = connectMqtt();

function shutdown(signal) {
  log('info', `${signal} — shutting down`);
  try {
    client.end(false, {}, () => {
      healthServer.close(() => process.exit(0));
    });
  } catch {
    process.exit(0);
  }
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
