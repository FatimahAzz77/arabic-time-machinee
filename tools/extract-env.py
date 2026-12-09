#!/usr/bin/env python3
"""Potong gambar lokasi dari gambar tertanam PDF (800x450) -> public/assets/environments/world-XX/*.webp
Bingkai kertas sobek & label judul dipotong; hasil diperbesar 2x (Lanczos) + sedikit penajaman."""
import json, os, sys
from PIL import Image, ImageFilter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.environ.get('PDF_IMG_DIR','/home/claude/src_img/pdf')
man=json.load(open(os.path.join(ROOT,'src/data/asset-manifest.json')))
# crop (kiri,atas,kanan,bawah) dalam persen; label besar di kiri-atas -> potong atas lebih banyak
DEF=(4.2,16,4.2,4.5)
SPECIAL={21:(4.2,22,4.2,4.5),29:(4.2,22,4.2,6),30:(6,24,6,15),31:(6,24,6,15),32:(6,24,6,15),33:(6,24,6,15),34:(6,24,6,15),
         36:(7,24,6,9),37:(6,22,6,9),38:(6,22,6,9),39:(6,22,7,10),40:(5,16,5,6),41:(6,22,6,11),42:(4.2,18,4.2,5),43:(4.2,18,4.2,5),44:(4.2,18,4.2,5),45:(4.2,18,4.2,5),46:(4.2,18,4.2,5),47:(4.2,18,4.2,5)}
out=[]
for a in man['assets']:
    if a['category']!='environment' or not a.get('pdfReferencePage'): continue
    pg=a['pdfReferencePage']; im=Image.open(f"{SRC}/pg-{pg-1:03d}.png").convert('RGB'); W,H=im.size
    l,t,r,b=SPECIAL.get(pg,DEF)
    box=(int(W*l/100),int(H*t/100),int(W*(1-r/100)),int(H*(1-b/100)))
    c=im.crop(box); c=c.resize((c.width*2,c.height*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2))
    dest=os.path.join(ROOT,'public'+a['filePath']); os.makedirs(os.path.dirname(dest),exist_ok=True)
    c.save(dest,'WEBP',quality=84,method=6); out.append((a['id'],pg,c.size,os.path.getsize(dest)//1024))
print(len(out),'lokasi,', sum(o[3] for o in out),'KB total')
