# Historical Content Validation Report

**Cakupan yang benar-benar diperiksa:** daftar isi buku (23 bab, judul, halaman awal) dicocokkan dengan `historical-content-mapping-id-ar.json`: semua cocok; offset halaman PDF = cetak + 13 konsisten.
**Belum diperiksa:** isi 58 kartu sejarah terhadap teks halaman buku (text layer OCR berisik). Semua kartu berstatus `paraphrase_unverified` dan diberi label di UI. Jangan menyebut konten "sudah diverifikasi" sebelum ada pembacaan per bab.

## Temuan
1. Bab 15 dan Bab 21 sama-sama memuat Utusan Najran; pastikan kartu tidak tumpang tindih.
2. Bab 12 di buku berjudul tentang *membantah kebohongan*; JSON memakai judul yang lebih halus. Baca isi sebelum rilis.
3. Bab 20–23 (ejekan, tipu daya, jihad, perang): UI menampilkan catatan "mengikuti pembahasan penulis, bukan penilaian terhadap kelompok mana pun"; tidak ada gameplay kekerasan.
4. Wahyu (Bab 5) dan Isra Mikraj (Bab 16): hanya narasi + kartu; musik dihentikan (ambience alam saja); tidak ada visual Nabi/Jibril.
5. Contoh UI kit (Ibnu Sina, Baghdad/Bayt al-Hikmah) tidak dipakai sebagai konten.
6. Nama avatar sama dengan tokoh sejarah → ditampilkan sebagai "karakter fiktif".
7. Dialog NPC adalah dialog edukatif fiktif (label "Karakter fiktif"), bukan kutipan sumber.
8. Soal bank sejarah dari JSON (short answer) belum dipakai sebagai kuis; tantangan Arab memakai kosakata dari JSON, dan Final memakai urutan bab/kartu menurut urutan buku.
