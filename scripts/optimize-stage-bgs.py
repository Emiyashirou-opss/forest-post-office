import os
from pathlib import Path
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent / "src" / "assets" / "pixel" / "stages"
SRC_DIR = str(ROOT_DIR)
OUT_DIR = str(ROOT_DIR.parent / "stages-optimized")
TARGET_SIZE = (1344, 756)

os.makedirs(OUT_DIR, exist_ok=True)

names = [
    "stage0-camp",
    "stage1-pine",
    "stage2-meadow",
    "stage3-bridge",
    "stage4-lighthouse",
    "stage5-market",
    "stage6-workshop",
]

total_src = 0
total_out = 0
for name in names:
    src = os.path.join(SRC_DIR, f"{name}.jpg")
    dst = os.path.join(OUT_DIR, f"{name}.webp")
    img = Image.open(src).convert("RGB")
    resized = img.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
    resized.save(dst, "WEBP", quality=84, method=6)
    ss = os.path.getsize(src)
    ds = os.path.getsize(dst)
    total_src += ss
    total_out += ds
    print(f"{name}.webp: {ss/1024/1024:.2f} MB -> {ds/1024:.0f} KB ({TARGET_SIZE[0]}x{TARGET_SIZE[1]})")

print(f"Total: {total_src/1024/1024:.2f} MB -> {total_out/1024/1024:.2f} MB")
