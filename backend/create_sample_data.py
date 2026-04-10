import cv2
import numpy as np
from pathlib import Path

data_dir = Path('data/raw')
normal_dir = data_dir / 'normal'
cancer_dir = data_dir / 'cancer'
normal_dir.mkdir(parents=True, exist_ok=True)
cancer_dir.mkdir(parents=True, exist_ok=True)

print("Creating synthetic CT-like images...")

for i in range(20):
    img = np.random.randint(80, 180, (256, 256), dtype=np.uint8)
    img = cv2.GaussianBlur(img, (7, 7), 0)
    cv2.ellipse(img, (128, 128), (100, 110), 0, 0, 360, 30, 3)
    cv2.imwrite(str(normal_dir / f'normal_{i:03d}.jpg'), img)

for i in range(20):
    img = np.random.randint(80, 180, (256, 256), dtype=np.uint8)
    img = cv2.GaussianBlur(img, (7, 7), 0)
    cv2.ellipse(img, (128, 128), (100, 110), 0, 0, 360, 30, 3)
    cx, cy = np.random.randint(80, 176, 2)
    r = np.random.randint(15, 35)
    cv2.circle(img, (int(cx), int(cy)), r, 30, -1)
    cv2.imwrite(str(cancer_dir / f'cancer_{i:03d}.jpg'), img)

print(f"✓ Normal: {len(list(normal_dir.glob('*.jpg')))}")
print(f"✓ Cancer: {len(list(cancer_dir.glob('*.jpg')))}")
print("Now run: python train.py")