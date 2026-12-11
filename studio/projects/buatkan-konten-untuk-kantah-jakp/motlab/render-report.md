# Laporan Animasi & Render MP4 Final — Meja 5 (Animator & Operator Render)

- **Proyek:** `buatkan-konten-untuk-kantah-jakp` (*MISTERI BENHIL: DI MANA BENDUNGANNYA? · ARSIP JAKPUS #01*)
- **Peran:** Meja 5 · Animator & Operator Render (`animator-render`)
- **Gaya Visual 3D:** **Documentary Evidence Board** (*Netflix True-Crime / Mystery Mini-Documentary* — `GEMINI_NEON_SKILL.md` & `refs/01–25`)
- **Output MP4 Final:** `C:\KANTOR AI\studio\output\buatkan-konten-untuk-kantah-jakp-v1.mp4`
- **Proyek Motlab:** `C:\KANTOR AI\studio\projects\buatkan-konten-untuk-kantah-jakp\motlab\project.json`
- **Contact Sheet QA (1 frame / 2 detik):** `C:\KANTOR AI\studio\projects\buatkan-konten-untuk-kantah-jakp\motlab\out\final-mp4-contact-sheet.jpg`

---

## 1. Spesifikasi Teknis Output Final (Terverifikasi `ffprobe`)

| Parameter | Nilai Terverifikasi |
|---|---|
| **Resolusi & Rasio** | `1080 × 1920` (`9:16` Portrait) |
| **Frame Rate** | `30.00 fps` (`30/1`) |
| **Total Frame & Durasi** | `1.815 frame` · **`60.500 detik`** (sinkron 100% dengan `audio/master-mix.wav`) |
| **Video Codec** | `H.264 (AVC)` · `bt709` |
| **Audio Codec** | `AAC Stereo` · `48 kHz` · `~299 kbps` (dari master `-14.00 LUFS`, `-1.72 dBTP`) |
| **Ukuran File** | `~169.2 MB` |
| **QA Black-Frame Audit** | `0` frame gelap tak terduga sepanjang `0s–58s` |

---

## 2. Asset Kit (`motlab-assets`) & Arsitektur Kanvas Tunggal

- **Kit Path:** `motlab/assets/kits/evidence-board/` (`kit.json`, `tokens.json`, `style.md`)
- **Aset Vektor Arsip Kode-Murni (Tanpa Generator Gambar AI & Tanpa Wajah Tokoh Nyata):**
  - `2d/ex01-pejompongan/source.svg` — Arsitektur perumahan dinas Pejompongan era 1950-an monokrom
  - `2d/ex02-asian-games/source.svg` — Blueprint survei kompleks olahraga kandidat Asian Games IV 1962
  - `2d/ex04-pasar-benhil/source.svg` — Fasad & lorong Pasar Benhil era 1970-an dengan siluet pengunjung dari belakang
  - `2d/ex05-mrt-sudirman/source.svg` — Koridor gedung tinggi Jl. Jend. Sudirman & kanopi Stasiun MRT Bendungan Hilir
  - `2d/pin-red/source.svg` — Pin merah matte arsip
- **Tipografi Bundel (`motlab/assets/fonts/`):** `Source Serif 4` (400, 700), `IBM Plex Mono` (500, 600, 700), `Barlow Condensed` (500, 600).
- **Kanvas Papan Tunggal Kontinu (`4320 × 7680`):** Diimplementasikan pada `motlab/scenes/evidence-board-engine.js`. Seluruh 5 barang bukti (`EX. 01`–`EX. 05`) dan 6 titik peta dikunci pada koordinat tetap sehingga `NETWORK_REVEAL` memperlihatkan seluruh jejaring benang merah pada posisi aslinya.
- **1-of-1 House Touches:**
  1. **Drifting Desk Lamp** (+22% sorot cahaya hangat bergerak halus), **Sweeping Shadow Band** (siklus 8 detik), heavy vignette, film grain deterministik 5%, exposure flicker ±2%, dan edge chromatic aberration 1 px.
  2. **Exhibit Numbers (`EX. 01`–`EX. 05`)** di pojok kartu arsip.
  3. **The Closing Pin** di `52.595s` (*"Jakarta Pusat"*) tepat di pusat `BENDUNGAN HILIR`, membekukan *shadow band* menjelang `THESIS`.

---

## 3. Sinkronisasi 8 Scene Terhadap Audio Master Clock (`60.500s`)

| # | File Scene (`motlab/scenes/`) | Beat Tags | Rentang Waktu | Frame |
|---:|---|---|---|---:|
| 1 | `01-year-card.html` | `YEAR_CARD` (`1960 → 1966` odometer + warm flash) | `0.000s – 5.433s` | 163 |
| 2 | `02-kali-krukut-connect.html` | `CONNECT + NAME_TAG` (rute putus-putus Kali Krukut + wobble circle) | `5.433s – 13.400s` | 239 |
| 3 | `03-vintage-sepia-intertitle.html` | `VINTAGE_2D_INSERT + INTERTITLE` (iris wipe, skema sepia, siluet, Era 1950-an) | `13.400s – 21.233s` | 235 |
| 4 | `04-pejompongan-asian-games.html` | `REVEAL_PHOTO + NAME_TAG` (`EX. 01`, whip-pan motion blur, `EX. 02` + data overlay) | `21.233s – 29.333s` | 243 |
| 5 | `05-sk-gubernur-1966.html` | `DOC_FOCUS + HIGHLIGHT_LINE + STAMP` (`EX. 03` SK 1966, underline, wobble circle, `TERCATAT` + shake) | `29.333s – 38.833s` | 285 |
| 6 | `06-pasar-benhil-mrt.html` | `REVEAL_PHOTO + CONNECT + NAME_TAG` (`EX. 04` Pasar Benhil, `EX. 05` MRT + data overlay) | `38.833s – 48.367s` | 286 |
| 7 | `07-network-reveal.html` | `NETWORK_REVEAL` (pull-out 3.8s ke seluruh papan + Closing Pin di `52.595s`) | `48.367s – 53.833s` | 164 |
| 8 | `08-thesis-title-glitch.html` | `THESIS → TITLE_GLITCH` (coret merah, `SEJARAHNYA TERCATAT.`, glitch 5f ke `BENDUNGAN HILIR` + fade to black) | `53.833s – 60.500s` | 200 |
| **Total** | **8 Scene Kontinu** | **Master Clock Audio `master-mix.wav`** | **`0.000s – 60.500s`** | **1.815** |
