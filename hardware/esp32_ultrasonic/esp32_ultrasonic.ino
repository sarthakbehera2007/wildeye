/**
 * WildEye ESP32 HC-SR04 Ultrasonic Distance Sensor Firmware
 * Target: ESP32 DevKit V1 / WROOM-32
 * 
 * Hardware Connections:
 *   HC-SR04 VCC  -> ESP32 5V (VIN)
 *   HC-SR04 GND  -> ESP32 GND
 *   HC-SR04 TRIG -> ESP32 GPIO 5
 *   HC-SR04 ECHO -> ESP32 GPIO 18 (via 1k/2k voltage divider or direct 3.3V safe pin)
 * 
 * Serial Output:
 *   115200 baud
 *   Format: "Object Distance: 20.45 cm" or "No object detected"
 */

#define TRIG_PIN 5
#define ECHO_PIN 18

// Speed of sound at sea level (approx 0.0343 cm/microsecond)
const float SOUND_SPEED_CM_PER_US = 0.0343;

// Max measurement timeout: 35ms corresponds to ~6 meters max distance
const unsigned long TIMEOUT_US = 35000;

void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  // Ensure trigger pin starts low
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);

  Serial.println("[WildEye] ESP32 HC-SR04 Ultrasonic Sensor Initialized on Pins (TRIG:5, ECHO:18)");
}

void loop() {
  // Clear trigger pin for a clean pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);

  // Send a 10 microsecond HIGH pulse to trigger ultrasonic burst
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Measure round-trip echo pulse duration in microseconds
  unsigned long duration_us = pulseIn(ECHO_PIN, HIGH, TIMEOUT_US);

  if (duration_us == 0) {
    // No echo returned within timeout window (out of range or open space)
    Serial.println("No object detected");
  } else {
    // Calculate one-way distance in centimeters
    float distance_cm = (duration_us * SOUND_SPEED_CM_PER_US) / 2.0;

    // Filter physical sensor boundary (HC-SR04 rated 2cm - 400cm)
    if (distance_cm >= 2.0 && distance_cm <= 450.0) {
      Serial.print("Object Distance: ");
      Serial.print(distance_cm, 2);
      Serial.println(" cm");
    } else {
      Serial.println("No object detected");
    }
  }

  // 100ms interval (~10 Hz refresh rate for smooth telemetry)
  delay(100);
}
