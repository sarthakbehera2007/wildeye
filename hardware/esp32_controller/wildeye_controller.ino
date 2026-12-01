/**
 * WildEye ESP32 Handheld Ground Controller Firmware
 * Version: 1.0.0-stage1-stub
 * Target: ESP32 Handheld with 128x64 OLED & Dual Analog Gimbals
 */

#include <WiFi.h>
#include <esp_now.h>

#define PIN_JOYSTICK_X 34
#define PIN_JOYSTICK_Y 35
#define PIN_ALT_UP     12
#define PIN_ALT_DOWN   14
#define PIN_RTH_BTN    27

typedef struct struct_message {
    char drone_id[16];
    int pitch;
    int roll;
    int yaw;
    int throttle;
    bool return_to_home;
} struct_message;

struct_message telemetryData;

void setup() {
  Serial.begin(115200);
  Serial.println("[WildEye Remote] Booting handheld ranger ground control terminal...");
  
  pinMode(PIN_ALT_UP, INPUT_PULLUP);
  pinMode(PIN_ALT_DOWN, INPUT_PULLUP);
  pinMode(PIN_RTH_BTN, INPUT_PULLUP);
  
  Serial.println("[WildEye Remote] Telemetry interface initialized for Stage 2 RF link.");
}

void loop() {
  // Reads analog stick inputs and dispatches safe flight commands
  delay(50);
}
