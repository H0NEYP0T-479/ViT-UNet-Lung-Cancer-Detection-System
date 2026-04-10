import sys
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader, random_split
from torchvision import transforms
from pathlib import Path
from PIL import Image
from tqdm import tqdm

sys.path.insert(0, str(Path(__file__).parent))
from models.vit_classifier import ViTClassifier
from config import DATA_DIR, MODELS_DIR, TRAINING_CONFIG


class LungDataset(Dataset):
    def __init__(self, root_dir, transform=None):
        self.samples = []
        self.transform = transform
        for p in (Path(root_dir) / 'cancer').glob('*.*'):
            if p.suffix.lower() in ['.jpg', '.jpeg', '.png']:
                self.samples.append((str(p), 1))
        for p in (Path(root_dir) / 'normal').glob('*.*'):
            if p.suffix.lower() in ['.jpg', '.jpeg', '.png']:
                self.samples.append((str(p), 0))
        print(f"  Dataset: {len(self.samples)} images "
              f"({sum(1 for _,l in self.samples if l==1)} cancer, "
              f"{sum(1 for _,l in self.samples if l==0)} normal)")

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        path, label = self.samples[idx]
        img = Image.open(path).convert('RGB')
        if self.transform:
            img = self.transform(img)
        return img, label


train_transform = transforms.Compose([
    transforms.Resize((64, 64)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomVerticalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

val_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def train_one_epoch(model, loader, optimizer, criterion, device):
    model.train()
    total_loss, correct, total = 0.0, 0, 0
    for imgs, labels in tqdm(loader, desc="  Training", leave=False):
        imgs, labels = imgs.to(device), labels.to(device)
        optimizer.zero_grad()
        outputs = model(imgs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        total_loss += loss.item()
        correct += (outputs.argmax(1) == labels).sum().item()
        total += labels.size(0)
    return total_loss / len(loader), correct / total


@torch.no_grad()
def evaluate(model, loader, criterion, device):
    model.eval()
    total_loss, correct, total = 0.0, 0, 0
    for imgs, labels in loader:
        imgs, labels = imgs.to(device), labels.to(device)
        outputs = model(imgs)
        loss = criterion(outputs, labels)
        total_loss += loss.item()
        correct += (outputs.argmax(1) == labels).sum().item()
        total += labels.size(0)
    return total_loss / len(loader), correct / total


def train_vit():
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"\n{'='*50}\nTraining ViT  |  device: {device}\n{'='*50}")

    full_dataset = LungDataset(DATA_DIR / 'raw', transform=train_transform)
    if len(full_dataset) == 0:
        print("No images found! Run create_sample_data.py first.")
        return

    n = len(full_dataset)
    n_val = max(1, int(n * 0.15))
    train_ds, val_ds = random_split(full_dataset, [n - n_val, n_val])
    val_ds.dataset.transform = val_transform

    train_loader = DataLoader(train_ds, batch_size=TRAINING_CONFIG['batch_size'], shuffle=True, num_workers=0)
    val_loader   = DataLoader(val_ds,   batch_size=TRAINING_CONFIG['batch_size'], shuffle=False, num_workers=0)

    model     = ViTClassifier(pretrained=True).to(device)
    optimizer = optim.AdamW(model.parameters(), lr=TRAINING_CONFIG['learning_rate'])
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=TRAINING_CONFIG['num_epochs'])
    criterion = nn.CrossEntropyLoss()

    best_val_acc = 0.0
    MODELS_DIR.mkdir(exist_ok=True)

    for epoch in range(1, TRAINING_CONFIG['num_epochs'] + 1):
        train_loss, train_acc = train_one_epoch(model, train_loader, optimizer, criterion, device)
        val_loss,   val_acc   = evaluate(model, val_loader, criterion, device)
        scheduler.step()
        print(f"Epoch {epoch:03d}/{TRAINING_CONFIG['num_epochs']}  "
              f"Loss: {train_loss:.4f}  TrainAcc: {train_acc:.4f}  ValAcc: {val_acc:.4f}")
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            torch.save({'epoch': epoch, 'model_state_dict': model.state_dict(), 'val_acc': val_acc},
                       MODELS_DIR / 'best_vit_model.pth')
            print(f"  ✓ Saved best model (val_acc={val_acc:.4f})")

    print(f"\n✓ Done! Best val acc: {best_val_acc:.4f}")


if __name__ == '__main__':
    train_vit()