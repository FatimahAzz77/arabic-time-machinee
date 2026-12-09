# The Arabic Time Machine — رِحْلَةٌ عَبْرَ الزَّمَنِ

Game petualangan sejarah + Bahasa Arab (React + Vite). Tanpa backend/login; progres tersimpan di LocalStorage browser.

> **Status jujur:** gambar (diekstrak dari PDF/PNG Anda) dan audio (sintesis) sudah disertakan sebagai **draft**; kualitas beberapa aset terbatas (lihat `docs/project-status.md`).

## Menjalankan
```bash
npm install
npm run dev       # http://localhost:5173
npm test          # tes otomatis
npm run build     # hasil di dist/
npm run preview
```

## Deploy
**Vercel:** impor repo GitHub → Framework Vite → Build `npm run build` → Output `dist` (sudah di `vercel.json`, termasuk rewrite SPA).
**Netlify:** impor repo → Build `npm run build` → Publish `dist` (`netlify.toml` + `public/_redirects` mengurus refresh halaman). Drag-and-drop: jalankan `npm run build` lalu unggah folder `dist`.

## Memasukkan gambar & audio
Ikuti `docs/asset-integration-guide.md`, `docs/asset-upload-checklist.md` (gambar), `docs/audio-upload-checklist.md` (audio). Kalibrasi posisi: `/world/world_01?calibrate=1`.

## Struktur
- `src/data/*.json` data game (dunia, area+hotspot, misi, NPC, item, kosakata, tantangan, manifest aset/audio, konfigurasi XP)
- `src/game/` mesin game murni (engine, challenges, validate) · `src/game/exploration/Scene.jsx`
- `src/pages/`, `src/components/`, `src/context/`, `src/audio/AudioManager.js`, `src/utils/` (save, i18n), `src/locales/`
- `tools/build-data.py` pembangkit data dari `tools/source-mapping.json`; `tools/build-locales.py` teks UI; `tools/e2e.py` uji browser
- `docs/` dokumentasi

## Mengubah konten
- **XP/level:** `src/data/xp-config.json`.
- **Teks UI:** edit `tools/build-locales.py` lalu `python3 tools/build-locales.py`, atau langsung `src/locales/*.json` (jaga kunci id/ar sama; tes memeriksanya).
- **Data game** (`worlds/areas/missions/npc/items/vocabulary/challenges/...`) dibangkitkan oleh `tools/build-data.py`. Menjalankannya **menimpa** file tersebut; jika Anda mengedit manual (mis. posisi hotspot di `areas.json`), jangan jalankan ulang generator, atau pindahkan perubahan Anda ke generator.

## Catatan
Terjemahan Arab dan harakat adalah terjemahan bantuan AI dan wajib ditelaah pengajar. Kartu sejarah adalah ringkasan dari `historical-content-mapping-id-ar.json` yang belum diverifikasi penuh ke buku. NPC dan item adalah elemen fiktif. Nabi Muhammad saw. dan Malaikat Jibril tidak divisualisasikan.

## Pipeline aset (opsional, untuk memproses ulang dari file sumber)
Membutuhkan Python 3 + `pip install pillow numpy scipy opencv-python rembg onnxruntime` dan sumber di `/home/claude/src_img` & `/mnt/user-data/uploads` (ubah path di skrip). Urutan: `build-data.py` → `extract-env.py` → `extract-characters-1.py` → `extract-characters-2.py` → `extract-objects.py` → `build-ui-assets.py` → `png-to-webp.py` → `mark-status.py`; audio: `make-audio.py`. **Tidak perlu dijalankan** untuk deploy: hasilnya sudah ada di `public/assets`.
