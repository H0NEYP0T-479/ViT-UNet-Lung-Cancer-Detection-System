import os, uuid
from flask import Blueprint, request, jsonify
from pathlib import Path
from config import UPLOADS_DIR, MODELS_DIR, API_CONFIG

predict_bp = Blueprint('predict', __name__)
_pipeline = None

def get_pipeline():
    global _pipeline
    if _pipeline is None:
        from models.combined_pipeline import LungCancerPipeline
        vit_path  = MODELS_DIR / 'best_vit_model.pth'
        unet_path = MODELS_DIR / 'best_unet_model.pth'
        _pipeline = LungCancerPipeline(
            vit_path=str(vit_path)   if vit_path.exists()  else None,
            unet_path=str(unet_path) if unet_path.exists() else None,
        )
    return _pipeline

@predict_bp.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

@predict_bp.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({"error": "No file provided"}), 400
    file = request.files['file']
    ext  = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in API_CONFIG['allowed_extensions']:
        return jsonify({"error": f"Unsupported type: {ext}"}), 400
    UPLOADS_DIR.mkdir(exist_ok=True)
    temp_path = UPLOADS_DIR / f"{uuid.uuid4()}.{ext}"
    try:
        file.save(str(temp_path))
        result = get_pipeline().predict(str(temp_path))
        return jsonify({"success": True, "result": result})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if temp_path.exists(): os.remove(temp_path)

@predict_bp.route('/models/info', methods=['GET'])
def model_info():
    return jsonify({
        "vit_model_ready":  (MODELS_DIR / 'best_vit_model.pth').exists(),
        "unet_model_ready": (MODELS_DIR / 'best_unet_model.pth').exists(),
    })