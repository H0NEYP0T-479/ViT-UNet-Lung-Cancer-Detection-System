# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Currently, no authentication is required. Future versions should implement JWT tokens.

## Endpoints

### Health Check
**GET** `/health`

Check if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "message": "Lung Cancer Detection API is running"
}
```

---

## Upload Endpoints

### Upload Single Image
**POST** `/upload/image`

Upload a single medical image for analysis.

**Parameters:**
- `file` (FormData, required): Image file (jpg, jpeg, png, gif, dcm)

**Response:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "filename": "image_name.jpg",
  "path": "/path/to/uploaded/image.jpg"
}
```

**Error Response:**
```json
{
  "error": "File type not allowed"
}
```

---

### Upload Batch Images
**POST** `/upload/batch`

Upload multiple medical images at once.

**Parameters:**
- `files` (FormData array, required): Multiple image files

**Response:**
```json
{
  "success": true,
  "message": "5 files uploaded successfully",
  "files": [
    {
      "filename": "image1.jpg",
      "path": "/path/to/image1.jpg"
    },
    {
      "filename": "image2.jpg",
      "path": "/path/to/image2.jpg"
    }
  ]
}
```

---

## Prediction Endpoints

### Single Image Prediction
**POST** `/predict/image`

Get predictions for a single image.

**Request Body:**
```json
{
  "file": "FormData image file"
}
```

**Response:**
```json
{
  "success": true,
  "results": {
    "classification": {
      "prediction": 1,
      "confidence": 0.95,
      "class_names": ["Normal", "Cancer"],
      "predicted_class": "Cancer"
    },
    "segmentation": {
      "mask": "numpy array",
      "shape": [224, 224]
    }
  }
}
```

---

### Batch Image Prediction
**POST** `/predict/batch`

Get predictions for multiple images.

**Request Body:**
```json
{
  "files": ["FormData image files array"]
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "filename": "image1.jpg",
      "results": {
        "classification": {...},
        "segmentation": {...}
      }
    }
  ]
}
```

---

### Prediction Status
**GET** `/predict/status`

Check the status of the prediction service.

**Response:**
```json
{
  "status": "active",
  "message": "Prediction service is running"
}
```

---

## Training Endpoints

### Start Training
**POST** `/train/start`

Start model training in the background.

**Request Body:**
```json
{
  "epochs": 50,
  "batch_size": 32,
  "learning_rate": 0.001,
  "model_type": "vit"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Started vit training"
}
```

---

### Get Training Status
**GET** `/train/status`

Get the current status of training.

**Response:**
```json
{
  "is_training": true,
  "progress": 45,
  "epoch": 23,
  "total_epochs": 50,
  "loss": 0.234,
  "accuracy": 92.5
}
```

---

### Stop Training
**POST** `/train/stop`

Stop the current training process.

**Response:**
```json
{
  "success": true,
  "message": "Training stopped"
}
```

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid request parameters |
| 404 | Not Found | Endpoint not found |
| 500 | Internal Server Error | Server error |

---

## Example Usage

### Python
```python
import requests

# Upload and predict
files = {'file': open('image.jpg', 'rb')}
response = requests.post(
    'http://localhost:5000/api/predict/image',
    files=files
)
results = response.json()
print(results)
```

### JavaScript (Fetch)
```javascript
const formData = new FormData();
formData.append('file', imageFile);

const response = await fetch('http://localhost:5000/api/predict/image', {
  method: 'POST',
  body: formData
});

const results = await response.json();
console.log(results);
```

---

## Rate Limiting
Currently, no rate limiting is implemented. Future versions should include this for production.

## File Size Limits
- Maximum file size: 50MB
- Supported formats: jpg, jpeg, png, gif, dcm

## Timeout
- Default API timeout: 30 seconds
- Training operations may take longer
