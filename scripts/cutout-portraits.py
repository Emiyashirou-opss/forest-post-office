import collections
import os
import sys
from pathlib import Path
from PIL import Image

OUT_DIR = str(Path(__file__).resolve().parent.parent / "src" / "assets" / "pixel" / "portraits")
SIZE = 320


def is_bg_magenta(r, g, b, tol=88):
    # Pure magenta is (255, 0, 255). Allow JPEG compression spread.
    if r > 150 and b > 140 and g < 125 and (r - g) > 65 and (b - g) > 55:
        return True
    # Also check distance to corner reference color if close
    return False


def cutout_one(src_path, out_name):
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    px = img.load()

    # Sample border corners for fallback chroma tolerance
    corners = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    avg_r = sum(c[0] for c in corners) / 4
    avg_g = sum(c[1] for c in corners) / 4
    avg_b = sum(c[2] for c in corners) / 4

    def is_bg(r, g, b):
        if is_bg_magenta(r, g, b):
            return True
        dist = abs(r - avg_r) + abs(g - avg_g) + abs(b - avg_b)
        return dist < 72 and (r - g) > 50 and (b - g) > 45

    visited = [[False] * w for _ in range(h)]
    q = collections.deque()

    # Seed flood fill from all border edges
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Light fringe despill on pixels touching transparency
    fringe_updates = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            touches_alpha = (
                px[x + 1, y][3] == 0
                or px[x - 1, y][3] == 0
                or px[x, y + 1][3] == 0
                or px[x, y - 1][3] == 0
            )
            if touches_alpha and r > 120 and b > 105 and g < 110 and (r + b) > g * 3:
                fringe_updates.append((x, y, (0, 0, 0, 0)))
    for x, y, val in fringe_updates:
        px[x, y] = val

    # Crop to non-transparent bbox with slight margin, anchor bottom-center on SIZE x SIZE
    bbox = img.getbbox()
    if bbox:
        cropped = img.crop(bbox)
    else:
        cropped = img

    cw, ch = cropped.size
    scale = min((SIZE - 16) / max(1, cw), (SIZE - 12) / max(1, ch))
    nw, nh = max(1, int(round(cw * scale))), max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.NEAREST)

    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    paste_x = (SIZE - nw) // 2
    paste_y = SIZE - nh  # bottom-anchored cleanly above dialogue box!
    canvas.paste(resized, (paste_x, paste_y), resized)

    os.makedirs(OUT_DIR, exist_ok=True)
    out_path = os.path.join(OUT_DIR, out_name)
    canvas.save(out_path, "PNG", optimize=True)
    print(f"Cutout saved: {out_path} ({os.path.getsize(out_path)} bytes, bbox={bbox})")


if __name__ == "__main__":
    # Usage: python cutout-portraits.py name1=path1 name2=path2 ...
    for arg in sys.argv[1:]:
        name, path = arg.split("=", 1)
        cutout_one(path, f"{name}.png")
