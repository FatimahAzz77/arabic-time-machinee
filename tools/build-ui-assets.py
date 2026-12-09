#!/usr/bin/env python3
"""Tahap 4: logo, stempel, badge, latar halaman, peta master. Memakai hasil tools/extract-*.py dan file unggahan."""
import os, shutil, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, 'public', 'assets', *a)
SRC = '/home/claude/src_img'; PDFD = SRC + '/pdf'; UP = '/mnt/user-data/uploads/'
for d in ('branding', 'backgrounds', 'maps', 'achievements'): os.makedirs(P(d), exist_ok=True)
# logo
shutil.copy(SRC + '/logo.png', P('branding', 'logo.png'))
# stempel dunia: 6 dari desain, World 7 dibuat sendiri (belum ada di desain)
m = {1: 'tent', 2: 'castle', 3: 'mountain', 4: 'book', 5: 'boat', 6: 'palm'}
for w, n in m.items(): shutil.copy(f'{SRC}/stamp_{n}.png', P('achievements', f'stamp-world-{w:02d}.png'))
S = 4; W, H = 300 * S, 330 * S; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rectangle((14 * S, 14 * S, W - 14 * S, H - 14 * S), fill=(243, 228, 196, 255))
for i in range(0, W, 22 * S):  # tepi bergerigi ala perangko
    for y in (14 * S, H - 14 * S): d.ellipse((i + 4 * S - 7 * S, y - 7 * S, i + 4 * S + 7 * S, y + 7 * S), fill=(0, 0, 0, 0))
for j in range(0, H, 22 * S):
    for x in (14 * S, W - 14 * S): d.ellipse((x - 7 * S, j - 7 * S, x + 7 * S, j + 7 * S), fill=(0, 0, 0, 0))
col = (121, 84, 58, 255); cx, cy, r = W // 2, H // 2, 105 * S
d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=6 * S); d.ellipse((cx - r + 12 * S, cy - r + 12 * S, cx + r - 12 * S, cy + r - 12 * S), outline=col, width=2 * S)
d.rectangle((cx - 62 * S, cy + 10 * S, cx + 62 * S, cy + 62 * S), fill=col)                       # bangunan masjid sederhana
d.pieslice((cx - 36 * S, cy - 40 * S, cx + 36 * S, cy + 32 * S), 180, 360, fill=col)                # kubah kecil
d.rectangle((cx + 66 * S, cy - 46 * S, cx + 80 * S, cy + 62 * S), fill=col); d.polygon([(cx + 64 * S, cy - 46 * S), (cx + 82 * S, cy - 46 * S), (cx + 73 * S, cy - 66 * S)], fill=col)
for k in (-40, -10, 20, 50): d.rounded_rectangle((cx + k * S - 8 * S, cy + 28 * S, cx + k * S + 8 * S, cy + 62 * S), radius=8 * S, fill=(243, 228, 196, 255))
im = im.resize((W // 2, H // 2), Image.LANCZOS); im.save(P('achievements', 'stamp-world-07.png'), optimize=True)
# badge achievement: memakai objek dari asset sheet "Rewards & Collectibles"
bm = {'first_discovery': 'star', 'young_explorer': 'achievement-badge', 'knowledge_seeker': 'knowledge-badge', 'arabic_learner': 'vocab-card', 'artifact_collector': 'treasure-chest', 'desert_explorer': 'reward-coin', 'historical_explorer': 'travel-stamp', 'time_master': 'time-key'}
import json
for k, o in bm.items():
    fol = next(a['filePath'] for a in json.load(open(os.path.join(ROOT, 'src/data/asset-manifest.json')))['assets'] if a['id'] == 'obj_' + o.replace('-', '_'))
    shutil.copy(os.path.join(ROOT, 'public' + fol), P('achievements', f'badge-{k.replace("_", "-")}.png'))
# latar halaman
def webp(img, *p, q=85): img.convert('RGB').save(P(*p), 'WEBP', quality=q, method=6)
env = lambda w, k: Image.open(P('environments', f'world-{w:02d}', f'{k}.webp')).convert('RGB')
webp(env(1, 'settlement'), 'backgrounds', 'home.webp')
hub = Image.open(PDFD + '/pg-054.png').convert('RGB'); w, h = hub.size; hub = hub.crop((int(w * .17), 0, w, h)); hub = hub.resize((hub.width * 2, hub.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 60, 2)); webp(hub, 'backgrounds', 'hub.webp')
bl = lambda i: i.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * .82))
webp(bl(env(1, 'market')), 'backgrounds', 'setup.webp', q=80); webp(bl(env(7, 'archive')), 'backgrounds', 'journal.webp', q=80); webp(bl(env(3, 'archive')), 'backgrounds', 'passport.webp', q=80)
# peta master: potong menu kiri, hapus logo yang menyatu (logo asli dipasang sebagai komponen di halaman peta)
mp = Image.open(UP + 'Peta_Mesin_Waktu_Arab_yang_Hangat.png').convert('RGB').crop((262, 78, 1652, 930)); c = np.array(mp)[..., ::-1].copy()
mask = np.zeros(c.shape[:2], np.uint8); cv2.fillPoly(mask, [np.array([[0, 0], [470, 0], [470, 60], [455, 200], [430, 240], [300, 250], [120, 255], [0, 255]], np.int32)], 255)
res = cv2.inpaint(c, cv2.dilate(mask, np.ones((15, 15), np.uint8)), 9, cv2.INPAINT_TELEA); webp(Image.fromarray(res[..., ::-1]).crop((0, 34, 1390, 852)), 'maps', 'master-map.webp', q=88)  # 1390x818: ikon pojok kanan-atas ikut terpotong
print('ui assets selesai')
