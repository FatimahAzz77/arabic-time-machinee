#!/usr/bin/env python3
"""Tahap 3: 32 objek dari asset sheet (Lembar_Aset_Eksplorasi_Sejarah_Gurun-2.png), PNG transparan 256px."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cutlib import *
from rembg import new_session, remove
U2 = new_session('u2net')
def padcut(im, box, scale=3, pad=40):
    c = im.crop(box).convert('RGB'); c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS)
    bg = tuple(int(v) for v in np.median(np.array(c)[:5].reshape(-1, 3), axis=0))
    cv = Image.new('RGB', (c.width + 2 * pad, c.height + 2 * pad), bg); cv.paste(c, (pad, pad)); return remove(cv, session=U2)
im = Image.open('/mnt/user-data/uploads/Lembar_Aset_Eksplorasi_Sejarah_Gurun-2.png').convert('RGB')
OB=[("pottery",172,150),("basket",325,150),("dates-wheat",487,150),("cloth-carpet",650,150),("trade-scale",165,340),("craft-tools",322,340),("water-bag",485,340),("lantern",650,340),
("scroll",905,150),("genealogy",1065,150),("travel-map",1228,150),("figure-card",1395,150),("trade-notes",905,340),("agreement-notes",1065,340),("chronology-card",1228,340),("vocab-card",1395,340),
("travel-bag",145,620),("staff",308,620),("food-supplies",455,620),("camel",630,620),("sheep",135,810),("wooden-boat",305,810),("well",490,810),("travel-gear",650,810),
("time-key",880,620),("reward-coin",1055,620),("star",1215,620),("travel-stamp",1395,620),("treasure-chest",890,810),("achievement-badge",1060,810),("passport",1215,810),("knowledge-badge",1395,810)]
t0=time.time()
for slug,cx,cy in OB:
    aid='obj_'+slug.replace('-','_'); r=padcut(im,(cx-82,cy-80,cx+82,cy+64))
    cs=components(r,min_ratio=0.08,dil=11)
    if not cs: print('GAGAL',slug); continue
    out=np.array(cs[0]).copy()
    for c in cs[1:]: out[...,3]=np.maximum(out[...,3],np.array(c)[...,3]); out[...,:3]=np.where(np.array(c)[...,3:4]>0,np.array(c)[...,:3],out[...,:3])
    save(trim(Image.fromarray(out),pad=6,maxh=300),aid)
print('objek selesai',round(time.time()-t0),'s')
