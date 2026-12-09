#!/usr/bin/env python3
"""Tandai status aset di manifest sesuai keberadaan file di public/. Status 'integrated_draft' = file ada (diekstrak otomatis), BELUM diperiksa visual penuh."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); mp = os.path.join(ROOT, 'src/data/asset-manifest.json'); m = json.load(open(mp))
ok = 0
for a in m['assets']:
    exists = os.path.exists(os.path.join(ROOT, 'public' + a['filePath']))
    if exists: a['status'] = 'integrated_draft'; ok += 1
    elif a['status'] == 'integrated_draft': a['status'] = 'pending_original_file'
m['note'] = "status integrated_draft = file ada di public/ (diekstrak otomatis dari file unggahan & PDF; belum diperiksa visual penuh). Ubah ke 'tested' setelah Anda cek."
json.dump(m, open(mp, 'w'), ensure_ascii=False, indent=1); print(ok, 'dari', len(m['assets']), 'aset punya file')
for a in m['assets']:
    if a['status'] != 'integrated_draft' and not a['id'].startswith(('ui_', 'map_w')): print('  belum ada:', a['id'])
