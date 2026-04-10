# Training Guide

## Overview
This guide explains how to train the Vision Transformer (ViT) and U-Net models for lung cancer detection.

## Prerequisites
- Python 3.8+
- PyTorch with CUDA support (recommended)
- Training dataset in `backend/data/raw/` directory
- At least 8GB GPU memory (or 16GB RAM for CPU)

## Dataset Preparation

### Directory Structure
```
backend/data/raw/
├── cancer/
│   ├── ct_scan_001.jpg
│   ├── ct_scan_002.jpg
│   └── ...
└── normal/
    ├── ct_scan_101.jpg
    ├── ct_scan_102.jpg
    └── ...
```

### Data Format
- **Supported formats**: JPG, PNG, DICOM
- **Recommended size**: 512x512 or 224x224
- **Color**: Grayscale or RGB
- **Dataset split**: 80% training, 10% validation, 10% test

## Training ViT Model

### Via API
```bash
curl -X POST http://localhost:5000/api/train/start \
  -H "Content-Type: application/json" \
  -d '{
    "epochs": 50,
    "batch_size": 32,
    "learning_rate": 0.001,
    "model_type": "vit"
  }'
```

### Monitor Training
```bash
curl http://localhost:5000/api/train/status
```

### Expected Results
- **Accuracy**: 90-95%
- **Training time**: 2-4 hours (GPU)
- **Best epoch**: Usually around epoch 30-40

## Training U-Net Model

### Configuration
```json
{
  "epochs": 50,
  "batch_size": 32,
  "learning_rate": 0.001,
  "model_type": "unet"
}
```

### Segmentation Training
The U-Net model requires binary masks for training:

```
backend/data/raw/
├── cancer/
│   ├── image_001.jpg
│   └── image_001_mask.jpg
└── normal/
    ├── image_101.jpg
    └── image_101_mask.jpg
```

### Expected Results
- **Dice Score**: 0.85-0.95
- **IoU**: 0.80-0.90
- **Training time**: 3-5 hours (GPU)

## Hyperparameter Tuning

### Learning Rate Schedule
```python
# Recommended schedule
initial_lr = 0.001
# Reduce by 0.1 every 10 epochs
```

### Batch Size Impact
- **Larger batches** (64+): Faster training, less GPU memory variation
- **Smaller batches** (8-16): Better generalization, slower training

### Optimizer Options
- **Adam**: Recommended for most tasks (current)
- **SGD with momentum**: For fine-tuning
- **AdamW**: For better weight decay handling

## Advanced Training

### Transfer Learning
```python
# Use pretrained weights
vit_model = ViTClassifier(pretrained=True)
```

### Data Augmentation
The system applies:
- Random rotation (±15°)
- Random zoom (0.9-1.1)
- Brightness/contrast adjustment
- Random flip

### Multi-GPU Training
To train on multiple GPUs:
```python
model = nn.DataParallel(model, device_ids=[0, 1])
```

## Saving Models

### Automatic Checkpoint
Models are automatically saved:
- Best model: `backend/trained_models/best_vit_model.pth`
- Latest model: `backend/trained_models/latest_vit_model.pth`

### Manual Save
```python
from models.utils import ModelUtils
ModelUtils.save_model(model, 'backend/trained_models/custom_model.pth')
```

## Evaluation

### Training Metrics
Monitor these metrics during training:
- **Accuracy**: Classification correctness
- **Loss**: Cross-entropy loss
- **Precision**: True positives / (true positives + false positives)
- **Recall**: True positives / (true positives + false negatives)
- **F1 Score**: Harmonic mean of precision and recall

### Validation
```bash
# Check training status includes validation metrics
curl http://localhost:5000/api/train/status
```

## Common Issues

### Out of Memory (OOM)
- **Solution**: Reduce batch size to 16 or 8
- **Alternative**: Use gradient accumulation

### Slow Training
- **Solution**: Ensure GPU is being used
- **Check**: Monitor with `nvidia-smi`

### Poor Accuracy
- **Solutions**:
  - Increase dataset size
  - Improve data quality
  - Adjust learning rate
  - Train for more epochs

## Performance Tips

### Optimization
1. Use CUDA-enabled GPU
2. Use mixed precision training
3. Use data loading with multiple workers
4. Pre-resize images to target size

### Early Stopping
Training automatically stops if no improvement for 10 epochs.

## Production Deployment

### Model Export
```python
# Export to ONNX
torch.onnx.export(model, dummy_input, "model.onnx")
```

### Quantization
```python
# Quantize model for faster inference
quantized_model = torch.quantization.quantize_dynamic(
    model, {torch.nn.Linear}, dtype=torch.qint8
)
```

## Troubleshooting

### Model Not Improving
1. Check data quality
2. Verify labels are correct
3. Try different learning rates
4. Increase data augmentation

### Training Too Slow
1. Reduce image size
2. Increase batch size
3. Use GPU acceleration
4. Enable mixed precision

### Validation Loss Increasing
1. Reduce learning rate
2. Add regularization
3. Implement early stopping
4. Reduce model complexity

## Next Steps
1. Prepare your dataset
2. Start training via API
3. Monitor training progress
4. Evaluate on test set
5. Deploy to production
