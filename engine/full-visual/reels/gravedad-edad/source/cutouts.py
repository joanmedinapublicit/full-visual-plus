# NASA photos -> the layers this reel draws with. Run from engine/full-visual. Sources in assets/nasa (public domain, NASA).
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC = "reels/gravedad-edad/source/nasa/"
OUT = "reels/gravedad-edad/assets/"

def sky_mask(rgb, horizon, seed_pts, thr=34, bluish=False):
    """True where the pixel is the black sky connected to the seeds (flood fill on a small copy)."""
    h, w = rgb.shape[:2]
    k = 4
    small = Image.fromarray(rgb).resize((w // k, h // k), Image.BILINEAR)
    lum = np.asarray(small.convert("L")).copy()
    small = small
    dark = lum < thr
    if bluish:   # the sky over a limb is a smooth gradient: smooth and not bright is sky, the station is all texture
        L = lum.astype(np.float32)
        def box(x, r=3):
            c = np.cumsum(np.cumsum(np.pad(x, r + 1, mode="edge"), 0), 1)
            n = 2 * r + 1
            return (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n])[:x.shape[0], :x.shape[1]] / (n * n)
        sd = np.sqrt(np.maximum(box(L * L) - box(L) ** 2, 0))
        dark = dark | ((sd < 3.2) & (L < 110))
    sky = np.zeros_like(dark)
    for (x, y) in seed_pts:
        sky[y // k, x // k] = dark[y // k, x // k]
    while True:   # grow the seeds through the dark pixels until nothing changes
        g = sky.copy()
        g[1:] |= sky[:-1]; g[:-1] |= sky[1:]; g[:, 1:] |= sky[:, :-1]; g[:, :-1] |= sky[:, 1:]
        g &= dark
        if (g == sky).all():
            break
        sky = g
    big = Image.fromarray((sky * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    return np.asarray(big) > 127

def cutout(name, horizon, box, out, maxh, seeds, thr=34, bluish=False, feet=None):
    im = Image.open(SRC + name).convert("RGB")
    rgb = np.asarray(im)
    h, w = rgb.shape[:2]
    sky = sky_mask(rgb, horizon, seeds, thr, bluish)
    alpha = (~sky).astype(np.float32)
    # below the horizon: keep only what is white or grey (the suit, the boots, the station), never the blue Earth
    r, g, b = [rgb[..., i].astype(np.float32) for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / (mx + 1)
    whitish = (sat < 0.22) & (mx > 120)
    below = np.zeros((h, w), bool); below[horizon:, :] = True
    alpha[below & ~whitish] = 0
    keep = below & whitish
    if feet:   # only the boots may cross the horizon
        fx = np.zeros((h, w), bool); fx[:, feet[0]:feet[1]] = True; keep &= fx
    alpha[keep] = 1
    x0, y0, x1, y1 = box
    a = np.zeros((h, w), np.float32); a[y0:y1, x0:x1] = alpha[y0:y1, x0:x1]
    a_img = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2.2))
    rgba = im.copy(); rgba.putalpha(a_img)
    rgba = rgba.crop(box)
    s = maxh / rgba.height
    rgba = rgba.resize((round(rgba.width * s), round(rgba.height * s)), Image.LANCZOS)
    rgba.save(OUT + out)
    print(out, rgba.size)

def earth(name, top, out, width=1400, fade=120, boot=None):
    im = Image.open(SRC + name).convert("RGB")
    w, h = im.size
    if boot:
        a = np.asarray(im).copy(); x0, y0, x1, y1 = boot
        a[y0:y1, x0:x1] = a[y0:y1, x0 + (x1 - x0) + 40:x1 + (x1 - x0) + 40]
        im = Image.fromarray(a)
    crop = im.crop((0, top, w, h))
    s = width / w
    crop = crop.resize((width, round(crop.height * s)), Image.LANCZOS)
    a = np.ones((crop.height, crop.width), np.float32)
    ramp = np.clip(np.arange(crop.height) / fade, 0, 1)[:, None]
    lum = np.asarray(crop.convert("L")).astype(np.float32) / 255
    # the black sky above the limb goes transparent, the lit atmosphere and the ground stay
    a = np.clip(lum * 6, 0, 1) * 0.0 + 1
    a = np.minimum(a, np.clip((lum - 0.03) * 12, 0, 1) + (np.arange(crop.height)[:, None] > fade * 2))
    rgba = crop.copy(); rgba.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
    rgba.save(OUT + out)
    print(out, rgba.size)

if __name__ == "__main__":
    import os; os.makedirs(OUT, exist_ok=True)
    # McCandless, STS-41B, 1984 (s84-27017): the astronaut, and the Earth under him
    W, H = 6852, 6904
    cutout("s84-27017.jpg", horizon=int(H * 0.545), box=(int(W*0.28), int(H*0.04), int(W*0.78), int(H*0.58)), out="astronaut.png", maxh=1500, thr=16, feet=(int(W*0.29), int(W*0.42)),
           seeds=[(50, 50), (W - 50, 50), (50, int(H*0.5)), (W - 50, int(H*0.5)), (int(W*0.5), int(H*0.53)), (int(W*0.505), int(H*0.16)), (int(W*0.475), int(H*0.24))])
    earth("s84-27017.jpg", top=int(H * 0.52), out="earth-mcc.png", boot=(int(W*0.30), int(H*0.50), int(W*0.46), int(H*0.585)))
    # The station from Soyuz MS-08, 2018 (iss056e201248)
    W, H = 6048, 4032
    cutout("iss056e201248.jpg", horizon=int(H * 0.865), box=(int(W*0.08), int(H*0.12), int(W*0.86), int(H*0.762)), out="iss.png", maxh=900, bluish=True,
           seeds=[(30, 30), (W - 30, 30), (int(W*0.5), 30), (30, int(H*0.7)), (W - 30, int(H*0.6)), (int(W*0.5), int(H*0.80)), (int(W*0.36), int(H*0.70)), (int(W*0.66), int(H*0.72)), (int(W*0.12), int(H*0.82)), (int(W*0.82), int(H*0.82))])
    # backdrops, kept whole
    for n, o in [("as17-148-22727.jpg", "blue-marble.jpg"), ("iss047e001114.jpg", "stars-limb.jpg"), ("iss030e055569.jpg", "night-lights.jpg")]:
        Image.open(SRC + n).convert("RGB").save(OUT + o, quality=90)
