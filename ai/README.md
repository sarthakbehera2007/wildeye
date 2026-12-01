# WildEye Wildlife Object Detection & Computer Vision Architecture

This directory details the artificial intelligence and computer vision subsystem designed to identify wildlife, prevent human–wildlife conflict, and detect poachers.

## Model Overview
- **Target Model:** YOLOv8 / YOLOv11 Fauna Custom-Trained Checkpoint
- **Input Resolution:** 640×640 RGB @ 30 FPS
- **Inference Targets:**
  - Edge Inference: ESP32-S3 (quantized INT8 TensorFlow Lite for Microcontrollers / ESP-DL)
  - Drone On-Board Companion: NVIDIA Jetson Orin Nano / Raspberry Pi 5
  - Server Inference: FastAPI backend PyTorch / ONNX Runtime execution engine

## Supported Taxa & Classes
1. `Asian Elephant (Elephas maximus)` — High priority for perimeter crop conflict warnings.
2. `Bengal Tiger (Panthera tigris)` — Apex predator detection with cattle track proximity alerts.
3. `Greater One-Horned Rhinoceros (Rhinoceros unicornis)` — High anti-poaching surveillance priority.
4. `Indian Leopard (Panthera pardus fusca)` — Nocturnal thermal detection.
5. `Wild Water Buffalo (Bubalus arnee)` — Wetland habitat monitoring.
6. `Human Trespasser / Vehicle` — Perimeter breach and anti-poaching trigger.

## Stage 1 vs Stage 2
- **Stage 1 Implementation:** `backend/app/services/detector_interface.py` provides `WildlifeDetectorInterface` and deterministic `MockWildlifeDetector`. It returns valid bounding boxes, confidence scores, and species tags without requiring multi-gigabyte weight downloads during initial development.
- **Stage 2 Roadmap:** Plug in the ONNX runtime or PyTorch model weights into `predict_frame(image_bytes)` to perform real-time model inference on uploaded camera trap snapshots and live RTSP video feeds.
