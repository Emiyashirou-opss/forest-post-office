import os
from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = str(Path(__file__).resolve().parent.parent / "src" / "assets" / "pixel" / "portraits")
GRID = 32
OUT = 320


def render_grid(rows, palette, out_name):
    img = Image.new("RGBA", (GRID, GRID), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in palette:
                px[x, y] = palette[ch]
    big = img.resize((OUT, OUT), Image.Resampling.NEAREST)
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, out_name)
    big.save(path, "PNG", optimize=True)
    print(f"Saved fallback portrait: {path} ({os.path.getsize(path)} bytes)")


# 32x32 hand-crafted pixel portrait: Orange the Fox shopkeeper (facing slightly left)
FOX_ROWS = [
    "................................",
    "......OO............OO..........",
    ".....OBBO..........OBBO.........",
    "....OBBWO.........OBBWO.........",
    "....OBCWWO.......OBCWWO.........",
    "...OBCCWWOO.....OOCFWWBO........",
    "...OFFFFFCOOOOOOCFFFFFBO........",
    "...OFFFFFFFFFFFFFFFFFFBO........",
    "...OFFFFFFFFFFFFFFFFFFO.........",
    "....OFFFFFFFFFFFDFFFFFO.........",
    "....OFFFFFFFFFFFFDFFFFO.........",
    "...OFFFFOOKFFFFOOKFFFFO.........",
    "...OFFFFOEKFFFFOEKFFFFO.........",
    "...OFFCCFFFFFFFFFFFFCCFO........",
    "..OOFFCFCCFFKKFFFFCCFFFOO.......",
    "..OFFCCFFCCFFFFCCFFCCCFFO.......",
    "...OOCCCFFFCCCCCCFFFCCOO........",
    "....OOCCCCFCRRRRFCCCCOO.........",
    ".....OOCCCCCCCCCCCCCCOO.........",
    "......OOCCCCCCCCCCCCOO..........",
    ".......OOCCCCCCCCCCOO...........",
    "......OGGGCCCCCCCCGGGO...WW.....",
    ".....OGGGGGGGCCGGGGGGGO.WWI.....",
    "....OGGGYGGGGCCGGGGYGGGO.WI.....",
    "...OGGGGGGGGGGGGGGGGGGGOWO......",
    "...OGGGGGGGOYGGYOGGGGGGGOO......",
    "..OOGGGGGGGOYGGYOGGGGGGGGOO.....",
    "..OOGGGGGGGOGGGGOGGGGGGGGGO.....",
    "..OOGGGGGGGOGGGGOGGGGGGGGGO.....",
    "..OOGGGGGGGOGGGGOGGGGGGGGGO.....",
    "..OOGGGGGGGOGGGGOGGGGGGGGGO.....",
    "..OOOOOOOOOOOOOOOOOOOOOOOOO.....",
]

# Pad/trim safely to exact 32x32
FOX_ROWS = [r.ljust(32, ".")[:32] for r in FOX_ROWS]

FOX_PALETTE = {
    "O": (43, 26, 16, 255),     # espresso outline
    "B": (88, 42, 24, 255),     # dark brown ear tips
    "F": (224, 114, 48, 255),   # warm tangerine fur
    "D": (184, 80, 30, 255),    # fur shade
    "C": (247, 232, 200, 255),  # cream cheek/chest fur
    "W": (255, 246, 224, 255),  # highlight / feather
    "E": (255, 250, 236, 255),  # eye glint
    "K": (36, 20, 12, 255),     # pupil / nose
    "R": (196, 78, 56, 255),    # playful mouth smile
    "G": (63, 125, 71, 255),    # forest-green apron
    "Y": (228, 178, 68, 255),   # wooden abacus brass beads
    "I": (200, 180, 150, 255),  # quill shaft
}

# 32x32 hand-crafted pixel portrait: Motie the Badger clockwork smith (facing slightly left)
BADGER_ROWS = [
    "................................",
    "......OOO..........OOO..........",
    ".....OCCCO........OCCCO.........",
    "....OCDDDCOOOOOOOOCDDDCO........",
    "....OCDDDDWWWWWDDDDDDDC0........",
    "...OCDDDDWWWWWWDDDDDDDDCO.......",
    "..OOYYYOODWWWWDOOYYYOOODCO......",
    ".OYGGGGGOOOWWOOOGGGGGOOOCO......",
    ".OYGAAAGOYWWWWYOGAAAGOYDCO......",
    ".OYGAAAGOYWWWWYOGAAAGOYDCO......",
    "..OYYYYOOOWWWWOOOYYYYOODCO......",
    "...ODDDWWWWWWWWWWWWWDDDCO.......",
    "...ODDDWWDDDDDDWWWWWDDDCO.......",
    "...ODDWWOOKDDWWDOOKDWDDCO.......",
    "...ODDWWOOEDDWWDDOEDWDDCO.......",
    "...OWWWWDDDDKKDDDDWWWWWWCO......",
    "...OWWWWDDDDKKDDDDWWWWWWCO......",
    "...OOWWWDDCCDDCCDDWWWWOO........",
    "....OOWWCCCCCCCCCCCCWOO.........",
    ".....OOSSSCCRRCCCSSSOO..........",
    "......OSSSSSSSSSSSSOO...........",
    ".....OTTTTTSSSSSTTTTTO..........",
    "....OTTTLLTTTTTTTLLTTTO.........",
    "...OTTTTLLTTTTTTTLLTTTTO........",
    "...OTTTTLLYYTTTTTLLTTTTO........",
    "..OOTTTTLLLLLLLLLLLTTTTOO.......",
    "..OOTTTTLLLLLLLLLLLTTTTOO.......",
    "..OOTTTTLLLLLYYLLLLTTTTOO.......",
    "..OOTTTTLLLLLLLLLLLTTTTOO.......",
    "..OOTTTTLLLLLLLLLLLTTTTOO.......",
    "..OOTTTTLLLLLLLLLLLTTTTOO.......",
    "..OOOOOOOOOOOOOOOOOOOOOOO.......",
]

BADGER_ROWS = [r.replace("0", "O").ljust(32, ".")[:32] for r in BADGER_ROWS]

BADGER_PALETTE = {
    "O": (43, 26, 16, 255),     # espresso outline
    "D": (58, 52, 48, 255),     # dark charcoal badger fur
    "C": (222, 210, 190, 255),  # silver-cream fur
    "W": (246, 236, 216, 255),  # bright cream stripe
    "S": (198, 186, 168, 255),  # silver whiskers/chin
    "Y": (217, 164, 65, 255),   # brass goggles rim / gear brooch
    "G": (140, 190, 210, 255),  # goggle glass shade
    "A": (205, 232, 240, 255),  # goggle glass highlight
    "K": (28, 18, 14, 255),     # pupil / nose
    "E": (255, 250, 236, 255),  # eye glint
    "R": (160, 88, 72, 255),    # subtle warm smile
    "T": (136, 78, 46, 255),    # terracotta flannel shirt
    "L": (68, 62, 58, 255),     # dark leather work apron
}

if __name__ == "__main__":
    render_grid(FOX_ROWS, FOX_PALETTE, "fox.png")
    render_grid(BADGER_ROWS, BADGER_PALETTE, "badger.png")
