# Project Status — The Arabic Time Machine (v0.1)

## Status penyelesaian (v0.2)
| Tingkat | Status |
|---|---|
| **Code Ready** | ✅ Sebagian besar: seluruh sistem berjalan (lihat batasan). |
| **Content Ready** | ⚠️ Sebagian: 23 bab/58 kartu/88 kosakata dari JSON Anda; belum diverifikasi ke buku, Arab belum ditelaah pengajar. |
| **Assets Ready** | ⚠️ **155 dari 164 gambar sudah ada** (diekstrak dari PDF & PNG yang Anda unggah, berstatus `integrated_draft`). Sisa 9 = elemen UI opsional (UI memakai CSS) dan peta overview per dunia (tidak dipakai). **Audio: 19 file sintesis disertakan.** |
| **Visual Integration Complete** | ⚠️ Draft: gambar terpasang dan tampil, hotspot diuji pada 35 area lewat screenshot, tetapi belum Anda periksa; status belum `tested`. |
| **Deployment Ready** | ⚠️ `npm run build` lulus; konfigurasi Vercel/Netlify ada; deploy sebenarnya belum saya uji. |

### Asal gambar (penting)
- **Lokasi (35):** gambar tertanam di PDF Canva (hanya **800×450 px**), bingkai & label dipotong lalu diperbesar 2×; lebih lembut dari file asli. Ganti dengan ekspor beresolusi tinggi bila ada (nama file sama).
- **Avatar (8) dan NPC 1–11:** dipotong dari PNG sheet (resolusi baik), latar dihapus otomatis (rembg).
- **NPC 12–21:** hanya ada di PDF (800 px) → sprite lebih lembut/kurang rapi; potret berbingkai lengkung asli. **Mohon unggah PNG sheet NPC kedua** untuk hasil terbaik.
- **Objek (32), stempel dunia 1–6, logo:** dipotong dari sheet/PDF. **Stempel World 7 dan peta tanpa logo dibuat/diolah sendiri** (inpaint); logo dipasang ulang sebagai komponen.
- **Badge achievement:** memakai objek dari asset sheet "Rewards & Collectibles" (bukan desain badge khusus).
- **Latar Home/Hub:** Home memakai gambar permukiman World 1 (desain Home asli punya logo+tombol yang menyatu); Hub memakai potongan desain Hub; Setup/Jurnal/Paspor memakai lokasi yang diburamkan.

## Fitur berfungsi (diuji; lihat testing-checklist)
Home, Continue/Start (dengan konfirmasi), Player Setup (8 avatar), Hub, Peta interaktif (7 marker, kunci/buka), eksplorasi 35 area (tap-to-move, NPC, objek, benda misi, pindah area, hotspot persentase), 23 misi (dialog→catatan→tantangan→benda misi), 7 Final Challenge (≥70%), XP sekali-klaim, level, achievement, stempel, Time Key, Koleksi & Jurnal (5 tab), Paspor, Layar Tamat, dua bahasa ID/AR + RTL, save otomatis + export/import, pengaturan audio, Audio Manager, responsif.

## Batasan yang diketahui
- Posisi hotspot adalah default seragam (NPC kiri, objek tengah/kanan) yang kebetulan cocok di sebagian besar area; sempurnakan dengan `?calibrate=1`.
- Audio = sintesis program (bukan rekaman instrumen asli); saya tidak dapat mendengarnya, hanya menganalisis (tanpa clipping, loop menyambung). Mohon didengar dan ditinjau.
- Jenis tantangan: tebak arti (Arab→ID, ID→Arab), mendengar (hanya bila browser punya suara Arab), urutan kronologi (seret atau tombol). **Belum ada**: menyusun kalimat, melengkapi kalimat, picture matching, hidden-object berbasis petunjuk Arab (hanya benda misi), latihan berbicara. Kosakata baru 3 per bab (88 total).
- Dialog NPC sederhana (3 baris per misi dari data JSON + sapaan generik); belum ada pilihan respons percakapan.
- Dunia 3 hanya punya 3 area; Dunia 3/4/7 tidak punya peta overview di PDF.
- Tailwind dan Framer Motion tidak dipakai (CSS kustom + animasi CSS).
- Baru World 1 yang dimainkan penuh lewat klik browser; Dunia 2–7 lewat simulasi mesin.
- Tidak diuji di Safari/iOS/Android nyata.

## Keputusan teknis
React 18 + Vite 5 + React Router 6, JavaScript, CSS kustom, JSON data, LocalStorage (`atm.save.v1`, `atm.prefs.v1`), tanpa backend. Data game dibangkitkan dari `tools/source-mapping.json` oleh `tools/build-data.py`.

## Langkah berikutnya
1. Siapkan gambar sesuai `docs/asset-upload-checklist.md`, uji, kalibrasi hotspot.
2. Telaah pengajar Arab (harakat, kosakata); verifikasi kartu ke buku per bab.
3. Tambah jenis soal & kosakata; audio.
4. Uji perangkat nyata; deploy.

## Instruksi lanjut percakapan baru
Lampirkan ZIP ini + `docs/project-status.md`. Minta: "Lanjutkan dari project-status.md: [tugas]". Jangan mengulang perancangan.
