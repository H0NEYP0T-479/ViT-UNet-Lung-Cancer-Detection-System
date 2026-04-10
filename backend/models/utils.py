import cv2
import numpy as np
import torch
from torchvision import transforms
from PIL import Image

classify_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

segment_transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.Grayscale(num_output_channels=1),
    transforms.ToTensor(),
])


def preprocess_for_classification(image_path):
    img = Image.open(image_path).convert('RGB')
    return classify_transform(img).unsqueeze(0)


def preprocess_for_segmentation(image_path):
    img = Image.open(image_path).convert('RGB')
    return segment_transform(img).unsqueeze(0)


def mask_to_base64(mask_tensor, threshold=0.5):
    import base64, io
    mask = torch.sigmoid(mask_tensor).squeeze().cpu().numpy()
    mask = (mask > threshold).astype(np.uint8) * 255
    colored = np.zeros((*mask.shape, 3), dtype=np.uint8)
    colored[:, :, 1] = mask
    pil_img = Image.fromarray(colored)
    buf = io.BytesIO()
    pil_img.save(buf, format='PNG')
    return base64.b64encode(buf.getvalue()).decode('utf-8')


def get_confidence_label(prob_cancer):
    if prob_cancer >= 0.85:   return "High Risk", "red"
    elif prob_cancer >= 0.6:  return "Moderate Risk", "orange"
    elif prob_cancer >= 0.4:  return "Low Risk", "yellow"
    else:                     return "Normal", "green"