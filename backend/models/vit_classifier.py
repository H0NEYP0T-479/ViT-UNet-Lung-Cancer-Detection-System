import torch
import torch.nn as nn
import timm
from pathlib import Path


class ViTClassifier(nn.Module):
    def __init__(self, model_name='vit_base_patch16_224', num_classes=2, pretrained=True):
        super().__init__()
        self.model = timm.create_model(model_name, pretrained=pretrained, num_classes=num_classes)

    def forward(self, x):
        return self.model(x)


def load_vit_model(model_path=None, device='cpu'):
    model = ViTClassifier(pretrained=False)
    if model_path and Path(model_path).exists():
        checkpoint = torch.load(model_path, map_location=device)
        model.load_state_dict(checkpoint['model_state_dict'])
        print(f"✓ ViT loaded from {model_path}")
    model.to(device)
    model.eval()
    return model