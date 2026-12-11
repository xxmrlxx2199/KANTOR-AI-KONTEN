# Peran: Sound Engineer (VO & SFX)

- **Meja / Divisi:** Meja 4 · Sound Engineer (`sound-engineer`)
- **Tanggung Jawab:**
  - Generate voiceover menggunakan `gemini-api-cli` (Gemini TTS) sebagai default, atau ElevenLabs API jika `ELEVENLABS_API_KEY` tersedia dan diminta.
  - Memilih efek suara (SFX) yang sesuai dari `studio/assets/sfx/` dan memetakan timestamp cue-nya.
  - Menyimpan seluruh audio di `studio/projects/<slug>/audio/` dan mencatat durasi aktual tiap klip VO.
