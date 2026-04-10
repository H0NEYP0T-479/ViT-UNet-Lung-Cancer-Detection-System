import threading
from flask import Blueprint, request, jsonify

train_bp = Blueprint('train', __name__)

_state = {
    "running": False, "epoch": 0, "total_epochs": 0,
    "train_loss": None, "val_acc": None,
    "best_val_acc": 0.0, "message": "Not started", "error": None,
}

def _run_training(config):
    global _state
    try:
        import sys, torch, torch.nn as nn, torch.optim as optim
        from torch.utils.data import DataLoader, random_split
        from pathlib import Path
        sys.path.insert(0, str(Path(__file__).parent.parent))
        from models.vit_classifier import ViTClassifier
        from config import DATA_DIR, MODELS_DIR, TRAINING_CONFIG
        from train import LungDataset, train_transform, val_transform, train_one_epoch, evaluate

        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        ds = LungDataset(DATA_DIR / 'raw', transform=train_transform)
        if len(ds) == 0:
            _state.update({"running": False, "error": "No data found", "message": "Failed"}); return

        n_val = max(1, int(len(ds) * 0.15))
        train_ds, val_ds = random_split(ds, [len(ds) - n_val, n_val])

        epochs     = config.get('epochs',        TRAINING_CONFIG['num_epochs'])
        batch_size = config.get('batch_size',    TRAINING_CONFIG['batch_size'])
        lr         = config.get('learning_rate', TRAINING_CONFIG['learning_rate'])

        train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True,  num_workers=0)
        val_loader   = DataLoader(val_ds,   batch_size=batch_size, shuffle=False, num_workers=0)

        model     = ViTClassifier(pretrained=True).to(device)
        optimizer = optim.AdamW(model.parameters(), lr=lr)
        criterion = nn.CrossEntropyLoss()
        _state['total_epochs'] = epochs

        for epoch in range(1, epochs + 1):
            if not _state['running']:
                _state['message'] = 'Stopped'; return
            train_loss, _ = train_one_epoch(model, train_loader, optimizer, criterion, device)
            _, val_acc    = evaluate(model, val_loader, criterion, device)
            _state.update({'epoch': epoch, 'train_loss': round(train_loss, 4),
                           'val_acc': round(val_acc, 4), 'message': f'Epoch {epoch}/{epochs}'})
            if val_acc > _state['best_val_acc']:
                _state['best_val_acc'] = val_acc
                MODELS_DIR.mkdir(exist_ok=True)
                torch.save({'epoch': epoch, 'model_state_dict': model.state_dict()},
                           MODELS_DIR / 'best_vit_model.pth')

        _state.update({"running": False, "message": "Training complete ✓"})
    except Exception as e:
        _state.update({"running": False, "error": str(e), "message": "Failed"})

@train_bp.route('/train/start', methods=['POST'])
def start_training():
    if _state['running']:
        return jsonify({"error": "Already running"}), 400
    config = request.get_json() or {}
    _state.update({"running": True, "epoch": 0, "total_epochs": 0,
                   "train_loss": None, "val_acc": None,
                   "best_val_acc": 0.0, "message": "Starting...", "error": None})
    threading.Thread(target=_run_training, args=(config,), daemon=True).start()
    return jsonify({"success": True, "message": "Training started"})

@train_bp.route('/train/status', methods=['GET'])
def training_status():
    return jsonify(_state)

@train_bp.route('/train/stop', methods=['POST'])
def stop_training():
    _state['running'] = False
    return jsonify({"success": True})