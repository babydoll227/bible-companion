"""Windows tiles/logos and extra manifest icon sizes, all from the sage web app icon (www/icons/store-icon-1024.png).
Run: python3 store/src/windows_icons.py"""
import os
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = Image.open(f"{ROOT}/www/icons/store-icon-1024.png").convert("RGBA")
TOP, BOT = (230, 239, 231), (244, 242, 234)   # #e6efe7 -> #f4f2ea (the app's light sage background)
def grad(w, h):
    im = Image.new("RGBA", (w, h)); d = ImageDraw.Draw(im)
    for y in range(h): t = y / max(1, h - 1); d.line([(0, y), (w, y)], fill=tuple(int(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3)) + (255,))
    return im
def rounded(size, r=0.22):
    ic = SRC.resize((size, size), Image.LANCZOS); m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], int(size * r), fill=255); ic.putalpha(m); return ic
out = f"{ROOT}/store/windows-icons"; os.makedirs(out, exist_ok=True)
for s in (44, 50, 71, 150, 256, 310):
    SRC.resize((s, s), Image.LANCZOS).save(f"{out}/icon-{s}.png")
SRC.resize((300, 300), Image.LANCZOS).save(f"{out}/StoreLogo-300.png")
for (w, h, name) in ((310, 150, "Wide310x150.png"), (620, 300, "SplashScreen-620x300.png"), (1240, 600, "SplashScreen-1240x600.png")):
    bg = grad(w, h); s = int(h * 0.62); ic = rounded(s)
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0)); bg.alpha_composite(ic, ((w - s) // 2, (h - s) // 2)); bg.convert("RGB").save(f"{out}/{name}")
add = f"{ROOT}/windows/www-additions/icons"; os.makedirs(add, exist_ok=True)
for s in (48, 72, 96, 128, 144, 256, 384):
    SRC.resize((s, s), Image.LANCZOS).save(f"{add}/icon-{s}.png")
SRC.save(f"{add}/icon-1024.png")
print("windows icons regenerated from the sage app icon")
