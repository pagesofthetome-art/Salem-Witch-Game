# Convert ambientCG 1K-JPG sets into compact WebP maps + manifest for dist/3d/assets/tex/pbr/.
import sys, os, json
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
# name -> (ambientCG id, keep hue?, max size, real tile size in metres (w, h), role)
SETS = {
  "asphalt":  ("Road012A",        False, 1024, (4.0, 4.0)),
  "concrete": ("Concrete010",     False, 1024, (12.0, 12.0)),
  "granite":  ("Granite002A",     False, 512,  (1.0, 1.0)),
  "grass":    ("Grass004",        False, 512, (1.4, 1.4)),
  "pavers":   ("PavingStones152", True,  1024, (1.3, 1.3)),
  "slate":    ("RoofingTiles003", False, 1024, (2.0, 2.0)),
  "brick":    ("Bricks097",       True,  1024, (2.28, 1.14)),
  "siding":   ("WoodSiding009",   False, 1024, (1.84, 0.92)),
}
ROUGH = {"asphalt": 0.88, "concrete": 0.86, "granite": 0.74, "grass": 0.96, "pavers": 0.82, "slate": 0.7, "brick": 0.86, "siding": 0.72}
def lin(a): return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def srgb(l): return np.where(l <= 0.0031308, l * 12.92, 1.055 * np.power(np.clip(l, 0, None), 1 / 2.4) - 0.055)
def fit(im, m):
    if max(im.size) > m: im = im.resize((m, m * im.height // im.width) if im.width >= im.height else (m * im.width // im.height, m), Image.LANCZOS)
    return im
man = {"source": "ambientCG (https://ambientcg.com), CC0 1.0", "maps": {}}
for name, (aid, hue, size, tile) in SETS.items():
    d = os.path.join(src, aid); p = lambda k: os.path.join(d, f"{aid}_1K-JPG_{k}.jpg")
    c = fit(Image.open(p("Color")).convert("RGB"), size)
    a = lin(np.asarray(c).astype(np.float32) / 255)
    mean = a.reshape(-1, 3).mean(0)
    if not hue:
        a = a / mean                                   # neutral, mean 1 per channel
        p99 = np.percentile(a.max(axis=2), 99.5)
        target = float(min(0.5, 0.97 / p99))
        a = np.clip(a * target, 0, 1); stored = [target] * 3
    else:
        stored = [float(v) for v in mean]
    Image.fromarray((srgb(a) * 255 + 0.5).astype(np.uint8)).save(os.path.join(out, f"{name}_c.webp"), quality=84, method=6)
    n = fit(Image.open(p("NormalGL")).convert("RGB"), size)
    n.save(os.path.join(out, f"{name}_n.webp"), quality=90, method=6)
    r = np.asarray(fit(Image.open(p("Roughness")).convert("L"), size)).astype(np.float32) / 255
    # Street-weathered targets: ambientCG roughness is studio-fresh (polished granite reads 0.02,
    # grass 0.26), which turns curbs and lawns into mirrors under the sky light. Keep the pattern.
    r = np.clip(ROUGH[name] + (r - r.mean()) * 0.6, 0.3, 1.0)
    r = (r * 255 + 0.5).astype(np.uint8)
    ao = np.asarray(fit(Image.open(p("AmbientOcclusion")).convert("L"), size)) if os.path.exists(p("AmbientOcclusion")) else np.full_like(r, 255)
    Image.fromarray(np.dstack([ao, r, np.zeros_like(r)])).save(os.path.join(out, f"{name}_r.webp"), quality=82, method=6)
    man["maps"][name] = {"id": aid, "mean": [round(v, 4) for v in stored], "tile": tile, "size": list(c.size), "ao": os.path.exists(p("AmbientOcclusion"))}
    print(name, aid, c.size, "stored mean", [round(v, 3) for v in stored])
json.dump(man, open(os.path.join(out, "pbr.json"), "w"), indent=1)
