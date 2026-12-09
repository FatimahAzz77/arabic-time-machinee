"""Pustaka potong aset dari sheet: potong -> perbesar -> hapus latar (rembg isnet-anime) -> ambil komponen utama -> trim."""
import os, json, numpy as np, cv2
from PIL import Image
from rembg import new_session, remove
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_S = None
def session():
    global _S
    if _S is None: _S = new_session('isnet-anime')
    return _S
MAN = {a['id']: a for a in json.load(open(os.path.join(ROOT, 'src/data/asset-manifest.json')))['assets']}
def dest(asset_id):
    p = os.path.join(ROOT, 'public' + MAN[asset_id]['filePath']); os.makedirs(os.path.dirname(p), exist_ok=True); return p
def cutout(im, box, scale=3):
    c = im.crop(box).convert('RGB'); c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS)
    return remove(c, session=session())
def components(rgba, min_ratio=0.2, dil=9):
    a = np.array(rgba)[..., 3]; m = (a > 90).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((dil, dil), np.uint8)))
    comps = [(i, st[i]) for i in range(1, n) if st[i][4] > 400]
    if not comps: return []
    big = max(c[1][4] for c in comps); comps = [c for c in comps if c[1][4] >= big * min_ratio]
    comps.sort(key=lambda c: c[1][0]); out = []
    arr = np.array(rgba)
    for i, s in comps:
        o = arr.copy(); o[..., 3] = np.where(lab == i, o[..., 3], 0); out.append(Image.fromarray(o))
    return out
def trim(img, pad=8, maxh=None):
    a = np.array(img)[..., 3]; ys, xs = np.where(a > 20)
    if len(xs) == 0: return img
    c = img.crop((max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, img.width), min(ys.max() + pad, img.height)))
    if maxh and c.height > maxh: c = c.resize((int(c.width * maxh / c.height), maxh), Image.LANCZOS)
    return c
def save(img, asset_id):
    p = dest(asset_id)
    if p.endswith('.webp'): img.save(p, 'WEBP', quality=88, method=6)
    else: img.save(p, 'PNG', optimize=True)
    return os.path.getsize(p) // 1024
def bust(sprite, ratio=0.75):
    """Potret dada dari sprite penuh: ~52% bagian atas, kanvas 3:4 transparan."""
    h = int(sprite.height * 0.52); b = sprite.crop((0, 0, sprite.width, h))
    W = max(b.width, int(b.height * ratio)); H = int(W / ratio); H = max(H, b.height)
    W = int(H * ratio); W = max(W, b.width); canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0)); canvas.paste(b, ((W - b.width) // 2, H - b.height), b)  # rata bawah
    return canvas

def pair(rgba, min_ratio=0.2):
    """Pisahkan sprite depan (kiri) dan samping (kanan) dari satu sel. Jika menyatu, pecah pada celah kolom terkosong."""
    comps = [c for c in components(rgba, min_ratio) if np.array(c)[..., 3].sum() > 0]
    if len(comps) >= 2:
        area = lambda c: int((np.array(c)[..., 3] > 20).sum()); left = lambda c: int(np.where((np.array(c)[..., 3] > 20).any(axis=0))[0].min())
        comps = sorted(comps, key=area, reverse=True)[:2]; comps.sort(key=left)
        return comps[0], comps[1]
    whole = comps[0] if comps else rgba; a = np.array(whole)[..., 3]; cols = (a > 40).sum(axis=0)
    xs = np.where(cols > 0)[0]; x0, x1 = xs.min(), xs.max(); lo, hi = int(x0 + (x1 - x0) * 0.3), int(x0 + (x1 - x0) * 0.7)
    cut = lo + int(np.argmin(cols[lo:hi])); arr = np.array(whole); l = arr.copy(); r = arr.copy(); l[:, cut:, 3] = 0; r[:, :cut, 3] = 0
    return Image.fromarray(l), Image.fromarray(r)

def grabcut_cut(im, box, scale=5, iters=6):
    """Alternatif rembg untuk gambar resolusi rendah: GrabCut dengan tepi sebagai latar pasti."""
    c = im.crop(box).convert('RGB'); c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS)
    arr = np.array(c)[..., ::-1].copy(); h, w = arr.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    mask[int(h * .06):int(h * .94), int(w * .04):int(w * .96)] = cv2.GC_PR_FGD
    mask[:int(h * .02), :] = cv2.GC_BGD; mask[:, :int(w * .02)] = cv2.GC_BGD; mask[:, int(w * .98):] = cv2.GC_BGD
    # estimasi warna latar dari tepi -> piksel yang sangat mirip dianggap latar
    border = np.concatenate([arr[:6].reshape(-1, 3), arr[:, :6].reshape(-1, 3), arr[:, -6:].reshape(-1, 3)]).astype(np.float32); bg = np.median(border, axis=0)
    dist = np.linalg.norm(arr.astype(np.float32) - bg, axis=2); mask[(dist < 14)] = cv2.GC_BGD
    mask[(dist > 60) & (mask != cv2.GC_BGD)] = cv2.GC_FGD
    bgm = np.zeros((1, 65), np.float64); fgm = np.zeros((1, 65), np.float64)
    cv2.grabCut(arr, mask, None, bgm, fgm, iters, cv2.GC_INIT_WITH_MASK)
    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); fg = cv2.GaussianBlur(fg, (3, 3), 0)
    rgba = np.dstack([np.array(c), fg]); return Image.fromarray(rgba)
