import os
from pathlib import Path
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent / "src" / "assets" / "pixel"
SRC_DIR = str(ROOT_DIR)
OUT_DIR = str(ROOT_DIR / "scenes-optimized")

os.makedirs(OUT_DIR, exist_ok=True)

names = [
    "desk-interior",
    "map-overworld",
]

total_src = 0
total_out = 0
for name in names:
    src = os.path.join(SRC_DIR, f"{name}.jpg")
    dst = os.path.join(OUT_DIR, f"{name}.webp")
    img = Image.open(src).convert("RGB")
    img.save(dst, "WEBP", quality=84, method=6)
    ss = os.path.getsize(src)
    ds = os.path.getsize(dst)
    total_src += ss
    total_out += ds
    print(f"{name}.webp: {ss/1024:.1f} KB -> {ds/1024:.1f} KB ({img.size[0]}x{img.size[1]})")

print(f"Total: {total_src/1024:.1f} KB -> {total_out/1024:.1f} KB (saved {(total_src-total_out)/1024:.1f} KB)")
