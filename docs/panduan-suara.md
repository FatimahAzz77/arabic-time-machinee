# Panduan Suara (dialog NPC, misi, mufradat)

## 1. Cara kerja
Setiap kali game membacakan sesuatu, urutannya:
1. **File suara** di `public/assets/audio/...` (sudah disertakan, dibuat dengan TTS neural, lihat bagian 5).
2. Jika file tidak ada → **suara bawaan browser** untuk bahasa yang sama (Arab atau Indonesia). Game tidak pernah memakai suara bahasa lain.
3. Jika browser tidak punya suaranya → muncul pesan "belum tersedia" (tidak pura-pura memutar).

## 2. Apa yang sudah bersuara (310 file, 5,5 MB)
| Yang dibacakan | Lokasi file | Jumlah | Kapan terdengar |
|---|---|---|---|
| Kosakata Arab, normal & pelan | `public/assets/audio/arabic-voice/<idKosakata>.mp3` dan `<idKosakata>-slow.mp3` | 176 | Tombol speaker di popup benda, soal Arab, Jurnal > Kosakata |
| Sapaan 21 NPC (Indonesia & Arab) | `public/assets/audio/voice/{id,ar}/npc_<idNPC>_greeting.mp3` | 42 | Dialog saat bicara dengan NPC |
| Instruksi misi (Indonesia & Arab) | `.../voice/{id,ar}/<idMisi>_instr.mp3` | 46 | Baris ke-2 dialog misi |
| Petunjuk benda misi (Indonesia & Arab) | `.../voice/{id,ar}/<idMisi>_hint.mp3` | 46 | Baris ke-3 dialog misi |

Dialog dibacakan **otomatis** sesuai bahasa yang sedang dipilih. Untuk mematikan: Pengaturan → hilangkan centang "Bacakan dialog otomatis". Tombol speaker tetap bisa ditekan manual (ada tombol normal dan pelan).
Catatan: teks catatan sejarah (kartu) belum punya file suara; tombolnya memakai suara bawaan browser bila ada.

## 3. Mengganti dengan suara yang lebih bagus (disarankan untuk rilis)
Suara TTS bagus untuk demo, tetapi suara manusia lebih baik untuk belajar Bahasa Arab. Anda tidak perlu mengubah kode, cukup **menimpa file dengan nama yang sama**.

1. Buka **`docs/voice-script.csv`** di Excel/Google Sheets. Kolom A = nama file, B = bahasa, C = normal/lambat, D = teks yang dibaca (sudah berharakat).
2. Pilih cara membuat suara:
   - **Rekam sendiri / guru Bahasa Arab** (paling baik): rekam di tempat sunyi dengan HP, satu file per baris. Prioritaskan **88 kosakata** (baris `arabic-voice/...`), lalu sapaan NPC.
   - **Layanan suara berbayar/gratis** (mis. ElevenLabs, Google Cloud TTS, Azure TTS): masukkan teks kolom D per baris, pilih suara Arab fusha untuk baris "Arab" dan suara Indonesia untuk baris "Indonesia". **Periksa syarat lisensi** layanan itu untuk penggunaan di situs pendidikan.
3. Ubah ke MP3 mono kecil. Contoh (butuh ffmpeg), satu file:
   `ffmpeg -i rekaman.m4a -ac 1 -ar 22050 -b:a 48k suq.mp3`
   Banyak file sekaligus (semua .m4a di satu folder → .mp3): `for f in *.m4a; do ffmpeg -i "$f" -ac 1 -ar 22050 -b:a 48k "${f%.m4a}.mp3"; done`
4. **Beri nama persis** seperti kolom A (misal `vocab_ch01_pasar.mp3`) dan taruh di folder yang sesuai (contoh: `public/assets/audio/arabic-voice/`). Untuk kosakata, versi pelan diberi akhiran `-slow` (`vocab_ch01_pasar-slow.mp3`); bila Anda hanya merekam satu versi, salin file yang sama ke nama `-slow`.
5. Tes di komputer: `npm run dev`, buka game, ambil benda di Pasar (popup kosakata), main misi pertama (dialog). Jika suara lama masih terdengar, tekan Ctrl+Shift+R (cache browser).
6. Unggah ke GitHub (`git add . && git commit -m "suara baru" && git push`). Vercel/Netlify otomatis membangun ulang.

## 4. Menambah/ubah kalimat
Teks dialog ada di data game (`src/data/*.json`, dibangkitkan `tools/build-data.py`). Jika Anda mengubah teks, ubah juga rekamannya. Untuk membuat ulang dengan TTS: `python3 tools/make-voice.py all` (butuh `pip install sherpa-onnx==1.10.46` dan dua model Piper di folder `TTS_DIR`, lihat komentar di skrip). File yang sudah ada dilewati; hapus file yang ingin dibuat ulang.

## 5. Kualitas & lisensi (jujur)
- Suara dibuat dengan model **Piper** (`ar_JO-kareem-medium` untuk Arab, `id_ID-news_tts-medium` untuk Indonesia) lewat sherpa-onnx. Saya menguji kejelasan dengan memutar-balik hasilnya lewat pengenal suara (Whisper): kalimat Arab ±90% dan kalimat Indonesia ±98% terbaca mirip teks aslinya. **Saya tidak dapat mendengarkan sendiri**, jadi logat dan tekanan kata belum tentu natural. Mohon didengar guru/Anda.
- Teks Arab pada instruksi misi **tidak berharakat** (dari data sumber), sehingga TTS menebak vokalnya; bisa salah baca. Kosakata dan sapaan NPC berharakat sehingga lebih akurat.
- **Lisensi model suara belum jelas**: kartu model Arab hanya menulis "lihat URL dataset", dan kartu model Indonesia salah tulis (berisi model bahasa lain). Untuk situs publik/komersial, **periksa lisensi model di sumbernya atau ganti dengan rekaman sendiri** (bagian 3).
