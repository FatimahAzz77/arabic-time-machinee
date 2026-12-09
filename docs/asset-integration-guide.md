# Panduan Integrasi Aset Asli (Phase 11)

Game sudah berjalan dengan **placeholder berlabel "menunggu aset"**. Mengganti placeholder dengan gambar asli TIDAK memerlukan perubahan kode gameplay.

## Langkah
1. Buka `docs/asset-upload-checklist.md` — daftar lengkap (164 aset): ID, halaman PDF, nama file, folder, pemrosesan.
2. Siapkan gambar dari Canva/PDF:
   - **Environment (36)** → ekspor tiap lokasi sebagai WebP 16:9 (mis. 1920×1080), **tanpa bingkai kertas/judul label** jika menyatu. Hlm PDF 6–10, 13–17, 19, 21–22, 23, 25–27, 29–34, 36–47.
   - **Peta master** (hlm 3): ekspor versi **tanpa logo, label dunia, dan menu** (marker dibuat komponen web).
   - **Home/Hub/Setup/Jurnal/Paspor**: versi **bersih** tanpa tombol/teks/data (hlm 53, 55, 54, 57, 59).
   - **Avatar (24 file)** & **NPC (42 file)**: potong dari character sheet (hlm 48, 49, 50), PNG transparan. Rasio portrait 3:4, sprite 1:2.
   - **Objek (32)**: potong dari asset sheet (hlm 51), PNG transparan persegi.
   - **Stempel (7)** dan **badge (8)**: PNG transparan 1:1.
3. Beri nama persis seperti tabel dan letakkan di `public/assets/...` sesuai kolom Folder. Contoh: `public/assets/environments/world-01/market.webp`.
4. Jalankan `npm run dev`. Gambar yang benar langsung tampil. Pengaturan > "Gambar asli belum tersedia: N" menunjukkan sisa aset yang belum ada.
5. Jika ekstensi berbeda (mis. `.png` bukan `.webp`), ubah `filePath` di `src/data/asset-manifest.json` **atau** ubah di `tools/build-data.py` lalu jalankan `python3 tools/build-data.py` (⚠ ini menimpa data game yang dibuat generator, lihat catatan di README).
6. Ubah `status` aset menjadi `ready` → `integrated` → `tested` secara manual di manifest setelah Anda memeriksanya.

## Kalibrasi hotspot
Buka `/world/world_01?calibrate=1`: semua hotspot diberi kotak merah dan koordinat kursor (%) ditampilkan. Edit posisi di `src/data/areas.json`:
- `npc`: `{x,y,w,h}` kotak NPC (persen dari gambar; x,y = pojok kiri-atas).
- `objects[]`: objek kosakata. `missionObjects[]`: benda misi.
- `exits[]`: panah pindah area. `walkable`: area boleh berjalan. `start`: posisi awal avatar.
Rasio kotak adegan mengikuti rasio gambar asli yang dimuat (aman untuk letterbox & resize), jadi persentase tetap tepat di semua layar.
Arah sprite samping: jika sprite samping aset asli menghadap kiri, ubah `SIDE_FACES_LEFT` di `src/pages/HistoricalWorld.jsx`.

## Cara mengunduh halaman PDF sebagai draf gambar
`pdftoppm -r 150 -png -f 6 -l 6 THE_ARABIC_TIME_MACHINE.pdf draft` (hanya draf; PDF memuat label/bingkai sehingga perlu dibersihkan sebelum jadi aset final).
