import torch
import torch.nn.functional as F
from .vit_classifier import load_vit_model
from .unet_segmenter import load_unet_model
from .utils import preprocess_for_classification, preprocess_for_segmentation, mask_to_base64, get_confidence_label


class LungCancerPipeline:
    def __init__(self, vit_path=None, unet_path=None, device=None):
        self.device = device or ('cuda' if torch.cuda.is_available() else 'cpu')
        print(f"Pipeline using: {self.device}")
        self.vit  = load_vit_model(vit_path, self.device)
        self.unet = load_unet_model(unet_path, self.device)

    def predict(self, image_path):
        # Classification
        cls_input = preprocess_for_classification(image_path).to(self.device)
        with torch.no_grad():
            probs = F.softmax(self.vit(cls_input), dim=1)[0]
        prob_normal = probs[0].item()
        prob_cancer = probs[1].item()
        label, color = get_confidence_label(prob_cancer)

        # Segmentation
        seg_input = preprocess_for_segmentation(image_path).to(self.device)
        with torch.no_grad():
            seg_out = self.unet(seg_input)
        mask_b64 = mask_to_base64(seg_out)

        return {
            "prediction": "Cancer" if prob_cancer > 0.5 else "Normal",
            "risk_label": label,
            "risk_color": color,
            "probability_cancer": round(prob_cancer * 100, 2),
            "probability_normal": round(prob_normal * 100, 2),
            "segmentation_mask": mask_b64,
            "device_used": self.device,
        }