#!/usr/bin/env python3
"""Tahap 1: 8 avatar pemain + 11 NPC (sheet pertama)."""
import sys, time; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from cutlib import *
UP = '/mnt/user-data/uploads/'
t0 = time.time()
# ---- avatar ----
av = Image.open(UP + 'Lembar_Desain_Karakter_Pasar_Gurun_Ceria.png').convert('RGB')
A = {'a1': ((60,170,228,425),(240,185,335,405),(335,185,415,405)), 'a2': ((418,170,590,425),(590,185,680,405),(680,185,765,405)),
     'a3': ((768,170,940,425),(955,185,1042,405),(1042,185,1125,405)), 'a4': ((1136,170,1305,425),(1318,185,1408,405),(1408,185,1495,405)),
     'b1': ((52,505,218,748),(238,525,328,722),(328,525,412,722)), 'b2': ((412,505,585,748),(590,525,676,722),(676,525,760,722)),
     'b3': ((768,505,940,748),(955,525,1040,722),(1040,525,1125,722)), 'b4': ((1132,505,1305,748),(1318,525,1408,722),(1408,525,1490,722))}
for code, (pb, fb, sb) in A.items():
    p = av.crop(pb); p = p.resize((p.width * 3, p.height * 3), Image.LANCZOS); save(p.convert('RGB').convert('RGBA'), f'player_{code}_portrait')
    f, sd = pair(cutout(av, (fb[0] - 6, fb[1], sb[2] + 6, fb[3])), min_ratio=0.3)
    save(trim(f, maxh=700), f'player_{code}_front'); save(trim(sd, maxh=700), f'player_{code}_side')
    print('avatar', code, round(time.time() - t0), 's', flush=True)
# ---- NPC 1-11 ----
sh = Image.open(UP + 'Lembar_Desain_Karakter_Pendukung_Gurun-1.png').convert('RGB')
CELLS = [(25,135,320,425),(330,135,560,425),(565,125,860,425),(865,140,1110,425),(1120,130,1350,425),(1370,135,1625,425),
         (80,495,310,775),(335,490,625,775),(650,490,935,775),(955,495,1250,775),(1280,490,1650,775)]
ids = [i for i in MAN if i.startswith('npc_') and i.endswith('_sprite')]; ids.sort()
report = []
for k, cell in enumerate(CELLS):
    sid = ids[k]; pid = sid.replace('_sprite', '_portrait')
    f, sd = pair(cutout(sh, cell, scale=2), min_ratio=0.25)
    front = trim(f, maxh=700); save(front, sid); save(bust(front), pid)
    print('npc', k + 1, sid, front.size, round(time.time() - t0), 's', flush=True)
