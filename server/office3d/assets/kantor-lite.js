// Kantor Agent — Mode Ringan 2D Pixel Art (tanpa WebGL/Three.js).
// Mengisi container .stage secara presisi dengan animasi jalan, aktivitas lounge, dan interaksi klik/hover.
const API = '/kerja/api/state';
const POLL_MS = 3000;
const CFG = window.KANTOR || {};
const DEFAULT_ROOMS = [
  { id: 'kepala-studio', name: 'Kepala Studio', color: '#6366f1', agents: [{ key: 'kepala-studio', name: 'Kepala Studio', role: 'Orchestrator Studio', kind: 'ketua' }] },
  { id: 'konsep-sutradara', name: 'Produser & Sutradara', color: '#8b5cf6', agents: [{ key: 'konsep-sutradara', name: 'Produser & Sutradara', role: 'Brief & 3 Konsep', kind: 'tim' }] },
  { id: 'penulis-naskah', name: 'Penulis Naskah', color: '#10b981', agents: [{ key: 'penulis-naskah', name: 'Penulis Naskah', role: 'Naskah & Storyboard', kind: 'tim' }] },
  { id: 'sound-engineer', name: 'Sound Engineer', color: '#f59e0b', agents: [{ key: 'sound-engineer', name: 'Sound Engineer', role: 'Gemini TTS & SFX', kind: 'tim' }] },
  { id: 'animator-render', name: 'Animator & Render', color: '#ec4899', agents: [{ key: 'animator-render', name: 'Animator & Render', role: 'Motlab & Render MP4', kind: 'tim' }] },
  { id: 'editor-revisi', name: 'Editor Revisi', color: '#06b6d4', agents: [{ key: 'editor-revisi', name: 'Editor Revisi', role: 'Revisi & Re-render', kind: 'tim' }] },
];
const ROOMS_CFG = Array.isArray(CFG.rooms) && CFG.rooms.length > 0 ? CFG.rooms : DEFAULT_ROOMS;
const KETUA_NAME = typeof CFG.ketua === 'string' ? CFG.ketua : ROOMS_CFG[0].name;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const fmtHm = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
const fmtDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const fmtNum = new Intl.NumberFormat('id-ID');
const hhmmss = (iso) => (iso ? fmtTime.format(new Date(iso)).replace(/\./g, ':') : '');
const hhmm = (iso) => (iso ? fmtHm.format(new Date(iso)).replace(/\./g, ':') : '');
const ago = (iso) => {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 45) return 'baru saja';
  if (s < 3600) return `${Math.round(s / 60)} mnt lalu`;
  if (s < 86400) return `${Math.round(s / 3600)} jam lalu`;
  return fmtDate.format(new Date(iso));
};
const dur = (a, b) => {
  const s = Math.max(0, ((b ? new Date(b).getTime() : Date.now()) - new Date(a).getTime()) / 1000);
  if (s < 60) return `${Math.round(s)} dtk`;
  if (s < 3600) return `${Math.round(s / 60)} mnt`;
  return `${Math.floor(s / 3600)} j ${Math.round((s % 3600) / 60)} m`;
};
const clip = (s, n) => {
  const a = Array.from(String(s ?? ''));
  return a.length > n ? `${a.slice(0, n - 1).join('')}…` : a.join('');
};
const initial = (s) => Array.from(String(s || '?'))[0].toUpperCase();
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
const localDay = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const STATE_UI = {
  bekerja: { label: 'Bekerja', css: '#1f9d57' },
  selesai: { label: 'Selesai', css: '#0f7f8f' },
  santai: { label: 'Santai', css: '#8a8378' },
};
const RUN_UI = {
  bekerja: { label: 'Bekerja', css: '#1f9d57' },
  selesai: { label: 'Selesai', css: '#0f7f8f' },
  terhenti: { label: 'Terhenti', css: '#c46a1c' },
  limit: { label: 'Limit', css: '#c43d3d' },
};

// ---------------------------------------------------------------- Canvas Setup (Mengikuti ukuran .stage)
const host = $('scene');
const canvas = document.createElement('canvas');
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.display = 'block';
canvas.style.imageRendering = 'pixelated';
host.appendChild(canvas);
const ctx = canvas.getContext('2d');

const VW = 640;
const VH = 380;
let scale = 1;
let offX = 0;
let offY = 0;

function resizeCanvas() {
  const w = Math.max(300, host.clientWidth || innerWidth);
  const h = Math.max(220, host.clientHeight || innerHeight);
  canvas.width = w;
  canvas.height = h;
  scale = Math.max(0.6, Math.min((w - 16) / VW, (h - 16) / VH));
  offX = Math.floor((w - VW * scale) / 2);
  offY = Math.floor((h - VH * scale) / 2);
}
resizeCanvas();
addEventListener('resize', resizeCanvas);
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeCanvas).observe(host);

// ---------------------------------------------------------------- Denah Studio & Spot
const HALL_Y = 232;
const DESKS = [
  { id: 'kepala-studio', code: 'M1', short: 'Kepala', x: 132, y: 112, seatX: 132, seatY: 98 },
  { id: 'konsep-sutradara', code: 'M2', short: 'Konsep', x: 320, y: 112, seatX: 320, seatY: 98 },
  { id: 'penulis-naskah', code: 'M3', short: 'Naskah', x: 508, y: 112, seatX: 508, seatY: 98 },
  { id: 'sound-engineer', code: 'M4', short: 'Sound', x: 132, y: 196, seatX: 132, seatY: 182 },
  { id: 'animator-render', code: 'M5', short: 'Render', x: 320, y: 196, seatX: 320, seatY: 182 },
  { id: 'editor-revisi', code: 'M6', short: 'Revisi', x: 508, y: 196, seatX: 508, seatY: 182 },
];

const LOUNGE_SPOTS = [
  { id: 'coffee', label: 'Ngopi', x: 78, y: 314, activity: 'coffee', hold: 'mug', lines: ['Seduh kopi dulu ☕', 'Espresso biar fokus', 'Wangi kopi mantap'] },
  { id: 'sofa1', label: 'Sofa', x: 164, y: 312, activity: 'sit', hold: null, lines: ['Rebahan bentar~', 'Santai dulu ah', 'Nunggu brief masuk'] },
  { id: 'sofa2', label: 'Sofa', x: 204, y: 312, activity: 'sit', hold: 'mug', lines: ['Ngobrol santai ✨', 'Ide video baru nih', 'Enak banget sofanya'] },
  { id: 'tv', label: 'Nonton TV', x: 285, y: 314, activity: 'tv', hold: null, lines: ['Cek tren visual 👀', 'Referensi motion!', 'Transisinya mulus'] },
  { id: 'ps', label: 'Main PS', x: 382, y: 314, activity: 'ps', hold: 'pad', lines: ['Main PS dulu 🎮', 'Gas 1 match!', 'Combo GG!'] },
  { id: 'guitar', label: 'Gitaran', x: 474, y: 314, activity: 'guitar', hold: 'guitar', lines: ['Genjreng bentar 🎸', 'Cari nada SFX ♪', 'Lagu santai~'] },
  { id: 'bookshelf', label: 'Baca Buku', x: 564, y: 312, activity: 'book', hold: 'book', lines: ['Baca storyboard 📖', 'Riset gaya 3D', 'Catat referensi'] },
  { id: 'board', label: 'Papan Ide', x: 416, y: 74, activity: 'board', hold: null, lines: ['Cek papan tugas 📋', 'Review antrean', 'Sip, terpantau'] },
];

const HAIR_COLORS = ['#1e293b', '#3b2416', '#5c3a21', '#0f172a', '#4a2c18', '#27272a'];
const SKIN_COLORS = ['#f3c6a5', '#eab892', '#f7d3b5', '#dfab86', '#f2c19c', '#e6b18a'];

const actors = ROOMS_CFG.map((rm, i) => {
  const desk = DESKS[i] || DESKS[0];
  const sp = LOUNGE_SPOTS[i % LOUNGE_SPOTS.length];
  return {
    id: rm.id,
    code: desk.code,
    name: rm.name,
    color: rm.color,
    hair: HAIR_COLORS[i % HAIR_COLORS.length],
    skin: SKIN_COLORS[i % SKIN_COLORS.length],
    desk,
    x: sp.x,
    y: sp.y,
    waypoints: [],
    facing: 1,
    walking: false,
    seated: sp.activity === 'sit',
    work: false,
    state: 'santai',
    task: '',
    goal: `spot:${sp.id}`,
    spot: sp,
    hold: sp.hold,
    nextWanderAt: performance.now() + 3000 + i * 1600,
    nextPatrolAt: performance.now() + 9000,
    bubble: '',
    bubbleUntil: 0,
    phase: i * 1.3,
  };
});

let selectedKey = actors[0].id;
let hoveredKey = null;
let firstLoad = true;
let prevFeedKeys = new Set();
const prevStates = new Map();

function say(a, text, ms = 3200) {
  a.bubble = text;
  a.bubbleUntil = performance.now() + ms;
}

function routeTo(a, tx, ty, goal, spotObj = null) {
  const wp = [];
  const needHall = Math.abs(a.y - ty) > 28 || Math.abs(a.x - tx) > 90;
  if (needHall) {
    const exitY = a.y < 140 ? 146 : a.y < 230 ? HALL_Y : 254;
    if (Math.abs(a.y - exitY) > 6) wp.push({ x: a.x, y: exitY });
    const entryY = ty < 140 ? 146 : ty < 230 ? HALL_Y : 254;
    if (Math.abs(exitY - entryY) > 6) {
      const laneX = tx < 228 ? 226 : tx < 415 ? 414 : 590;
      wp.push({ x: laneX, y: exitY });
      wp.push({ x: laneX, y: entryY });
    }
    wp.push({ x: tx, y: entryY });
  }
  wp.push({ x: tx, y: ty });
  a.waypoints = wp;
  a.walking = true;
  a.seated = false;
  a.goal = goal;
  a.spot = spotObj;
  a.hold = null;
}

function pickFreeSpot(a) {
  const used = new Set(actors.filter((o) => o !== a && o.goal.startsWith('spot:')).map((o) => o.goal));
  const free = LOUNGE_SPOTS.filter((s) => !used.has(`spot:${s.id}`));
  return pickOne(free.length ? free : LOUNGE_SPOTS);
}

function wander(a, now, immediate = false) {
  const sp = pickFreeSpot(a);
  a.nextWanderAt = now + 7500 + Math.random() * 8500;
  if (immediate) {
    a.x = sp.x;
    a.y = sp.y;
    a.waypoints = [];
    a.walking = false;
    a.goal = `spot:${sp.id}`;
    a.spot = sp;
    a.hold = sp.hold;
    a.seated = sp.activity === 'sit';
    return;
  }
  routeTo(a, sp.x, sp.y, `spot:${sp.id}`, sp);
}

// ---------------------------------------------------------------- Pixel Drawing
function px(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPlant(x, y) {
  px(x - 6, y + 2, 12, 10, '#b45309');
  px(x - 7, y, 14, 3, '#d97706');
  px(x - 8, y - 8, 6, 8, '#15803d');
  px(x + 2, y - 9, 6, 9, '#16a34a');
  px(x - 4, y - 12, 8, 10, '#22c55e');
}

function drawFurniture(tick) {
  // lantai kayu hangat + papan lantai halus
  px(14, 16, VW - 28, VH - 28, '#f5efe4');
  for (let gy = 68; gy < VH - 14; gy += 16) {
    px(16, gy, VW - 32, 1, 'rgba(160,138,108,0.14)');
  }
  // area lounge bawah dengan karpet hangat
  px(24, 248, VW - 48, 114, '#ebe3d5');
  px(24, 248, VW - 48, 3, '#d8ccb8');

  // dinding atas + baseboard
  px(14, 16, VW - 28, 48, '#e3dacb');
  px(14, 62, VW - 28, 4, '#c7bba8');
  ctx.strokeStyle = '#b7ab98';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 16, VW - 28, VH - 28);

  // pintu kiri
  px(14, 150, 8, 46, '#8b5e3c');
  px(16, 154, 4, 38, '#a9744f');
  px(19, 172, 2, 3, '#fbbf24');

  // papan nama studio
  px(38, 22, 194, 30, '#1e293b');
  px(40, 24, 190, 26, '#0f172a');
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AI VIDEO MOTION STUDIO', 135, 36);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '7px monospace';
  ctx.fillText('KANTOR AI · 2D PIXEL', 135, 46);

  // jam digital
  px(246, 25, 54, 24, '#1e293b');
  px(248, 27, 50, 20, '#090d16');
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(hhmm(new Date().toISOString()), 273, 41);

  // papan ide
  px(352, 22, 128, 36, '#f8fafc');
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(352, 22, 128, 36);
  px(360, 28, 18, 10, '#fef08a');
  px(382, 28, 20, 10, '#bbf7d0');
  px(406, 28, 18, 10, '#bfdbfe');
  px(430, 28, 40, 22, '#e2e8f0');
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 6.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PAPAN IDE', 360, 50);

  // jendela kanan
  px(504, 22, 98, 34, '#bae6fd');
  px(504, 22, 98, 4, '#7dd3fc');
  px(552, 22, 3, 34, '#cbd5e1');
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(504, 22, 98, 34);

  // tanaman hias sudut
  drawPlant(34, 84);
  drawPlant(606, 84);
  drawPlant(34, 342);
  drawPlant(606, 342);

  // --- Area Lounge (Bawah) ---
  // 1. Kopi Bar
  px(46, 276, 66, 22, '#a16207');
  px(46, 276, 66, 4, '#ca8a04');
  px(52, 258, 22, 18, '#334155');
  px(56, 263, 14, 7, '#0f172a');
  px(60, 271, 6, 4, '#f8fafc');
  if (tick % 6 < 3) px(62, 253, 2, 4, 'rgba(255,255,255,0.7)');
  px(82, 262, 20, 14, '#e2e8f0');
  ctx.fillStyle = '#6b5e50';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KOPI', 79, 353);

  // 2. Sofa Lounge
  px(136, 272, 98, 50, '#ddd6fe');
  px(145, 280, 80, 22, '#6d28d9');
  px(145, 292, 80, 14, '#7c3aed');
  px(141, 282, 7, 20, '#5b21b6');
  px(222, 282, 7, 20, '#5b21b6');
  px(164, 314, 42, 12, '#b45309');
  ctx.fillStyle = '#6b5e50';
  ctx.fillText('SOFA', 185, 353);

  // 3. TV Studio
  px(258, 260, 54, 32, '#1e293b');
  px(262, 264, 46, 24, '#0f172a');
  const wv = tick % 8;
  px(266, 270, 10, 12, '#6366f1');
  px(278, 268 + (wv % 3), 10, 14, '#ec4899');
  px(290, 266 + ((wv + 1) % 4), 10, 16, '#06b6d4');
  px(279, 292, 12, 5, '#475569');
  ctx.fillStyle = '#6b5e50';
  ctx.fillText('TV', 285, 353);

  // 4. PS / Gaming
  px(344, 262, 78, 58, '#dbeafe');
  px(356, 264, 52, 24, '#1e293b');
  px(360, 268, 44, 16, tick % 4 < 2 ? '#22c55e' : '#3b82f6');
  px(370, 290, 24, 5, '#f8fafc');
  px(374, 312, 22, 14, '#ef4444');
  ctx.fillStyle = '#6b5e50';
  ctx.fillText('PS', 383, 353);

  // 5. Musik / Gitar
  px(444, 266, 58, 48, '#fef3c7');
  px(456, 270, 16, 18, '#1f2937');
  px(460, 274, 8, 8, '#4b5563');
  px(480, 268, 6, 20, '#92400e');
  ctx.fillStyle = '#6b5e50';
  ctx.fillText('MUSIK', 473, 353);

  // 6. Rak Buku
  px(532, 256, 62, 36, '#78350f');
  px(536, 260, 54, 12, '#451a03');
  px(536, 276, 54, 12, '#451a03');
  const bookCols = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#06b6d4'];
  for (let b = 0; b < 6; b++) {
    px(539 + b * 8, 262, 6, 10, bookCols[b]);
    px(541 + b * 8, 278, 6, 10, bookCols[(b + 2) % 6]);
  }
  ctx.fillStyle = '#6b5e50';
  ctx.fillText('PUSTAKA', 563, 353);
}

function drawDeskUnit(actor) {
  const { desk, color, id } = actor;
  const { x, y } = desk;
  const sel = selectedKey === id || hoveredKey === id;

  px(x - 62, y - 34, 124, 66, sel ? '#efe7d8' : '#f4eee3');
  ctx.strokeStyle = sel ? color : '#d8cebe';
  ctx.lineWidth = sel ? 2 : 1;
  ctx.strokeRect(x - 62, y - 34, 124, 66);

  // kursi
  px(x - 10, y - 22, 20, 12, '#334155');
  px(x - 8, y - 24, 16, 4, '#475569');
}

function drawDeskForeground(actor, tick) {
  const { desk, color, work, state } = actor;
  const { x, y, code, short } = desk;

  // meja oak
  px(x - 46, y - 2, 92, 20, '#c6976a');
  px(x - 46, y - 2, 92, 4, '#ddb388');
  px(x - 46, y + 18, 92, 4, '#986e46');

  // monitor
  px(x - 18, y - 16, 36, 20, '#1e293b');
  const scr = work ? (tick % 4 < 2 ? '#16a34a' : '#0284c7') : '#334155';
  px(x - 15, y - 13, 30, 14, scr);
  if (work) {
    px(x - 12, y - 10, 14, 2, '#dcfce7');
    px(x - 12, y - 6, 22, 2, '#bae6fd');
    px(x - 12, y - 2, 10 + (tick % 3) * 4, 2, '#fef08a');
  }
  px(x - 4, y + 4, 8, 4, '#475569');

  // lampu meja
  px(x + 28, y - 8, 8, 6, work ? '#fde047' : '#94a3b8');
  px(x + 31, y - 2, 2, 6, '#475569');

  // badge meja ringkas (anti tabrakan)
  px(x - 36, y + 23, 18, 10, color);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code, x - 27, y + 30.5);

  ctx.fillStyle = '#2b2a28';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText(short, x + 8, y + 30.5);

  // LED status
  const led = state === 'bekerja' ? '#16a34a' : state === 'selesai' ? '#0891b2' : '#9ca3af';
  px(x + 50, y - 28, 6, 6, led);
}

function drawCharacter(a, tick) {
  const cx = Math.round(a.x);
  const cy = Math.round(a.y);
  const walkStep = a.walking ? Math.floor(a.phase) % 4 : 0;
  const bob = a.walking ? (walkStep % 2 === 1 ? -2 : 0) : (a.work ? (tick % 4 < 2 ? 0 : -1) : (tick % 8 < 4 ? 0 : 1));
  const y = cy + bob;

  px(cx - 8, cy + 12, 16, 4, 'rgba(0,0,0,0.2)');

  if (selectedKey === a.id) {
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 13, cy - 20, 26, 36);
  }

  const legL = a.walking ? (walkStep === 1 ? -3 : walkStep === 3 ? 2 : 0) : 0;
  const legR = a.walking ? (walkStep === 3 ? -3 : walkStep === 1 ? 2 : 0) : 0;
  if (!a.seated) {
    px(cx - 5, y + 7 + legL, 4, 6, '#1e293b');
    px(cx + 1, y + 7 + legR, 4, 6, '#1e293b');
  }

  px(cx - 6, y - 2, 12, 10, a.color);
  px(cx - 6, y - 2, 2, 10, 'rgba(0,0,0,0.18)');

  const armL = a.walking ? -legL : a.work ? (tick % 2 === 0 ? -2 : 0) : 0;
  const armR = a.walking ? -legR : a.work ? (tick % 2 === 0 ? 0 : -2) : 0;
  px(cx - 9, y - 1 + armL, 3, 7, a.color);
  px(cx + 6, y - 1 + armR, 3, 7, a.color);

  if (!a.walking && !a.work) {
    if (a.hold === 'mug') {
      px(cx + 7, y + 2, 5, 5, '#f8fafc');
      px(cx + 8, y + 3, 3, 2, '#78350f');
    } else if (a.hold === 'pad') {
      px(cx - 4, y + 3, 8, 4, '#0f172a');
      px(cx - 3, y + 4, 2, 2, '#38bdf8');
    } else if (a.hold === 'guitar') {
      px(cx - 6, y + 2, 12, 5, '#b45309');
      px(cx + 5, y, 7, 2, '#78350f');
      if (tick % 6 < 3) {
        ctx.fillStyle = a.color;
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText('♪', cx + 12, y - 8);
      }
    } else if (a.hold === 'book') {
      px(cx - 5, y + 2, 10, 6, '#fef3c7');
      px(cx, y + 2, 1, 6, '#d97706');
    }
  }

  px(cx - 6, y - 13, 12, 11, a.skin);
  px(cx - 7, y - 16, 14, 5, a.hair);
  px(cx - 7, y - 12, 2, 4, a.hair);
  px(cx + 5, y - 12, 2, 4, a.hair);

  const eyeShift = a.walking ? a.facing * 1.5 : 0;
  px(cx - 3 + eyeShift, y - 8, 2, 2, '#1f2937');
  px(cx + 1 + eyeShift, y - 8, 2, 2, '#1f2937');

  // badge kode ringkas (M1..M6) di atas kepala agar tidak pernah tabrakan
  px(cx - 9, y - 26, 18, 9, a.color);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 6.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(a.code, cx, y - 19.5);
}

function drawBubble(a) {
  const now = performance.now();
  let txt = '';
  if (now < a.bubbleUntil) txt = a.bubble;
  else if (a.work && !a.walking) txt = clip(a.task || 'Sedang bekerja…', 22);
  else if (hoveredKey === a.id || selectedKey === a.id) txt = `${a.desk.short}: ${a.spot?.label || 'Standby'}`;
  if (!txt) return;

  ctx.font = '7.5px sans-serif';
  const tw = Math.min(144, Math.max(54, ctx.measureText(txt).width + 14));
  const bx = Math.max(20, Math.min(VW - tw - 20, Math.round(a.x - tw / 2)));
  const by = Math.max(20, Math.round(a.y - 44));

  px(bx, by, tw, 15, a.work ? '#1e293b' : '#ffffff');
  ctx.strokeStyle = a.work ? a.color : '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx, by, tw, 15);
  ctx.fillStyle = a.work ? '#f8fafc' : '#1f2937';
  ctx.textAlign = 'center';
  ctx.fillText(clip(txt, 22), bx + tw / 2, by + 10.5);
}

function drawScene(tick) {
  ctx.fillStyle = '#e8e2d8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(offX, offY);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;

  drawFurniture(tick);
  actors.forEach((a) => drawDeskUnit(a));

  const sorted = [...actors].sort((a, b) => a.y - b.y);
  for (const a of sorted) if (a.y < 145) drawCharacter(a, tick);
  actors.filter((a) => a.desk.y < 150).forEach((a) => drawDeskForeground(a, tick));

  for (const a of sorted) if (a.y >= 145 && a.y < 230) drawCharacter(a, tick);
  actors.filter((a) => a.desk.y >= 150).forEach((a) => drawDeskForeground(a, tick));

  for (const a of sorted) if (a.y >= 230) drawCharacter(a, tick);

  for (const a of sorted) drawBubble(a);

  ctx.restore();
}

// ---------------------------------------------------------------- Loop Animasi
let lastTs = 0;
let tick = 0;
function step(ts) {
  requestAnimationFrame(step);
  if (document.hidden) return;
  if (lastTs && ts - lastTs < 66) return;
  const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.25) : 0.066;
  lastTs = ts;
  tick++;

  const now = performance.now();
  for (const a of actors) {
    if (a.walking && a.waypoints.length) {
      const wp = a.waypoints[0];
      const dx = wp.x - a.x;
      const dy = wp.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 1) a.facing = dx > 0 ? 1 : -1;
      const speed = 64;
      if (dist > 2) {
        a.x += (dx / dist) * Math.min(dist, speed * dt);
        a.y += (dy / dist) * Math.min(dist, speed * dt);
        a.phase += dt * 9;
      } else {
        a.x = wp.x;
        a.y = wp.y;
        a.waypoints.shift();
        if (!a.waypoints.length) {
          a.walking = false;
          if (a.goal.startsWith('desk:')) {
            a.seated = true;
          } else if (a.spot) {
            a.hold = a.spot.hold;
            a.seated = a.spot.activity === 'sit';
            if (Math.random() < 0.55) say(a, pickOne(a.spot.lines), 3000);
          }
        }
      }
    } else if (!a.work && now > a.nextWanderAt) {
      if (a.id === 'kepala-studio' && now > a.nextPatrolAt && Math.random() < 0.35) {
        a.nextPatrolAt = now + 18000;
        const targetDesk = pickOne(DESKS.slice(1));
        routeTo(a, targetDesk.x, targetDesk.y < 150 ? 146 : HALL_Y, 'patrol', {
          label: 'Cek Tim',
          hold: null,
          activity: 'stand',
          lines: ['Cek progres tim dulu 👀', 'Aman terkendali 👍', 'Lanjut produksi!'],
        });
        a.nextWanderAt = now + 6000;
      } else {
        wander(a, now, false);
      }
    }
  }

  drawScene(tick);
}

// ---------------------------------------------------------------- Interaksi Canvas
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const vx = (e.clientX - rect.left - offX) / scale;
  const vy = (e.clientY - rect.top - offY) / scale;
  const hitActor = actors.find((a) => Math.hypot(vx - a.x, vy - a.y) <= 22)
    || actors.find((a) => Math.abs(vx - a.desk.x) <= 60 && Math.abs(vy - a.desk.y) <= 32);
  hoveredKey = hitActor ? hitActor.id : null;
  canvas.style.cursor = hoveredKey ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const vx = (e.clientX - rect.left - offX) / scale;
  const vy = (e.clientY - rect.top - offY) / scale;
  const hit = actors.find((a) => Math.hypot(vx - a.x, vy - a.y) <= 22)
    || actors.find((a) => Math.abs(vx - a.desk.x) <= 60 && Math.abs(vy - a.desk.y) <= 32);
  if (hit) focusOn(hit.id);
});

// ---------------------------------------------------------------- Polling & UI Sync
async function poll() {
  try {
    const r = await fetch(API, { cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    if (!d || d.app !== 'kantor-agent') throw new Error('respons tidak dikenal');
    apply(d);
  } catch {
    $('liveDot').classList.add('off');
    $('liveTxt').textContent = 'Terputus';
  } finally {
    setTimeout(poll, document.hidden ? POLL_MS * 4 : POLL_MS);
  }
}

function apply(d) {
  $('liveDot').classList.remove('off');
  $('liveTxt').textContent = innerWidth <= 820 ? `Live · ${hhmm(d.now)}` : `Live · ${hhmmss(d.now)}`;
  const now = performance.now();
  const live = !firstLoad;

  const allLive = [d.ketua, ...(d.team || [])].filter(Boolean);
  actors.forEach((a) => {
    const ag = allLive.find((m) => m.key === a.id || m.agent_type === a.id);
    if (!ag) return;
    const prev = prevStates.get(a.id);
    a.state = ag.state || 'santai';
    a.work = a.state === 'bekerja';
    a.task = ag.run?.task || ag.task || '';

    if (a.work) {
      if (a.goal !== `desk:${a.desk.code}`) {
        if (firstLoad) {
          a.x = a.desk.seatX;
          a.y = a.desk.seatY;
          a.seated = true;
          a.walking = false;
          a.goal = `desk:${a.desk.code}`;
        } else {
          routeTo(a, a.desk.seatX, a.desk.seatY, `desk:${a.desk.code}`);
        }
      }
      if (live && prev !== 'bekerja') say(a, 'Siap, saya kerjakan!', 3500);
    } else {
      if (live && prev === 'bekerja') say(a, 'Beres! Santai dulu ☕', 3500);
      if (!a.goal.startsWith('spot:') && !a.walking) wander(a, now, firstLoad);
    }
    prevStates.set(a.id, a.state);
  });

  const keys = new Set((d.feed || []).map((e) => `${e.t}|${e.who}|${e.text}`));
  const fresh = live ? new Set([...keys].filter((k) => !prevFeedKeys.has(k))) : new Set();
  prevFeedKeys = keys;

  renderUi(d, fresh);
  firstLoad = false;
}

function stateChip(state) {
  const ui = STATE_UI[state] || STATE_UI.santai;
  return `<span class="chip st" style="color:${ui.css}"><i></i>${esc(ui.label)}</span>`;
}

function renderUi(d, fresh) {
  const today = localDay(new Date().toISOString());
  const nToday = (d.stats?.recent_starts || []).filter((s) => localDay(s) === today).length;
  $('sToday').textContent = fmtNum.format(nToday);
  $('sActive').textContent = fmtNum.format(d.stats?.active ?? 0);

  const pub = typeof d.public_url === 'string' && /^https:\/\//.test(d.public_url) ? d.public_url : null;
  $('pubStat').hidden = !pub;
  if (pub) $('pubLink').href = pub;

  const workingTeam = (d.team || []).filter((m) => m.state === 'bekerja').map((m) => m.name);
  let phase;
  if (workingTeam.length) phase = `Sedang bekerja: ${workingTeam.join(', ')}`;
  else if (d.ketua?.state === 'bekerja') phase = `${KETUA_NAME} sedang bekerja di sesi utama`;
  else phase = 'Semua santai ☕ — klik kru atau ketik brief di bawah untuk mulai.';
  $('phase').textContent = phase;
  $('phase').title = phase;

  $('banner').classList.remove('show');

  const feedHtml = (d.feed || []).slice(0, 100).map((e) => {
    const k = `${e.t}|${e.who}|${e.text}`;
    return `<li class="k-${esc(e.kind)}${fresh.has(k) ? ' fresh' : ''}"><span class="av" style="background:${esc(e.color)}">${esc(initial(e.name))}</span><div><div class="meta"><span class="who" style="color:${esc(e.color)}">${esc(e.name)}</span><time>${esc(hhmmss(e.t))}</time></div><div class="txt">${esc(e.text)}</div></div></li>`;
  }).join('') || '<li><div class="empty" style="grid-column:1/-1">Belum ada aktivitas.</div></li>';
  for (const id of ['feed', 'feed2']) if ($(id) && $(id).innerHTML !== feedHtml) $(id).innerHTML = feedHtml;
  if ($('feedCount')) $('feedCount').textContent = fmtNum.format((d.feed || []).length);

  const runs = d.runs || [];
  $('nRuns').textContent = fmtNum.format(runs.length);
  $('paneRuns').innerHTML = '<div class="src">Sumber: <b>transkrip subagent</b> 7 hari terakhir</div>'
    + (runs.length ? runs.map((r) => {
      const ui = RUN_UI[r.status] || RUN_UI.selesai;
      return `<div class="run"><span class="c" style="background:${esc(r.color)}"></span><span class="t" title="${esc(r.task)}">${esc(r.task)}</span><span class="chip" style="color:${ui.css}"><i></i>${esc(ui.label)}</span><span class="w">${esc(r.label)} · ${esc(r.agent_type)} · ${esc(hhmm(r.started))} · ${esc(dur(r.started, r.ended))}</span></div>`;
    }).join('') : '<div class="empty">Belum ada subagent.</div>');

  const todos = d.ketua?.todos;
  $('tugasWho').textContent = KETUA_NAME;
  $('nTodo').textContent = fmtNum.format(todos ? todos.items.filter((it) => it.status !== 'completed').length : 0);
  $('paneTodo').innerHTML = `<div class="src">Sumber: <b>${todos?.source === 'Task' ? 'TaskCreate/TaskUpdate' : 'TodoWrite'}</b>${todos ? ` · ${esc(ago(todos.at))}` : ''}</div>`
    + (todos && todos.items.length ? todos.items.map((it) => `<div class="todo s-${esc(it.status)}"><i>${it.status === 'completed' ? '✓' : it.status === 'in_progress' ? '▶' : '○'}</i><span>${esc(it.text)}</span></div>`).join('') : '<div class="empty">Belum ada daftar tugas.</div>');

  const allLive = [d.ketua, ...(d.team || [])].filter(Boolean);
  const cards = ROOMS_CFG.map((rm) => {
    const ag = allLive.find((a) => a.key === rm.id || a.agent_type === rm.id);
    const isWorking = ag?.state === 'bekerja';
    const st = isWorking ? 'bekerja' : ag?.state || 'santai';
    const sel = selectedKey === rm.id ? ' selected' : '';
    return `<button type="button" class="card card-ui${sel}${isWorking ? ' working' : ''}" data-focus="${esc(rm.id)}" style="--c:${esc(rm.color)}"><span class="ava">${esc(initial(rm.name))}</span><div class="h"><span class="nm">${esc(rm.name)}</span>${stateChip(st)}</div></button>`;
  });
  const el = $('cards');
  el.style.gridTemplateColumns = `repeat(${cards.length}, minmax(0, 1fr))`;
  const html = cards.join('');
  if (el.innerHTML !== html) el.innerHTML = html;
}

function focusOn(key, syncDropdown = true) {
  selectedKey = key;
  document.querySelectorAll('#cards [data-focus]').forEach((card) => {
    card.classList.toggle('selected', card.dataset.focus === key);
  });
  if (syncDropdown && $('cmdProject')) {
    const opt = [...$('cmdProject').options].find((o) => o.value.startsWith(`${key}::`) || o.value === key);
    if (opt) $('cmdProject').value = opt.value;
  }
}

function setMin(side, on) {
  const panel = document.querySelector(`.side.${side}`);
  if (!panel) return;
  panel.classList.toggle('min', on);
  document.body.classList.toggle(`min-${side}`, on);
  const b = panel.querySelector('.minbtn');
  if (b) {
    b.setAttribute('aria-expanded', String(!on));
    b.title = on ? 'Buka panel' : 'Perkecil panel';
  }
  try { localStorage.setItem(`kantor.min.${side}`, on ? '1' : '0'); } catch { /* abaikan */ }
  setTimeout(resizeCanvas, 20);
}

for (const side of ['right']) {
  let saved = null;
  try { saved = localStorage.getItem(`kantor.min.${side}`); } catch { /* abaikan */ }
  setMin(side, saved === null ? innerWidth <= 820 : saved === '1');
}

document.addEventListener('click', (e) => {
  const mb = e.target.closest('[data-min]');
  if (mb) {
    const side = mb.dataset.min;
    setMin(side, !document.querySelector(`.side.${side}`).classList.contains('min'));
    return;
  }
  const tab = e.target.closest('[data-tab]');
  if (tab) {
    if (document.querySelector('.side.right').classList.contains('min')) setMin('right', false);
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b === tab)));
    document.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('on', p.dataset.pane === tab.dataset.tab));
    return;
  }
  const f = e.target.closest('[data-focus]');
  if (f) focusOn(f.dataset.focus);
});

function setLapang(on) {
  document.body.classList.toggle('lapang', on);
  $('togglePanel').textContent = on ? 'Tampilkan panel' : 'Fokus Kantor';
  try { localStorage.setItem('kantor.lapang', on ? '1' : '0'); } catch { /* abaikan */ }
  setTimeout(resizeCanvas, 20);
}

$('togglePanel').onclick = () => setLapang(!document.body.classList.contains('lapang'));
addEventListener('keydown', (e) => {
  if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input,textarea,[contenteditable]')) {
    setLapang(!document.body.classList.contains('lapang'));
  }
});

$('cmdProject')?.addEventListener('change', (e) => {
  const [projectId] = String(e.target.value || '').split('::');
  if (projectId) focusOn(projectId, false);
});

actors.forEach((a) => wander(a, performance.now(), true));
requestAnimationFrame(step);
poll();
setTimeout(() => {
  $('loading')?.classList.add('gone');
  setTimeout(() => $('loading')?.remove(), 400);
}, 200);
