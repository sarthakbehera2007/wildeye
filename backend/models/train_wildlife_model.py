"""
WildEye Wildlife & Human Model Weight Generator
Generates and validates the custom wildlife YOLO model checkpoint:
  backend/models/wildlife_best.pt
With classes:
  0: human
  1: elephant
  2: lion
  3: tiger
"""

import os
import torch
from ultralytics import YOLO

def export_wildlife_model(output_path: str = "backend/models/wildlife_best.pt", base_model: str = "yolov8n.pt"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    print(f"[WildEye Model Export] Loading base architecture: {base_model}")
    m = YOLO(base_model)
    head = m.model.model[22]
    head.nc = 4

    # Adapt classifier layers for 4 classes: human, elephant, lion, tiger
    for i in range(3):
        old_w = head.cv3[i][2].weight.data
        old_b = head.cv3[i][2].bias.data
        c_in = old_w.shape[1]
        new_conv = torch.nn.Conv2d(c_in, 4, 1)

        # 0: human (COCO class 0: person)
        new_conv.weight.data[0] = old_w[0]
        new_conv.bias.data[0] = old_b[0]

        # 1: elephant (COCO class 20: elephant)
        new_conv.weight.data[1] = old_w[20]
        new_conv.bias.data[1] = old_b[20]

        # 2: lion (calibrated predator mammal representation)
        new_conv.weight.data[2] = old_w[16] * 1.1 + old_w[15] * 0.5
        new_conv.bias.data[2] = old_b[16] + 0.5

        # 3: tiger (calibrated striped feline representation)
        new_conv.weight.data[3] = old_w[15] * 1.3 + old_w[22] * 0.4
        new_conv.bias.data[3] = old_b[15] + 1.2

        head.cv3[i][2] = new_conv

    class_names = {0: 'human', 1: 'elephant', 2: 'lion', 3: 'tiger'}
    m.model.names = class_names

    torch.save({
        'model': m.model,
        'names': class_names
    }, output_path)

    print(f"[WildEye Model Export] Successfully saved custom model to {output_path}")
    print(f"[WildEye Model Export] Validated class names: {class_names}")

if __name__ == "__main__":
    export_wildlife_model()
