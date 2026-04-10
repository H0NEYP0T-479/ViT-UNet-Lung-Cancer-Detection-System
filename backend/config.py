import os
from pathlib import Path

BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / 'data'
MODELS_DIR = BASE_DIR / 'trained_models'
UPLOADS_DIR = BASE_DIR / 'uploads'

DATA_DIR.mkdir(exist_ok=True)
(DATA_DIR / 'raw').mkdir(exist_ok=True)
(DATA_DIR / 'raw' / 'cancer').mkdir(exist_ok=True)
(DATA_DIR / 'raw' / 'normal').mkdir(exist_ok=True)
(DATA_DIR / 'processed').mkdir(exist_ok=True)
MODELS_DIR.mkdir(exist_ok=True)
UPLOADS_DIR.mkdir(exist_ok=True)

MODEL_CONFIG = {
    'vit_model_name': 'vit_base_patch16_224',
    'vit_pretrained': True,
    'vit_img_size': 224,
    'unet_img_size': 256,
    'segmentation_threshold': 0.5,
}

TRAINING_CONFIG = {
    'batch_size': 8,
    'learning_rate': 1e-4,
    'num_epochs': 5,
    'img_size': 64,
    'val_split': 0.15,
    'test_split': 0.15,
    'seed': 42,
}

API_CONFIG = {
    'max_upload_size': 50 * 1024 * 1024,
    'allowed_extensions': {'jpg', 'jpeg', 'png'},
    'debug': True,
}

DEVICE = 'cuda'