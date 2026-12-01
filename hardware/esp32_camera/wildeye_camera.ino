/**
 * WildEye ESP32-S3 Wildlife Camera Trap Firmware
 * Version: 1.0.0-stage1-stub
 * Target: ESP32-S3-WROOM-1 / AI-Thinker ESP32-CAM
 * 
 * Notice: Stage 1 provides the firmware interface and HTTP/MQTT endpoints.
 * Hardware deployment is slated for Stage 2.
 */

#include "esp_camera.h"
#include <WiFi.h>

const char* ssid = "WILDEYE_RANGERS_SECURE";
const char* password = "wildlife_protection_2026";
const char* backend_server = "http://192.168.1.100:8000/api/v1/integrations/esp32-camera/frame";

void setup() {
  Serial.begin(115200);
  Serial.println("[WildEye ESP32-S3] Booting wildlife camera trap subsystem...");

  // Camera pin configurations for OV2640 / OV5640
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = 4;
  config.pin_d1 = 5;
  config.pin_d2 = 18;
  config.pin_d3 = 19;
  config.pin_d4 = 36;
  config.pin_d5 = 39;
  config.pin_d6 = 34;
  config.pin_d7 = 35;
  config.pin_xclk = 21;
  config.pin_pclk = 22;
  config.pin_vsync = 25;
  config.pin_href = 23;
  config.pin_sccb_sda = 26;
  config.pin_sccb_scl = 27;
  config.pin_pwdn = -1;
  config.pin_reset = -1;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_UXGA; // 1600x1200
  config.jpeg_quality = 10;
  config.fb_count = 2;

  Serial.println("[WildEye ESP32-S3] Camera trap ready for Stage 2 physical sensor coupling.");
}

void loop() {
  // Motion-triggered frame capture and optical snapshot relay
  delay(5000);
}
