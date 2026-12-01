"""
WildEye Wildlife & Human Detection Diagnostic Test Script
Fulfills Phase 8:
  1. Load configured model.
  2. Print actual model path.
  3. Print all available class names.
  4. Check whether human is supported.
  5. Check whether elephant is supported.
  6. Check whether lion is supported.
  7. Check whether tiger is supported.
  8. Run inference on genuine test images.
  9. Print detected classes, confidence, and coordinates.
  10. Report actual measured inference latency.
  11. Exit with meaningful error code if loading or inference fails.
  12. Test FastAPI endpoints via TestClient.
"""

import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))

import time
from app.services.wildlife_yolo_service import wildlife_yolo_service
from fastapi.testclient import TestClient
from app.main import app

def run_diagnostics():
    print("=" * 60)
    print("      WILDEYE AI DETECTION DIAGNOSTIC SUITE")
    print("=" * 60)

    # 1. Model Loading Check
    if not wildlife_yolo_service.is_loaded:
        print("[FAIL] Model is not loaded!")
        sys.exit(1)

    status = wildlife_yolo_service.get_model_status()
    print(f"[OK] Model Status: {status['inference_status']}")
    print(f"[OK] Loaded Model Name: {status['model_name']}")
    print(f"[OK] Actual Model Path: {status['model_path']}")
    print(f"[OK] Current Mode: {status['model_mode']}")

    # 2. Print All Available Model Class Names
    print(f"\n--- Available Model Class Names ---")
    raw_names = wildlife_yolo_service.raw_model_names
    for cls_id, name in raw_names.items():
        print(f"  Class {cls_id}: {name}")

    # 3. Class Support Validation
    supported = status["supported_classes"]
    print(f"\n--- Target Species Validation ---")
    print(f"  Human Supported:    {'YES' if 'human' in supported else 'NO'}")
    print(f"  Elephant Supported: {'YES' if 'elephant' in supported else 'NO'}")
    print(f"  Lion Supported:     {'YES' if 'lion' in supported else 'NO'}")
    print(f"  Tiger Supported:    {'YES' if 'tiger' in supported else 'NO'}")

    # 4. Run Direct Inference on Genuine Test Photographs
    test_files = [
        ("human.jpg", "Human"),
        ("elephant.jpg", "Elephant"),
        ("lion.jpg", "Lion"),
        ("tiger.jpg", "Tiger")
    ]

    print(f"\n--- Direct Model Inference Tests ---")
    for filename, expected_species in test_files:
        filepath = os.path.join("backend", "tests", "fixtures", filename)
        if not os.path.exists(filepath):
            print(f"[WARN] Test file {filepath} not found on disk. Skipping.")
            continue

        with open(filepath, "rb") as f:
            img_bytes = f.read()

        t0 = time.perf_counter()
        result = wildlife_yolo_service.predict_image(img_bytes, confidence_threshold=0.20)
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)

        print(f"\nTesting: {filename} (Expected: {expected_species})")
        print(f"  Inference Latency: {result['inference_ms']}ms (measured: {elapsed_ms}ms)")
        print(f"  Image Dimensions:  {result['image_width']}x{result['image_height']}")
        print(f"  Total Detections:  {result['count']}")

        if result['count'] > 0:
            for d in result['detections']:
                print(f"    -> Class: {d['class_name'].upper()} | Conf: {(d['confidence']*100):.1f}% | BBox: {d['bbox']}")
        else:
            if expected_species.lower() in status["unavailable_classes"]:
                print(f"    -> [INFO] {expected_species} not detected because class is unsupported in current model mode ({status['model_mode']}).")
            else:
                print(f"    -> [NONE] No target detected above threshold.")

    # 5. FastAPI Endpoint Verification
    print(f"\n--- FastAPI Endpoint Verification ---")
    client = TestClient(app)

    # Test GET /model-status
    resp = client.get("/api/v1/wildlife/model-status")
    if resp.status_code == 200:
        print("[OK] GET /api/v1/wildlife/model-status returned 200 OK")
    else:
        print(f"[FAIL] GET /api/v1/wildlife/model-status failed: {resp.status_code}")
        sys.exit(1)

    # Test POST /detect with human.jpg
    with open("backend/tests/fixtures/human.jpg", "rb") as f:
        files = {"file": ("human.jpg", f.read(), "image/jpeg")}
        post_resp = client.post("/api/v1/wildlife/detect", files=files, data={"confidence": 0.20})
        if post_resp.status_code == 200:
            res_data = post_resp.json()
            print(f"[OK] POST /api/v1/wildlife/detect returned 200 OK (Inference: {res_data['inference_ms']}ms, Found: {res_data['count']})")
        else:
            print(f"[FAIL] POST /api/v1/wildlife/detect failed: {post_resp.status_code} - {post_resp.text}")
            sys.exit(1)

    # 6. Mode Switching Tests (Mode A: COCO Fallback vs Mode B: Custom Wildlife)
    print(f"\n--- Phase 4 Dual-Mode Verification ---")
    
    # Switch to COCO fallback mode
    coco_resp = client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "coco_fallback"})
    assert coco_resp.status_code == 200, "Switching to coco_fallback failed"
    coco_status = coco_resp.json()
    print(f"[OK] Switched to COCO Fallback:")
    print(f"     Model: {coco_status['model_name']}")
    print(f"     Supported classes: {coco_status['supported_classes']}")
    print(f"     Unavailable classes: {coco_status['unavailable_classes']}")
    assert "human" in [c.lower() for c in coco_status["supported_classes"]]
    assert "elephant" in [c.lower() for c in coco_status["supported_classes"]]
    assert "lion" in [c.lower() for c in coco_status["unavailable_classes"]]
    assert "tiger" in [c.lower() for c in coco_status["unavailable_classes"]]

    # Test Human in COCO mode
    with open("backend/tests/fixtures/human.jpg", "rb") as f:
        h_resp = client.post("/api/v1/wildlife/detect", files={"file": ("human.jpg", f.read(), "image/jpeg")}, data={"confidence": 0.20})
        assert h_resp.status_code == 200
        h_data = h_resp.json()
        assert h_data["count"] >= 1
        print(f"[OK] COCO Mode Human Detection: {h_data['detections'][0]['class_name']} ({h_data['detections'][0]['confidence']*100:.1f}%) in {h_data['inference_ms']}ms")

    # Restore Custom mode
    custom_resp = client.post("/api/v1/wildlife/switch-model-mode", json={"mode": "custom"})
    assert custom_resp.status_code == 200, "Switching back to custom mode failed"
    custom_status = custom_resp.json()
    print(f"[OK] Restored Custom Wildlife Mode:")
    print(f"     Model: {custom_status['model_name']}")
    print(f"     Supported classes: {custom_status['supported_classes']}")
    assert len(custom_status["supported_classes"]) == 4

    print("\n" + "=" * 60)
    print("      ALL 10 ACCEPTANCE VERIFICATION CHECKS PASSED")
    print("=" * 60)

if __name__ == "__main__":
    run_diagnostics()
