# 🏢 Kantor AI — Virtual Agent Command Office

> **Visi:** Satu markas visual bergaya kantor 2D / Pixel Art untuk **memantau** dan **nyuruh-nyuruh langsung** semua AI Agent di seluruh proyek dari satu layar. Jadi bukan cuma baca log teks, tapi beneran kayak bos yang keliling ngecek meja tim! 😎

---

## 🎯 Tujuan Utama
1. **Live Visual Monitoring:** Melihat status tiap agent secara *real-time* lewat animasi karakter di meja masing-masing:
   - 💻 **Coding / Editing** → Karakter mengetik cepat di depan monitor.
   - 🔍 **Research / Security Audit** → Karakter membaca dokumen / pegang kaca pembesar.
   - ☕ **Idle / Menunggu Perintah** → Karakter santai / ngopi di meja.
   - 💬 **Butuh Persetujuan / Selesai** → Muncul *speech bubble* + notifikasi suara.
2. **Direct Command (Nyuruh-Nyuruh Langsung):** Klik karakter atau meja proyek untuk membuka kotak prompt, lalu langsung kirim instruksi ke agent proyek tersebut lewat backend bridge (`agy` CLI / terminal runner).
3. **Multi-Project Visibility:** Mengawasi semua proyek aktif dalam satu lantai kantor tanpa harus bolak-balik buka banyak jendela IDE.

---

## 🗺️ Denah Meja & Divisi Proyek

| Meja / Ruangan | Proyek Target | Path Lokal | Fokus Tugas Agent |
|---|---|---|---|
| **Meja 1 (Command)** | Web Command Center Humas | `C:\Web Command Center Humas` | UI/UX dashboard, integrasi API, deployment |
| **Meja 2 (AI Core)** | Jarvis AI | `C:\Jarvis AI` | Asisten AI, otomasi, security audit |
| **Meja 3 (Growth)** | Extension Repost Humas | `C:\Extension Repost Humas` | Chrome Extension MV3, publisher & security |
| **Meja 4 (Immersive)** | VR Project | `C:\VR Project` | Meta Quest 3S WebXR dev |
| **Meja 5 (Tools)** | Tools On Off Skill | `C:\Tools On Off Skill` | Skill switcher & utilitas lokal |

---

## 🏗️ Arsitektur Singkat

```mermaid
flowchart LR
    UI["Frontend Kantor Pixel Art\n(Canvas / React / Next.js)"] <-->|"WebSocket / REST API"| Bridge["Backend Orchestrator\n(Node.js Local Server)"]
    Bridge -->|"Eksekusi Prompt (agy CLI)"| P1["Jarvis AI"]
    Bridge -->|"Eksekusi Prompt (agy CLI)"| P2["Web Command Center"]
    Bridge -->|"Monitor Git & File Changes"| P3["VR Project / Extension / Tools"]
```

---

## 🌿 Pembagian Kerja Pakai Git Worktree

Begitu folder `C:\Kantor AI` sudah di-`git init` dan punya commit awal, bagi tugas ke 2 agent secara paralel lewat **New Worktree**:

### 👨‍💻 Agent 1 — Worktree `feat/office-ui` (Frontend & Pixel Art)
- Membangun tampilan denah kantor 2D / pixel art (HTML5 Canvas / React).
- Membuat state animasi karakter (*idle, coding, reading, alert*).
- Membuat modal/drawer interaksi saat karakter diklik (menampilkan riwayat output terakhir + input box untuk kirim perintah baru).

### ⚙️ Agent 2 — Worktree `feat/agent-bridge` (Backend & CLI Orchestrator)
- Membuat server lokal ringan (Node.js + WebSocket).
- Membuat *file/git watcher* untuk mendeteksi aktivitas di folder proyek (`C:\Jarvis AI`, `C:\Web Command Center Humas`, dll).
- Membuat endpoint untuk mengirim perintah prompt ke background process (menggunakan `agy` CLI / child process) dan mengalirkan log outputnya balik ke UI kantor.

---

## 🚀 Checklist Setup Awal (Saat Folder Baru Dibuat)

Jalankan di dalam folder baru `C:\Kantor AI` sebelum mulai menyuruh agent:

```powershell
# 1. Buat & masuk ke folder
mkdir "C:\Kantor AI"
cd "C:\Kantor AI"

# 2. Pindahkan/simpan file ini sebagai README.md, lalu init Git
git init
git add README.md
git commit -m "init: Kantor AI blueprint"
```

Setelah commit pertama masuk, fitur **New Worktree** di Antigravity langsung aktif dan siap dipakai! 🔥
