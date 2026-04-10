import os, zipfile
from flask import Blueprint, request, jsonify
from config import DATA_DIR, API_CONFIG

upload_bp = Blueprint('upload', __name__)

@upload_bp.route('/data/upload', methods=['POST'])
def upload_training_data():
    if 'file' not in request.files:
        return jsonify({"error": "No file"}), 400
    file  = request.files['file']
    label = request.form.get('label', '').lower()
    raw_dir = DATA_DIR / 'raw'
    raw_dir.mkdir(parents=True, exist_ok=True)

    if file.filename.endswith('.zip'):
        zip_path = raw_dir / 'upload.zip'
        file.save(str(zip_path))
        try:
            with zipfile.ZipFile(zip_path, 'r') as z: z.extractall(str(raw_dir))
            os.remove(zip_path)
            return jsonify({"success": True, "message": "ZIP extracted"})
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    ext = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in API_CONFIG['allowed_extensions']:
        return jsonify({"error": f"Unsupported: {ext}"}), 400
    if label not in ('cancer', 'normal'):
        return jsonify({"error": "label must be cancer or normal"}), 400

    save_dir = raw_dir / label
    save_dir.mkdir(exist_ok=True)
    file.save(str(save_dir / file.filename))
    return jsonify({"success": True, "counts": {
        "cancer": len(list((raw_dir/'cancer').glob('*.*'))),
        "normal": len(list((raw_dir/'normal').glob('*.*'))),
    }})

@upload_bp.route('/data/stats', methods=['GET'])
def data_stats():
    raw = DATA_DIR / 'raw'
    return jsonify({
        "cancer_images": len(list((raw/'cancer').glob('*.*'))) if (raw/'cancer').exists() else 0,
        "normal_images": len(list((raw/'normal').glob('*.*'))) if (raw/'normal').exists() else 0,
    })