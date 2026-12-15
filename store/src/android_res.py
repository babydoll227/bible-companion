"""Regenerate Android launcher icons and splash screens from assets/ (offline stand-in for @capacitor/assets).
Run after icon_art.py:  python3 store/src/android_res.py"""
import os, glob
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RES = f"{ROOT}/android/app/src/main/res"
A = lambda n: Image.open(f"{ROOT}/assets/{n}").convert("RGBA")
fg, bgi, full, sp, spd = A("icon-foreground.png"), A("icon-background.png"), A("icon-only.png"), A("splash.png"), A("splash-dark.png")
def corner_mask(s, r):
    m = Image.new("L", (s, s), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, s - 1, s - 1], r, fill=255); return m
for f in glob.glob(f"{RES}/mipmap-*/*.png"):
    w, h = Image.open(f).size; n = os.path.basename(f)
    if n == "ic_launcher_foreground.png": im = fg.resize((w, h), Image.LANCZOS)
    elif n == "ic_launcher_background.png": im = bgi.resize((w, h), Image.LANCZOS)
    elif n == "ic_launcher_round.png":
        im = full.resize((w, h), Image.LANCZOS); m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).ellipse([0, 0, w - 1, h - 1], fill=255); im.putalpha(m)
    else:
        im = full.resize((w, h), Image.LANCZOS); im.putalpha(corner_mask(w, int(w * 0.16)))
    im.save(f)
for f in glob.glob(f"{RES}/drawable*/splash.png"):
    w, h = Image.open(f).size; src = spd if "night" in f else sp
    S = src.size[0]; scale = max(w, h) / S
    im = src.resize((round(S * scale), round(S * scale)), Image.LANCZOS)
    L = (im.size[0] - w) // 2; T = (im.size[1] - h) // 2
    im.crop((L, T, L + w, T + h)).convert("RGB").save(f)
print("android res regenerated")
