#!/usr/bin/env python3
"""Ubah semua PNG di public/assets (kecuali ui/ dan placeholders/) menjadi WebP (alpha dipertahankan), hapus PNG."""
import os, glob
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = 0; before = after = 0
for f in glob.glob(os.path.join(ROOT, 'public/assets/**/*.png'), recursive=True):
    if '/ui/' in f or '/placeholders/' in f: continue
    im = Image.open(f); before += os.path.getsize(f); out = f[:-4] + '.webp'
    im.save(out, 'WEBP', quality=86, method=6, exact=False); after += os.path.getsize(out); os.remove(f); n += 1
print(n, 'file;', before // 1024, 'KB ->', after // 1024, 'KB')
