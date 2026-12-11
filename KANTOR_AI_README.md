# 🎬 Kantor AI — AI Video Motion Studio

> **Visi:** Studio produksi video motion graphics berbasis AI Agent yang bekerja kolaboratif dari **brief -> 3 opsi konsep -> naskah per scene -> voiceover & SFX -> animasi kode `motlab` -> render MP4 -> revisi lewat chat**, dipantau langsung dari satu lantai kantor visual.

---

## 🎯 Alur Produksi Video (Frameflux-Style)
1. **Brief & 3 Opsi Konsep:** Kepala Studio & Produser/Sutradara menggali kebutuhan lalu menyiapkan **3 alternatif konsep cerita** di `studio/projects/<slug>/brief.md` (`WAITING ACC`).
2. **Naskah & Storyboard:** Setelah user memilih konsep, Penulis Naskah memecahnya menjadi naskah narasi, on-screen copy, dan estimasi durasi per scene (`storyboard.md` / `script.json`).
3. **Voiceover & SFX:** Sound Engineer membuat VO default via `gemini-api-cli` (Gemini TTS) atau ElevenLabs API (jika tersedia), lalu memilih SFX dari `studio/assets/sfx/`.
4. **Animasi Kode & Render MP4:** Animator membangun aset (`motlab-assets`) & animasi scene (`motlab`), menyinkronkan dengan VO, dan me-render MP4 final ke `studio/output/`.
5. **Revisi Lewat Chat:** Editor Revisi menerima catatan per scene dan me-render ulang versi baru (`-v2.mp4`, dst).

---

## 🗺️ Daftar Meja Kru Studio

| Meja | Kru / Peran | ID Kru | Fokus Tugas |
|---|---|---|---|
| **Meja 1** | **Kepala Studio** | `kepala-studio` | Orchestrator alur produksi dari brief sampai revisi |
| **Meja 2** | **Produser & Sutradara** | `konsep-sutradara` | Gali brief & buat **3 opsi konsep cerita** |
| **Meja 3** | **Penulis Naskah** | `penulis-naskah` | Naskah per scene, durasi, & storyboard (`storyboard-to-motlab`) |
| **Meja 4** | **Sound Engineer** | `sound-engineer` | Voiceover Gemini TTS (`gemini-api-cli`) & SFX `studio/assets/sfx/` |
| **Meja 5** | **Animator & Render** | `animator-render` | Animasi kode `motlab` + `motlab-assets` & render MP4 ke `studio/output/` |
| **Meja 6** | **Editor Revisi** | `editor-revisi` | Terima catatan revisi per scene lewat chat & render ulang |

---

## 📁 Struktur Workspace Produksi (`C:\KANTOR AI\studio\`)
- `studio/assets/sfx/` — Koleksi efek suara lokal (`.mp3`, `.wav`, `.ogg`).
- `studio/projects/<slug>/` — Folder per proyek video (`brief.md`, `storyboard.md`, `script.json`, `audio/`, `motlab/`).
- `studio/output/` — Hasil render MP4 final.
- `.agents/skills/video-motion-studio/` — Skill utama Kepala Studio & definisi peran kru.

---

## 🚀 Cara Mulai Membuat Video Pertama
1. Jalankan server Kantor AI (`Start-Kantor-AI.bat` atau `cd server && node src/index.js`).
2. Buka UI Kantor AI (`http://localhost:4100/kerja` atau frontend React di `http://localhost:5173`).
3. Klik **Meja 1 (Kepala Studio)** atau **Meja 2 (Produser & Sutradara)**, lalu kirim brief awal, misalnya:  
   `Buatkan video motion promo 30 detik (16:9) untuk aplikasi Jarvis AI dengan gaya modern tech.`
4. Tunggu status berubah ke **`WAITING ACC`**, pilih salah satu dari 3 konsep yang ditawarkan, lalu lanjutkan produksi hingga MP4 jadi di `studio/output/`.
