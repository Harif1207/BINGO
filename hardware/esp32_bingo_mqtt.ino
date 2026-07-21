/**
 * BinGo! ESP32 + HC-SR04 → HiveMQ MQTT
 * FASE 1 — Hardware (uji di Arduino IDE)
 *
 * Wiring HC-SR04:
 *   VCC  → 5V (atau 3.3V sesuai modul)
 *   GND  → GND
 *   TRIG → GPIO 5
 *   ECHO → GPIO 18  (pakai voltage divider 5V→3.3V jika modul 5V!)
 *
 * Library (Library Manager):
 *   - PubSubClient by Nick O'Leary
 *   - ArduinoJson by Benoit Blanchon
 */

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// ===== GANTI SESUAI LOKASI TONG =====
const char* BIN_ID = "bin-016";          // harus ada di Supabase smart_bins
const float BIN_HEIGHT_CM = 80.0;        // tinggi interior tong (cm)

// ===== WiFi =====
const char* WIFI_SSID = "NAMA_WIFI";
const char* WIFI_PASS = "PASSWORD_WIFI";

// ===== HiveMQ Cloud =====
const char* MQTT_HOST = "xxxxx.s1.eu.hivemq.cloud";
const int   MQTT_PORT = 8883;
const char* MQTT_USER = "bingo-esp32";
const char* MQTT_PASS_MQTT = "password-mqtt";
const char* MQTT_TOPIC = "bingo/bins/status";

const int TRIG_PIN = 5;
const int ECHO_PIN = 18;
const unsigned long PUBLISH_MS = 10000;  // kirim tiap 10 detik

WiFiClientSecure wifiClient;
PubSubClient mqtt(wifiClient);
unsigned long lastPublish = 0;

float readDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  if (duration == 0) return -1;
  return duration * 0.0343 / 2.0;
}

int fillFromDistance(float distanceCm) {
  if (distanceCm < 0) return -1;
  float filled = BIN_HEIGHT_CM - distanceCm;
  if (filled < 0) filled = 0;
  if (filled > BIN_HEIGHT_CM) filled = BIN_HEIGHT_CM;
  return (int)((filled / BIN_HEIGHT_CM) * 100.0);
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(" OK");
  Serial.println(WiFi.localIP());
}

void connectMqtt() {
  while (!mqtt.connected()) {
    Serial.print("MQTT...");
    String clientId = String("bingo-") + BIN_ID;
    if (mqtt.connect(clientId.c_str(), MQTT_USER, MQTT_PASS_MQTT)) {
      Serial.println(" OK");
    } else {
      Serial.print(" gagal rc=");
      Serial.println(mqtt.state());
      delay(3000);
    }
  }
}

void publishStatus() {
  float distance = readDistanceCm();
  int fill = fillFromDistance(distance);
  if (fill < 0) {
    Serial.println("Sensor timeout");
    return;
  }

  StaticJsonDocument<256> doc;
  doc["bin_id"] = BIN_ID;
  doc["distance_cm"] = round(distance);
  doc["fill_level"] = fill;
  doc["battery_level"] = 100;   // ganti jika ada sensor baterai
  doc["temperature"] = 32.0;    // ganti jika ada DHT/BME

  char buffer[256];
  size_t n = serializeJson(doc, buffer);

  if (mqtt.publish(MQTT_TOPIC, buffer, n)) {
    Serial.print("Published: ");
    Serial.println(buffer);
  } else {
    Serial.println("Publish gagal");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  connectWifi();

  // HiveMQ Cloud pakai TLS; untuk prototipe boleh setInsecure
  wifiClient.setInsecure();
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setBufferSize(512);
  connectMqtt();
}

void loop() {
  if (!mqtt.connected()) connectMqtt();
  mqtt.loop();

  if (millis() - lastPublish >= PUBLISH_MS) {
    lastPublish = millis();
    publishStatus();
  }
}
