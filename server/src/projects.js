import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const WORKSPACE_ROOT = path.resolve(__dirname, '../..');
export const STUDIO_ROOT = path.join(WORKSPACE_ROOT, 'studio');

/**
 * Video Motion Studio crew desk definitions.
 * All crew members collaborate inside C:\KANTOR AI\studio\.
 */
export const TARGET_PROJECTS = [
  {
    id: 'kepala-studio',
    deskNumber: 1,
    name: 'Kepala Studio',
    divisionName: 'Meja 1 · Kepala Studio',
    desk: 'Meja 1 (Orchestrator)',
    role: 'Orchestrator alur produksi video dari brief hingga revisi',
    focus: 'Koordinasi kru, manajemen proyek video, & quality gate',
    path: STUDIO_ROOT,
    skillAgentFile: '.agents/skills/video-motion-studio/SKILL.md',
    propType: 'command',
    palette: {
      shirt: '#6366f1',
      shirtShadow: '#4338ca',
      hair: '#1e293b',
      skin: '#f3c6a5',
      accent: '#818cf8',
      deskZone: '#23204a',
    },
    quickPrompts: [
      'Mulai proyek video baru: [jelaskan produk & target durasi]',
      'Cek status semua proyek di studio/projects',
      'Review hasil render terbaru di studio/output',
    ],
  },
  {
    id: 'konsep-sutradara',
    deskNumber: 2,
    name: 'Produser & Sutradara',
    divisionName: 'Meja 2 · Konsep & Sutradara',
    desk: 'Meja 2 (Brief & 3 Konsep)',
    role: 'Menggali brief dan menyusun 3 alternatif konsep cerita',
    focus: 'Brief klien, 3 opsi konsep cerita, hook & arah visual',
    path: path.join(STUDIO_ROOT, 'projects'),
    skillAgentFile: '.agents/skills/video-motion-studio/agents/02-produser-sutradara.md',
    propType: 'ai-core',
    palette: {
      shirt: '#8b5cf6',
      shirtShadow: '#6d28d9',
      hair: '#0f172a',
      skin: '#e8b490',
      accent: '#a78bfa',
      deskZone: '#2e1d54',
    },
    quickPrompts: [
      'Buat 3 opsi konsep cerita untuk video promosi 30 detik',
      'Gali brief produk baru dan siapkan konsep A, B, C',
      'Tandai konsep terpilih di brief.md',
    ],
  },
  {
    id: 'penulis-naskah',
    deskNumber: 3,
    name: 'Penulis Naskah',
    divisionName: 'Meja 3 · Naskah & Storyboard',
    desk: 'Meja 3 (Script & Storyboard)',
    role: 'Memecah konsep terpilih menjadi naskah per scene & durasi',
    focus: 'Narasi VO, on-screen copy, estimasi durasi & arahan scene',
    path: path.join(STUDIO_ROOT, 'projects'),
    skillAgentFile: '.agents/skills/video-motion-studio/agents/03-penulis-naskah.md',
    propType: 'extension',
    palette: {
      shirt: '#10b981',
      shirtShadow: '#047857',
      hair: '#451a03',
      skin: '#f5cfa8',
      accent: '#34d399',
      deskZone: '#133d33',
    },
    quickPrompts: [
      'Pecah konsep terpilih menjadi naskah & storyboard per scene',
      'Buat script.json lengkap dengan durasi tiap scene',
      'Padatkan narasi agar pas 30 detik',
    ],
  },
  {
    id: 'sound-engineer',
    deskNumber: 4,
    name: 'Sound Engineer',
    divisionName: 'Meja 4 · Voiceover & SFX',
    desk: 'Meja 4 (VO & SFX)',
    role: 'Generate voiceover (Gemini TTS / ElevenLabs) & pilih SFX',
    focus: 'Gemini TTS via gemini-api-cli, SFX studio/assets/sfx, timing audio',
    path: path.join(STUDIO_ROOT, 'assets', 'sfx'),
    skillAgentFile: '.agents/skills/video-motion-studio/agents/04-sound-engineer.md',
    propType: 'vr',
    palette: {
      shirt: '#f59e0b',
      shirtShadow: '#b45309',
      hair: '#27272a',
      skin: '#f1c29b',
      accent: '#fbbf24',
      deskZone: '#422c10',
    },
    quickPrompts: [
      'Generate voiceover dengan Gemini TTS sesuai script.json',
      'Cek koleksi SFX yang tersedia di studio/assets/sfx',
      'Sinkronkan cue SFX transisi & impact dengan naskah',
    ],
  },
  {
    id: 'animator-render',
    deskNumber: 5,
    name: 'Animator & Render',
    divisionName: 'Meja 5 · Animasi & Render MP4',
    desk: 'Meja 5 (Motlab & MP4)',
    role: 'Membangun animasi motlab + motlab-assets & render MP4 final',
    focus: 'Kode scene motlab, sinkronisasi audio VO, render MP4 ke studio/output',
    path: path.join(STUDIO_ROOT, 'output'),
    skillAgentFile: '.agents/skills/video-motion-studio/agents/05-animator-render.md',
    propType: 'tools',
    palette: {
      shirt: '#ec4899',
      shirtShadow: '#be185d',
      hair: '#18181b',
      skin: '#f3c6a5',
      accent: '#f472b6',
      deskZone: '#451530',
    },
    quickPrompts: [
      'Bangun animasi motlab per scene dan sinkronkan dengan VO',
      'Render video MP4 final ke studio/output/',
      'Buat aset vektor reusable dengan motlab-assets',
    ],
  },
  {
    id: 'editor-revisi',
    deskNumber: 6,
    name: 'Editor Revisi',
    divisionName: 'Meja 6 · Revisi & Finalisasi',
    desk: 'Meja 6 (Revisi Chat)',
    role: 'Menerima catatan revisi per scene lewat chat & render ulang',
    focus: 'Revisi tempo, teks, warna, timing scene & export versi baru',
    path: path.join(STUDIO_ROOT, 'output'),
    skillAgentFile: '.agents/skills/video-motion-studio/agents/06-editor-revisi.md',
    propType: 'command',
    palette: {
      shirt: '#06b6d4',
      shirtShadow: '#0e7490',
      hair: '#0f172a',
      skin: '#ecc29f',
      accent: '#22d3ee',
      deskZone: '#103845',
    },
    quickPrompts: [
      'Revisi Scene 2: percepat transisi dan perjelas teks CTA',
      'Render ulang versi v2 setelah revisi audio/scene',
      'Cek daftar file MP4 hasil render di studio/output',
    ],
  },
];

const MAX_RECENT_LOGS = 50;

function formatClock(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Create in-memory state map keyed by crew/desk id.
 * @returns {Map<string, object>}
 */
export function createProjectStore() {
  const store = new Map();

  for (const project of TARGET_PROJECTS) {
    fs.mkdirSync(project.path, { recursive: true });
    const exists = fs.existsSync(project.path);
    store.set(project.id, {
      ...project,
      exists,
      status: 'idle', // 'idle' | 'working' | 'waiting_approval' | 'done'
      statusReason: exists ? 'Standby di studio' : 'Folder studio belum ditemukan',
      speechBubble: undefined,
      lastFileEvent: null,
      lastActivityAt: new Date().toISOString(),
      git: {
        isRepo: false,
        branch: null,
        dirtyCount: 0,
        changedFiles: [],
        lastCommit: null,
        checkedAt: null,
      },
      activeRun: null,
      recentLogs: [],
    });
  }

  return store;
}

/**
 * Append a log entry to a crew desk's bounded ring buffer.
 * @param {object} projectState
 * @param {object} entry
 */
export function appendProjectLog(projectState, entry) {
  projectState.recentLogs.push(entry);
  if (projectState.recentLogs.length > MAX_RECENT_LOGS) {
    projectState.recentLogs.shift();
  }
}

/**
 * Serialize project store into a plain array safe for JSON / WS payloads.
 * @param {Map<string, object>} store
 * @returns {object[]}
 */
export function serializeProjects(store) {
  return Array.from(store.values());
}

/**
 * Serialize crew desks into the AgentDesk[] shape used by the React frontend.
 * @param {Map<string, object>} store
 * @returns {object[]}
 */
export function serializeFrontendAgents(store) {
  return Array.from(store.values()).map((p) => ({
    id: p.id,
    deskNumber: p.deskNumber,
    divisionName: p.divisionName,
    projectName: p.name,
    localPath: p.path,
    focus: p.focus,
    status: p.status,
    statusText: p.statusReason,
    speechBubble: p.speechBubble,
    lastUpdated: formatClock(p.lastActivityAt),
    logs: (p.recentLogs || []).map((l, idx) => ({
      id: `${l.runId || 'log'}-${idx}`,
      timestamp: formatClock(l.timestamp),
      level:
        l.stream === 'stderr'
          ? 'error'
          : l.stream === 'system'
            ? 'info'
            : 'success',
      message: l.text,
    })),
    palette: p.palette,
    propType: p.propType,
    quickPrompts: p.quickPrompts,
  }));
}
