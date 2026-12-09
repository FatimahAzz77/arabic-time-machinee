#!/usr/bin/env python3
"""Tahap 2: NPC 12-21 dari gambar PDF hlm 50 (hanya tersedia 800x450 -> diperbesar 6x; kualitas lebih lembut).
Sprite: rembg u2net + padding. Potret: dipakai berbingkai lengkung apa adanya."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cutlib import *
from rembg import new_session, remove
from PIL import ImageFilter
U2 = new_session('u2net')
im = Image.open(os.environ.get('PDF_IMG_DIR', '/home/claude/src_img/pdf') + '/pg-049.png').convert('RGB')
PX = [(22,100),(173,250),(322,400),(470,550),(618,700)]; SX = [(104,170),(254,315),(402,466),(552,620),(704,770)]
ids = sorted(i for i in MAN if i.startswith('npc_') and i.endswith('_sprite'))[11:]
def padcut(box, scale=6, pad=60):
    c = im.crop(box); c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS)
    bg = tuple(int(v) for v in np.median(np.array(c)[:6].reshape(-1, 3), axis=0))
    cv = Image.new('RGB', (c.width + 2 * pad, c.height + 2 * pad), bg); cv.paste(c, (pad, pad)); return remove(cv, session=U2)
t0 = time.time(); n = 0
for r, (y0, y1) in enumerate(((48, 184), (222, 358))):
    for c in range(5):
        sid = ids[n]; pid = sid.replace('_sprite', '_portrait'); n += 1
        f, _ = pair(padcut((SX[c][0] + 3, y0 + 22, SX[c][1], y1 - 9)), min_ratio=0.3)
        fa = np.array(f); fa[..., 3] = cv2.morphologyEx(fa[..., 3], cv2.MORPH_OPEN, np.ones((1, 25), np.uint8)); f = Image.fromarray(fa)  # buang serpihan bingkai tipis
        cs = components(f, min_ratio=0.5, dil=5); f = max(cs, key=lambda q: int((np.array(q)[..., 3] > 20).sum())) if cs else f
        save(trim(f, maxh=700).filter(ImageFilter.UnsharpMask(1.5, 60, 2)), sid)
        p = im.crop((PX[c][0], y0, PX[c][1], y1)); p = p.resize((p.width * 5, p.height * 5), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
        save(p.convert('RGBA'), pid); print(sid, round(time.time() - t0), 's', flush=True)
