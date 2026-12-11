# Laporan Produksi Audio & Sinkronisasi — Meja 4 (Sound Engineer)

- **Proyek:** `buatkan-konten-untuk-kantah-jakp` (*MISTERI BENHIL: DI MANA BENDUNGANNYA? · ARSIP JAKPUS #01*)
- **Peran:** Meja 4 · Sound Engineer (`sound-engineer`)
- **Gaya Audio Acuan:** **Documentary Evidence Board** (`GEMINI_NEON_SKILL.md` §7 — *Netflix True-Crime / Mystery Mini-Documentary*)
- **Durasi Total Film (Master Clock):** **`60.500 detik`** (**1.815 frame** @ 30 fps)
- **Format Teknis:** 48 kHz · 16-bit PCM WAV (stems & master) + AAC 192 kbps (`master-mix.m4a`)
- **Verifikasi Loudness (`ffmpeg loudnorm` 2-pass):**
  - **Master Mix (`audio/master-mix.wav` / `.m4a`):** **`-14.00 LUFS`** integrated · True Peak **`-1.72 dBTP`** (target: `-14 LUFS`, `≤ -1.0 dBTP`) · LRA `3.30 LU`
  - **Music Bed (`audio/music-bed.wav`):** **`-26.00 LUFS`** baseline, *smooth speech-aware ducking* **`-4.0 dB`** saat VO aktif
  - **SFX Stem (`audio/sfx-stem.wav`):** subtle foley `-24` s.d. `-20 LUFS` (`stamp_thud_heavy` `-19 LUFS`, `digital_glitch_boom` `-16 LUFS`)

---

## Catatan Engine TTS & Transparansi Fallback

1. **Pengecekan Default (`gemini-api-cli` / ElevenLabs):**
   - Binary `gemini-api` belum terinstal di `PATH` dan environment variable `GEMINI_API_KEY` / `GOOGLE_API_KEY` belum diset.
   - `ELEVENLABS_API_KEY` ditemukan di environment, tetapi mengembalikan **`HTTP 401 Unauthorized`**.
2. **Eksekusi Produksi (Fallback Neural TTS):**
   - Narasi VO 134 kata diproduksi menggunakan **`edge-tts` (`id-ID-ArdiNeural`, `rate=+8%`, `pitch=-5Hz`)** dalam satu sesi *continuous take* agar intonasi dokumenter menyatu alami dari awal hingga akhir, sekaligus menghasilkan **134 *word-level timestamps* presisi (`WordBoundary`)**.
   - Dipoles dengan rantai broadcast voice EQ & dynamics (`HPF 75 Hz`, `+2.5 dB @ 135 Hz` warmth, `-1.5 dB @ 320 Hz`, `+1.8 dB @ 3.2 kHz` clarity, kompresi lembut `2.8:1`, stem `-16 LUFS`).
3. **Opsi Penggantian Cepat ke Gemini TTS (jika `gemini-api` & `GEMINI_API_KEY` sudah tersedia):**
   ```powershell
   gemini-api tts -f script-vo.txt -v Charon --language id-ID --out "C:\KANTOR AI\studio\projects\buatkan-konten-untuk-kantah-jakp\audio\voiceover-full.wav"
   ```

---

## 1. Durasi Aktual Voiceover Per Scene (Master Clock → Meja 5)

Seluruh event di [script.json](../script.json) dan [audio-manifest.json](./audio-manifest.json) telah di-remap mengacu pada **waktu aktual audio** (aturan emas `GEMINI_NEON_SKILL.md` §5.3: event visual dimulai **2 frame / 0.067 detik** sebelum onset kata kunci).

| Scene | Beat Tags | Klip Audio | Kata | Estimasi | Rentang Aktual | Durasi Aktual | Frame (30fps) | Selisih vs Est. |
|---:|---|---|---:|---:|---|---:|---:|---:|
| **01** | `YEAR_CARD` | `audio/vo-scene-01.wav` | 13 | 4.5s | `0.000s – 5.448s` | **`5.448s`** | 163 f | `+0.948s` |
| **02** | `CONNECT + NAME_TAG` | `audio/vo-scene-02.wav` | 19 | 9.0s | `5.448s – 13.409s` | **`7.961s`** | 239 f | `-1.039s` |
| **03** | `VINTAGE_2D_INSERT + INTERTITLE` | `audio/vo-scene-03.wav` | 18 | 9.0s | `13.409s – 21.222s` | **`7.813s`** | 234 f | `-1.187s` |
| **04** | `REVEAL_PHOTO + NAME_TAG` | `audio/vo-scene-04.wav` | 21 | 8.5s | `21.222s – 29.335s` | **`8.113s`** | 243 f | `-0.387s` |
| **05** | `DOC_FOCUS + HIGHLIGHT_LINE + STAMP` | `audio/vo-scene-05.wav` | 24 | 11.0s | `29.335s – 38.849s` | **`9.514s`** | 285 f | `-1.486s` |
| **06** | `REVEAL_PHOTO + CONNECT + NAME_TAG` | `audio/vo-scene-06.wav` | 21 | 8.0s | `38.849s – 48.380s` | **`9.531s`** | 286 f | `+1.531s` |
| **07** | `NETWORK_REVEAL` | `audio/vo-scene-07.wav` | 14 | 5.0s | `48.380s – 53.839s` | **`5.459s`** | 164 f | `+0.459s` |
| **08** | `THESIS → TITLE_GLITCH` | `audio/vo-scene-08.wav` | 4 | 5.0s | `53.839s – 60.500s` | **`6.661s`** | 200 f | `+1.661s` |
| **Total** | **8 Scene + Ekor Title & Fade** | **`audio/voiceover-full.wav`** | **134** | **60.0s** | **`0.000s – 60.500s`** | **`60.500s`** | **1.815 f** | **`+0.500s`** |

### Titik Jangkar Dramatis (Key Sync Anchors)
- `NETWORK_REVEAL` mulai + *music riser swell*: **`48.380s`** (frame `1451`)
- **House Touch #3 — The Closing Pin** (*"Jakarta Pusat"*, shadow band berhenti): **`52.595s`** (frame `1578`)
- `THESIS` coret merah (*"hilang"*): **`54.752s`** (frame `1643`)
- **Hard Music Silence Cut** (0.25s hening penuh sebelum judul): **`57.548s`** (frame `1726`)
- **`TITLE_GLITCH` (5 frame) + Low Sub-Bass Boom**: **`57.798s`** (frame `1734`)
- **Fade to Black** (18 frame / 0.6s): **`59.900s – 60.500s`** (frame `1797 – 1815`)

---

## 2. Daftar SFX Terpilih (`studio/assets/sfx/` → `audio/sfx/`) & Cue Timeline

Pustaka SFX lokal studio (`C:\KANTOR AI\studio\assets\sfx\`) sebelumnya kosong, sehingga telah diisi dengan **15 file foley dokumenter *Documentary Evidence Board*** (WAV 48 kHz stereo, seed deterministik) dan dipilih/disalin ke folder proyek `audio/sfx/`.

| # | Scene | Waktu (s) | Frame | Cue Name | File SFX (`studio/assets/sfx/`) | Target Level |
|---:|---:|---:|---:|---|---|---:|
| 1 | 1 | `0.000` | 0 | `warm_flash_whoosh` | `warm-flash-whoosh.wav` | -22 LUFS |
| 2 | 1 | `0.150` | 4 | `odometer_click_soft` | `odometer-click-soft.wav` | -24 LUFS |
| 3 | 2 | `7.331` | 220 | `pin_tap_soft` | `pin-tap-soft.wav` | -22 LUFS |
| 4 | 2 | `7.451` | 224 | `typewriter_click_burst` | `typewriter-click-burst.wav` | -23 LUFS |
| 5 | 2 | `9.169` | 275 | `pin_tap_soft` | `pin-tap-soft.wav` | -22 LUFS |
| 6 | 2 | `9.419` | 283 | `string_zip` | `string-zip.wav` | -22 LUFS |
| 7 | 2 | `12.028` | 361 | `pin_tap_soft` | `pin-tap-soft.wav` | -21 LUFS |
| 8 | 2 | `12.128` | 364 | `marker_squeak_circle` | `marker-squeak-circle.wav` | -21 LUFS |
| 9 | 3 | `13.409` | 402 | `iris_whoosh_soft` | `iris-whoosh-soft.wav` | -22 LUFS |
| 10 | 3 | `13.659` | 410 | `projector_rattle_loop` | `projector-rattle-loop.wav` | -23 LUFS |
| 11 | 3 | `17.179` | 515 | `sparse_piano_note` | `sparse-piano-note.wav` | -22 LUFS |
| 12 | 3 | `20.872` | 626 | `iris_whoosh_soft` | `iris-whoosh-soft.wav` | -22 LUFS |
| 13 | 4 | `21.544` | 646 | `paper_drop_slide` | `paper-drop-slide.wav` | -21 LUFS |
| 14 | 4 | `21.724` | 652 | `typewriter_click_burst` | `typewriter-click-burst.wav` | -23 LUFS |
| 15 | 4 | `24.174` | 725 | `whip_whoosh` | `whip-whoosh.wav` | -20 LUFS |
| 16 | 4 | `24.424` | 733 | `paper_drop_slide` | `paper-drop-slide.wav` | -21 LUFS |
| 17 | 4 | `28.278` | 848 | `string_zip` | `string-zip.wav` | -22 LUFS |
| 18 | 5 | `29.335` | 880 | `whip_whoosh` | `whip-whoosh.wav` | -20 LUFS |
| 19 | 5 | `29.685` | 891 | `typewriter_click_burst` | `typewriter-click-burst.wav` | -23 LUFS |
| 20 | 5 | `30.803` | 924 | `marker_squeak_underline` | `marker-squeak-underline.wav` | -21 LUFS |
| 21 | 5 | `36.542` | 1096 | `marker_squeak_circle` | `marker-squeak-circle.wav` | -21 LUFS |
| 22 | 5 | `37.838` | 1135 | `stamp_thud_heavy` | `stamp-thud-heavy.wav` | -19 LUFS |
| 23 | 6 | `40.549` | 1216 | `paper_drop_slide` | `paper-drop-slide.wav` | -21 LUFS |
| 24 | 6 | `43.950` | 1318 | `paper_drop_slide` | `paper-drop-slide.wav` | -21 LUFS |
| 25 | 6 | `46.137` | 1384 | `string_zip` | `string-zip.wav` | -22 LUFS |
| 26 | 7 | `52.595` | 1578 | `closing_pin_tap` | `pin-tap-soft.wav` | -20 LUFS |
| 27 | 8 | `54.752` | 1643 | `marker_strike_through` | `marker-strike-through.wav` | -21 LUFS |
| 28 | 8 | `57.798` | 1734 | `digital_glitch_burst_and_low_boom` | `digital-glitch-boom.wav` | -16 LUFS |

---

## 3. Daftar File Hasil di Disk & Handover ke Meja 5 (Animator & Render)

- **Audio Master Siap Muxing MP4:** `audio/master-mix.wav` & `audio/master-mix.m4a` (AAC 192 kbps, `-14.00 LUFS`, `-1.72 dBTP`, `60.500s`)
- **Stems Terpisah (untuk kontrol bebas di `motlab`):**
  - `audio/voiceover-full.wav` (dry VO penuh, 48 kHz mono, `60.500s`)
  - `audio/vo-scene-01.wav` s.d. `audio/vo-scene-08.wav` (8 klip VO per scene)
  - `audio/music-bed.wav` (drone/pulse D minor + riser + silence cut + boom tail)
  - `audio/sfx-stem.wav` (seluruh 28 cue SFX sudah diposisikan di timeline aktual)
  - `audio/sfx/*.wav` (15 file SFX individual dari `studio/assets/sfx/`)
- **Data Sinkronisasi Mesin:**
  - `audio/audio-manifest.json` (durasi aktual, 134 *word-level timestamps*, 28 SFX cues, 31 *remapped events*)
  - `script.json` (telah disinkronkan dengan `actualDuration: 60.5`, `startSec`/`endSec`/`durationSec` aktual tiap scene, dan `events` terkunci ke kata kunci VO)
