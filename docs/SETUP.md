# Setup Guide

## Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn
- Git

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Set Environment Variables
Create a `.env` file in the backend directory:
```
FLASK_ENV=development
FLASK_APP=app.py
SECRET_KEY=your-secret-key-here
```

### 5. Run Flask Server
```bash
python app.py
```

The Flask server will run on `http://localhost:5000`

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Create Environment Configuration
Create a `.env` file:
```
REACT_APP_API_URL=http://localhost:5000
```

### 4. Run Development Server
```bash
npm run dev
```

The React app will run on `http://localhost:5173` (or another available port)

## Model Setup

### 1. Download Pretrained Models
Place your trained models in the `backend/trained_models/` directory:
- `best_vit_model.pth` - Vision Transformer model
- `best_unet_model.pth` - U-Net model

### 2. Prepare Training Data
Organize your data in `backend/data/raw/`:
```
backend/data/raw/
├── cancer/
│   ├── image1.jpg
│   └── image2.jpg
└── normal/
    ├── image3.jpg
    └── image4.jpg
```

## Troubleshooting

### CORS Issues
If you encounter CORS errors, ensure:
1. Backend CORS is properly configured
2. Frontend API URL matches backend address
3. Both servers are running on the correct ports

### Model Loading Issues
- Verify model files exist in the correct paths
- Check Python version compatibility
- Ensure PyTorch GPU support is installed if using CUDA

### Port Already in Use
- Change port in backend: `app.run(port=5001)`
- Change port in frontend: `npm run dev -- --port 3001`

## Performance Optimization

- Use CUDA GPU if available for faster inference
- Batch process images for better throughput
- Monitor system resources during training

## Security Considerations

- Keep SECRET_KEY secure in production
- Use environment variables for sensitive data
- Validate all user uploads
- Implement proper authentication
