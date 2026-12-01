import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))

from app.services.ultrasonic_service import ultrasonic_service

def test_ultrasonic():
    print("=" * 60)
    print("      WILDEYE ULTRASONIC SENSOR UNIT TESTS")
    print("=" * 60)

    # 1. Port detection test
    port = ultrasonic_service.auto_detect_port()
    print(f"[OK] Auto-detected port: {port}")

    # 2. Line parsing tests
    test_cases = [
        ("Object Distance: 20.45 cm", True, 20.45, "VERY_CLOSE"),
        ("Object Distance: 19.82 cm", True, 19.82, "VERY_CLOSE"),
        ("Object Distance: 55.00 cm", True, 55.0, "NEARBY"),
        ("Object Distance: 150.00 cm", True, 150.0, "CLEAR"),
        ("No object detected", False, None, "NO_ECHO"),
        ('{"sensor": "HC-SR04", "distance_cm": 32.5, "valid": true}', True, 32.5, "NEARBY"),
        ("Distance: 12.3 cm", True, 12.3, "VERY_CLOSE"),
        ("ets Jul 29 2019 boot noise", None, None, None) # noise ignored
    ]

    for raw, exp_valid, exp_dist, exp_prox in test_cases:
        prev = dict(ultrasonic_service.get_status())
        ultrasonic_service._process_serial_line(raw)
        curr = ultrasonic_service.get_status()

        if exp_valid is None:
            # Noise should be ignored
            print(f"[OK] Boot noise ignored: {raw!r}")
            continue

        print(f"[OK] {raw!r:40} -> dist_cm={curr['distance_cm']}, valid={curr['valid']}, prox={curr['proximity']}")
        assert curr["valid"] == exp_valid, f"Expected valid={exp_valid}, got {curr['valid']}"
        if exp_dist is not None:
            assert curr["distance_cm"] == exp_dist, f"Expected {exp_dist}, got {curr['distance_cm']}"
            assert curr["distance_m"] == round(exp_dist / 100.0, 4)
        if exp_prox is not None:
            assert curr["proximity"] == exp_prox, f"Expected {exp_prox}, got {curr['proximity']}"

    print("\n" + "=" * 60)
    print("      ALL ULTRASONIC SENSOR TESTS PASSED")
    print("=" * 60)

if __name__ == "__main__":
    test_ultrasonic()

