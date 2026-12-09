# Testing Checklist (status jujur)

| Area | Cara | Status |
|---|---|---|
| Logika XP, level, reward sekali-klaim, misi, progres dunia, final 70%, achievement, penyelesaian 23 misi + 7 final | `npm test` (vitest) | **Passed** (22 tes) |
| Validasi data (ID ganda, referensi hilang, 23 bab/21 NPC/8 avatar) | `npm test` | **Passed** |
| Save/Load/Export/Import/data rusak | `npm test` + e2e | **Passed** |
| Locale ID/AR identik, semua kunci dipakai ada | `npm test` | **Passed** (3 tes) |
| E2E browser (Chromium): Home→Setup→Hub→Peta→World 1→NPC→catatan→tantangan→benda misi→Final→buka World 2, refresh, RTL, mobile 390px tanpa scroll horizontal, save rusak | `tools/e2e.py` (Playwright) | **Passed** 21/21 pada sesi pembuatan |
| `npm run build` | build produksi | **Passed** |
| World 2–7 dimainkan lewat klik di UI | — | **Not Tested** (hanya dimainkan lewat simulasi mesin) |
| Safari/iOS, Android nyata, tablet | — | **Not Tested** |
| Audio: file ada, tidak clipping, loop menyambung (analisis program) | ffmpeg + numpy | **Passed (analisis)** |
| Audio: kualitas musikal/kenyamanan telinga | didengar manusia | **Not Tested** |
| Tampilan 35 area dengan gambar asli (posisi NPC/objek/panah) | screenshot Playwright | **Passed (visual, oleh saya)** |
| Speech Synthesis Arab | tergantung voice browser | **Not Tested** |
| Pemeriksaan visual oleh pemilik (ketajaman, potongan sprite) | — | **Pending** |
| Deploy Vercel/Netlify | belum dijalankan | **Not Tested** |
| Kualitas terjemahan Arab & harakat | perlu pengajar | **Pending** |
| Verifikasi isi kartu sejarah ke halaman buku | perlu pembacaan manual | **Pending** |
