from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from datetime import datetime

class WildlifeDetectorInterface(ABC):
    """
    Abstract interface for Wildlife Object Detection Models.
    Future stages will implement YOLOv8 / YOLOv11 / Wildlife-ResNet on edge or server.
    """
    @abstractmethod
    async def predict_frame(self, image_bytes: bytes) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_model_info(self) -> Dict[str, Any]:
        pass


class MockWildlifeDetector(WildlifeDetectorInterface):
    """
    Deterministic mock wildlife detector for Stage 1 demo mode.
    Simulates detection predictions without requiring heavy deep-learning weights.
    """
    def __init__(self):
        self.model_name = "WildEye-YOLOv8-Fauna-v1.2 (Simulated)"
        self.supported_species = [
            "Asian Elephant (Elephas maximus)",
            "Bengal Tiger (Panthera tigris)",
            "Greater One-Horned Rhinoceros (Rhinoceros unicornis)",
            "Indian Leopard (Panthera pardus fusca)",
            "Wild Water Buffalo (Bubalus arnee)",
            "Sambar Deer (Rusa unicolor)"
        ]

    def get_model_info(self) -> Dict[str, Any]:
        return {
            "model_name": self.model_name,
            "version": "1.2.0-mock",
            "framework": "PyTorch / ONNX Runtime",
            "status": "Simulated (Stage 1)",
            "supported_classes": self.supported_species,
            "inference_target": "Edge ESP32-S3 / Server GPU",
            "is_simulated": True
        }

    async def predict_frame(self, image_bytes: bytes) -> List[Dict[str, Any]]:
        # Returns simulated bounding boxes
        return [
            {
                "species": "Asian Elephant (Elephas maximus)",
                "confidence": 0.942,
                "bbox": [120, 85, 340, 290],  # [x1, y1, x2, y2]
                "risk_category": "Medium",
                "notes": "Solitary adult bull near perimeter crop boundary",
                "is_simulated": True,
                "timestamp": datetime.utcnow().isoformat()
            }
        ]

detector_service = MockWildlifeDetector()
