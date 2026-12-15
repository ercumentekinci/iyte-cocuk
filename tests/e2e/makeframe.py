"""Şablon sayfasının ekran görüntüsünden sahte kamera çerçevesi üretir.

Kullanım: python3 tests/e2e/makeframe.py <sayfa.png> <cikti.png>
Çıktı: 1920x1080 fotoğraf benzeri çerçeve (eğik yerleştirilmiş sayfa, sıcak ışık, ahşap masa).
Gereksinimler: Pillow, numpy.
"""
import sys
import random

import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
a = np.asarray(im)
mask = (a[:, :, 0] > 250) & (a[:, :, 1] > 250) & (a[:, :, 2] > 250)
cols = np.where(mask.any(axis=0))[0]
rows = np.where(mask.any(axis=1))[0]
sheet = im.crop((cols.min(), rows.min(), cols.max() + 1, rows.max() + 1))

W, H = 1920, 1080
random.seed(7)
bg = np.zeros((H, W, 3), dtype=np.float32)
bg[:, :] = (96, 70, 48)
for y in range(H):
    bg[y, :, 0] += 18 * np.sin(y * 0.11) + 10 * np.sin(y * 0.013)
bg += np.random.default_rng(1).normal(0, 6, bg.shape)
frame = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))

sw, sh = sheet.size
scale = 0.52
w, h = int(sw * scale), int(sh * scale)
sheet = sheet.resize((w, h), Image.LANCZOS)
x0, y0 = (W - w) // 2 + 10, (H - h) // 2 - 10
quad = [(x0 - 18, y0 + 30), (x0 + w - 6, y0), (x0 + w + 14, y0 + h - 40), (x0 + 4, y0 + h)]
src_quad = [(0, 0), (w, 0), (w, h), (0, h)]


def coeffs(pa, pb):
    A = []
    for p1, p2 in zip(pa, pb):
        A.append([p1[0], p1[1], 1, 0, 0, 0, -p2[0] * p1[0], -p2[0] * p1[1]])
        A.append([0, 0, 0, p1[0], p1[1], 1, -p2[1] * p1[0], -p2[1] * p1[1]])
    return np.linalg.solve(np.array(A, dtype=np.float64), np.array(pb, dtype=np.float64).reshape(8))


c = coeffs(quad, src_quad)
xs, ys = np.meshgrid(np.arange(W), np.arange(H))
den = c[6] * xs + c[7] * ys + 1
sx = (c[0] * xs + c[1] * ys + c[2]) / den
sy = (c[3] * xs + c[4] * ys + c[5]) / den
valid = (sx >= 0) & (sx < w - 1) & (sy >= 0) & (sy < h - 1)
sxi = np.clip(sx.astype(int), 0, w - 1)
syi = np.clip(sy.astype(int), 0, h - 1)
fa = np.asarray(frame).astype(np.float32)
fa[valid] = np.asarray(sheet).astype(np.float32)[syi, sxi][valid]

yy, xx = np.mgrid[0:H, 0:W]
light = 1.0 - 1.4 * (((xx - W * 0.45) / W) ** 2 + ((yy - H * 0.3) / H) ** 2)
fa *= light[:, :, None]
fa[:, :, 0] *= 1.06
fa[:, :, 2] *= 0.86
fa += np.random.default_rng(2).normal(0, 4, fa.shape)
Image.fromarray(np.clip(fa, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)).save(out)
print("frame", out)
