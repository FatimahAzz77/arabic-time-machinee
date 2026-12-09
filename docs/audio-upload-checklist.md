# Audio Checklist

Semua file di bawah **sudah disertakan** (dibuat dengan sintesis program, lisensi CC0). Untuk kualitas lebih baik, ganti dengan rekaman asli di folder & nama file yang sama (tidak perlu ubah kode). Jalankan ulang/tune dengan `python3 tools/make-audio.py [music|ambience|sfx]`.

| ID | Kategori | File | Dipakai di | Durasi | Status | Lisensi |
|---|---|---|---|---|---|---|
| `home-theme` | music | `public/assets/audio/music/home-theme.mp3` | Home, Player Setup | 49 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `cozy-library` | music | `public/assets/audio/music/cozy-library.mp3` | Hub, Jurnal, Paspor | 62 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `arabian-adventure` | music | `public/assets/audio/music/arabian-adventure.mp3` | World 1, 2, 4, 5 | 38 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `peaceful-journey` | music | `public/assets/audio/music/peaceful-journey.mp3` | World 6, 7, Peta | 55 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `reflective-calm` | music | `public/assets/audio/music/reflective-calm.mp3` | World 3 (tenang, reflektif) | 53 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `game-completion` | music | `public/assets/audio/music/game-completion.mp3` | Layar tamat | 22 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `desert-wind` | ambience | `public/assets/audio/ambience/desert-wind.mp3` | World 3, jalur gurun | 26 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `marketplace-ambience` | ambience | `public/assets/audio/ambience/marketplace-ambience.mp3` | World 1, 4 | 26 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `ocean-waves` | ambience | `public/assets/audio/ambience/ocean-waves.mp3` | World 5 pesisir | 26 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `birds-ambience` | ambience | `public/assets/audio/ambience/birds-ambience.mp3` | World 2, 6, 7 | 26 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `library-ambience` | ambience | `public/assets/audio/ambience/library-ambience.mp3` | Hub, Jurnal | 26 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `button-click` | sfx | `public/assets/audio/sfx/button-click.mp3` | Klik tombol | 0 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `page-turn` | sfx | `public/assets/audio/sfx/page-turn.mp3` | Transisi halaman, buka menu | 1 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `correct-answer` | sfx | `public/assets/audio/sfx/correct-answer.mp3` | Jawaban benar | 1 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `incorrect-answer` | sfx | `public/assets/audio/sfx/incorrect-answer.mp3` | Jawaban salah (lembut) | 1 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `item-discovery` | sfx | `public/assets/audio/sfx/item-discovery.mp3` | Temukan objek/item | 1 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `mission-complete` | sfx | `public/assets/audio/sfx/mission-complete.mp3` | Misi selesai, XP, achievement | 2 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `passport-stamp` | sfx | `public/assets/audio/sfx/passport-stamp.mp3` | Stempel perjalanan | 1 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |
| `world-unlocked` | sfx | `public/assets/audio/sfx/world-unlocked.mp3` | Dunia terbuka | 3 dtk | integrated_synth | CC0 (karya orisinal, disintesis oleh tools/make-audio.py) |

## Catatan jujur
- Musik = sintesis (petikan mirip oud, seruling mirip ney, rebana, pad, lonceng; tangga nada Hijaz/Nahawand/Rast/Kurd). Terdengar seperti musik elektronik hangat, **bukan** rekaman musisi. Saya tidak dapat mendengarkannya; hanya dianalisis (tidak clipping, loop menyambung, struktur nada). Mohon didengar dan beri tahu bila ingin dinaikkan/diturunkan/diganti.
- Musik World 3 dihentikan saat misi wahyu (Bab 5) dan Isra Mikraj (Bab 16); hanya ambience alam.
- Rekaman suara Arab opsional: `public/assets/audio/arabic-voice/<vocabId>.mp3` (ID di `src/data/vocabulary.json`). Tanpa itu, game memakai Speech Synthesis browser hanya bila browser punya suara Arab.
