// Documentary Evidence Board — Continuous 4320x7680 Board Engine for Motlab (1080x1920, 30 fps)
// Pure deterministic render(gt) locked to audio/audio-manifest.json master clock (60.500s / 1815 frames).

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const BOARD_W = 4320;
export const BOARD_H = 7680;
export const TOTAL_FILM_SEC = 60.5;

// Exact palette tokens from GEMINI_NEON_SKILL.md §2.2 & tokens.json
export const C = {
  board: '#1f3634',
  boardLight: '#2c4a47',
  boardDark: '#142422',
  mapLand: '#273c3b',
  mapLine: '#5f8a86',
  mapLabel: '#8fb3ae',
  paper: '#ebe4d0',
  paperEdge: '#d5cbb1',
  paperShadow: '#c9bfa5',
  paperRule: '#bdb39a',
  ink: '#1d1b18',
  red: '#c8202a',
  redDark: '#8b141b',
  tagBg: 'rgba(14, 20, 19, 0.91)',
  tagText: '#e9e6dc',
  titleWhite: '#f2eee3',
  sepiaStart: '#cfc2a0',
  sepiaEnd: '#8c7d5c',
  sepiaInk: '#251e15',
  intertitleBg: '#0d0c0b',
};

// Scene frame boundaries (exact 30fps grid summing to 1815 frames = 60.500s)
export const SCENE_FRAMES = [
  { id: '01-year-card',                 startFrame: 0,    frames: 163 }, // 0.000 - 5.433s
  { id: '02-kali-krukut-connect',       startFrame: 163,  frames: 239 }, // 5.433 - 13.400s
  { id: '03-vintage-sepia-intertitle',  startFrame: 402,  frames: 235 }, // 13.400 - 21.233s
  { id: '04-pejompongan-asian-games',   startFrame: 637,  frames: 243 }, // 21.233 - 29.333s
  { id: '05-sk-gubernur-1966',          startFrame: 880,  frames: 285 }, // 29.333 - 38.833s
  { id: '06-pasar-benhil-mrt',          startFrame: 1165, frames: 286 }, // 38.833 - 48.367s
  { id: '07-network-reveal',            startFrame: 1451, frames: 164 }, // 48.367 - 53.833s
  { id: '08-thesis-title-glitch',       startFrame: 1615, frames: 200 }, // 53.833 - 60.500s
];

// Master Event & Word-Synced Beat Table (locked to audio/audio-manifest.json)
export const T = {
  yearFlash: 0.0,
  odometerStart: 0.15,
  odometerDur: 0.60,
  yearFadeStart: 4.35,
  yearFadeEnd: 5.20,

  s2Start: 5.433,
  pinHulu: 7.331,
  routeHuluToKaret: 7.731,
  pinKaret: 9.169,
  routeKaretToBenhil: 9.569,
  pinBenhil: 12.028,
  circleBenhil: 12.128,

  iris1CloseStart: 12.933,
  iris1CloseEnd: 13.400,
  iris1OpenStart: 13.400,
  iris1OpenEnd: 13.867,
  sepiaSlideStart: 15.55,
  sepiaSlideEnd: 16.05,
  intertitleStart: 17.179,
  iris2CloseStart: 20.767,
  iris2CloseEnd: 21.233,
  iris2OpenStart: 21.233,
  iris2OpenEnd: 21.667,

  dropEx01: 21.544,
  whipToEx02Start: 24.174,
  whipToEx02End: 24.507,
  dropEx02: 24.424,
  overlayEx02: 26.913,
  stringEx02Senayan: 28.278,

  whipToEx03Start: 29.335,
  whipToEx03End: 29.668,
  docTypeStart: 29.685,
  underlineSk: 30.803,
  circleBenhilDoc: 36.542,
  stampTercatat: 37.838,

  glideToEx04Start: 38.849,
  glideToEx04End: 39.580,
  dropEx04: 40.549,
  glideToEx05Start: 43.232,
  glideToEx05End: 43.965,
  dropEx05: 43.950,
  overlayEx05: 44.933,
  stringEx05Sudirman: 46.137,

  networkPullStart: 48.380,
  networkPullEnd: 52.180,
  closingPin: 52.595,

  thesisStart: 53.839,
  thesisStrike: 54.752,
  thesisWord1: 56.124,
  thesisWord2: 56.749,
  thesisRedDot: 57.348,

  titleGlitchStart: 57.798,
  titleGlitchEnd: 57.965,
  fadeBlackStart: 59.900,
  fadeBlackEnd: 60.500,
};

// Fixed Permanent Coordinates on the 4320x7680 Board (never move between beats!)
export const MAP_POINTS = {
  map_hulu_krukut:   { x: 1560, y: 2320, label: 'HULU KALI KRUKUT' },
  map_petamburan:    { x: 1340, y: 2940, label: 'PETAMBURAN' },
  map_karet_tengsin: { x: 2980, y: 3160, label: 'KARET TENGSIN' },
  map_benhil:        { x: 2160, y: 3560, label: 'BENDUNGAN HILIR' },
  map_senayan:       { x: 1160, y: 4340, label: 'SENAYAN' },
  map_sudirman:      { x: 2960, y: 4440, label: 'JL. JEND. SUDIRMAN' },
};

export const EXHIBITS = {
  ex_01: {
    id: 'ex_01', exhibit: 'EX. 01', type: 'photo',
    x: 1140, y: 1260, w: 1200, h: 820, rot: -2.8 * Math.PI / 180,
    asset: '../assets/kits/evidence-board/2d/ex01-pejompongan/source.svg',
    tag: 'PEJOMPONGAN · ERA 1950-AN', tagSide: 'top',
    dropT: T.dropEx01, pinLocal: [0, -372],
  },
  ex_02: {
    id: 'ex_02', exhibit: 'EX. 02', type: 'photo',
    x: 3180, y: 1420, w: 1200, h: 820, rot: 2.4 * Math.PI / 180,
    asset: '../assets/kits/evidence-board/2d/ex02-asian-games/source.svg',
    tag: 'ASIAN GAMES IV · 1962', tagSide: 'top',
    dropT: T.dropEx02, pinLocal: [0, -372],
  },
  ex_03: {
    id: 'ex_03', exhibit: 'EX. 03', type: 'memo',
    x: 2160, y: 5360, w: 1560, h: 1020, rot: 1.5 * Math.PI / 180,
    header: 'ARSIP PEMPROV DKI — REKONSTRUKSI SK',
    sub: 'NO. Ib.3/I/1/1966 · 12 AGUSTUS 1966',
    lines: [
      '> PEMEKARAN KELURAHAN PALMERAH',
      '> BERDIRI: KELURAHAN BENDUNGAN HILIR',
      '> KECAMATAN TANAH ABANG · JAKPUS',
      '> LUAS WILAYAH: ± 158 HEKTARE',
    ],
    stampText: 'TERCATAT', stampRot: -11 * Math.PI / 180,
    pinLocal: [0, -472],
  },
  ex_04: {
    id: 'ex_04', exhibit: 'EX. 04', type: 'photo',
    x: 1120, y: 6720, w: 1200, h: 820, rot: -3.2 * Math.PI / 180,
    asset: '../assets/kits/evidence-board/2d/ex04-pasar-benhil/source.svg',
    tag: 'PASAR BENHIL · ERA 1970-AN', tagSide: 'bottom',
    dropT: T.dropEx04, pinLocal: [0, -372],
  },
  ex_05: {
    id: 'ex_05', exhibit: 'EX. 05', type: 'photo',
    x: 3200, y: 6660, w: 1200, h: 820, rot: 2.1 * Math.PI / 180,
    asset: '../assets/kits/evidence-board/2d/ex05-mrt-sudirman/source.svg',
    tag: 'MRT BENDUNGAN HILIR · KINI', tagSide: 'bottom',
    dropT: T.dropEx05, pinLocal: [0, -372],
  },
};

// Deterministic Math & Easing Helpers
const TAU = Math.PI * 2;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => clamp((t - a) / (b - a));
const easeOutCubic = k => 1 - Math.pow(1 - clamp(k), 3);
const easeInOutCubic = k => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const easeInOutSine = k => -(Math.cos(Math.PI * clamp(k)) - 1) / 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return s - Math.floor(s); };

function pinWorldPos(ex) {
  const [lx, ly] = ex.pinLocal;
  const c = Math.cos(ex.rot), s = Math.sin(ex.rot);
  return { x: ex.x + lx * c - ly * s, y: ex.y + lx * s + ly * c };
}

// ---------------------------------------------------------------------------
// Asset Loading & Static Offscreen Pre-rendering
// ---------------------------------------------------------------------------
let ASSETS = null;
let BOARD_CANVAS = null;
let GRAIN_CANVAS = null;
let STAMP_CANVAS = null;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

async function ensureFonts() {
  const required = [
    '700 80px "Source Serif 4"',
    '400 44px "Source Serif 4"',
    '600 32px "IBM Plex Mono"',
    '700 32px "IBM Plex Mono"',
    '600 48px "Barlow Condensed"',
  ];
  await Promise.all(required.map(async f => {
    const faces = await document.fonts.load(f);
    if (!faces || !faces.length) throw new Error(`Font failed to load: ${f}`);
  }));
}

function buildGrainTile() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const img = g.createImageData(256, 256);
  const d = img.data;
  for (let i = 0; i < 256 * 256; i++) {
    const v = Math.floor(hash(i * 1.13 + 7.9) * 255);
    const idx = i * 4;
    d[idx] = v; d[idx + 1] = v; d[idx + 2] = Math.max(0, v - 8); d[idx + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return cv;
}

function buildDistressedStamp(text) {
  const w = 640, h = 190;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.strokeStyle = C.red;
  g.fillStyle = C.red;
  // Double rectangular border
  g.lineWidth = 10;
  g.strokeRect(18, 18, w - 36, h - 36);
  g.lineWidth = 4;
  g.strokeRect(32, 32, w - 64, h - 64);
  // Distressed bold serif caps
  g.font = '700 94px "Source Serif 4"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.letterSpacing = '10px';
  g.fillText(text, w / 2 + 5, h / 2 + 4);
  // Punch organic rubber-ink wear speckles via destination-out
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1400; i++) {
    const x = hash2(i, 1.3) * w;
    const y = hash2(i, 2.7) * h;
    const r = 1.0 + hash2(i, 4.1) * 3.8;
    g.globalAlpha = 0.25 + hash2(i, 5.9) * 0.65;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  // Subtle horizontal ink skips
  for (let i = 0; i < 24; i++) {
    const x = hash2(i, 11.2) * w;
    const y = hash2(i, 13.4) * h;
    g.globalAlpha = 0.45;
    g.fillRect(x, y, 8 + hash2(i, 15.1) * 38, 1.5 + hash2(i, 17.7) * 2.5);
  }
  return cv;
}

// Pre-render static 4320x7680 board into a crisp 2160x3840 (0.5x) offscreen canvas
function buildStaticBoard() {
  const S = 0.5;
  const bw = Math.round(BOARD_W * S), bh = Math.round(BOARD_H * S);
  const cv = document.createElement('canvas');
  cv.width = bw; cv.height = bh;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.scale(S, S);

  // 1. Deep desaturated teal felt/paper base
  g.fillStyle = C.board;
  g.fillRect(0, 0, BOARD_W, BOARD_H);

  // 2. Cloudy organic mottles (lighter #2c4a47 and dark blotches #142422)
  for (let i = 0; i < 75; i++) {
    const cx = hash2(i, 1.1) * BOARD_W;
    const cy = hash2(i, 2.3) * BOARD_H;
    const r = 360 + hash2(i, 3.7) * 1150;
    const isLight = hash2(i, 4.9) > 0.48;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, isLight ? 'rgba(44, 74, 71, 0.34)' : 'rgba(20, 36, 34, 0.44)');
    gr.addColorStop(1, 'rgba(31, 54, 52, 0)');
    g.fillStyle = gr;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // 3. Softly feathered vintage Kali Krukut — Tanah Abang — Benhil Map Sheet
  g.save();
  const mapCenterX = 2160, mapCenterY = 3560;
  const mapRad = g.createRadialGradient(mapCenterX, mapCenterY, 550, mapCenterX, mapCenterY, 2750);
  mapRad.addColorStop(0, 'rgba(54, 82, 79, 0.46)');
  mapRad.addColorStop(0.58, 'rgba(42, 66, 63, 0.28)');
  mapRad.addColorStop(1, 'rgba(31, 54, 52, 0)');
  g.fillStyle = mapRad;
  g.fillRect(0, 0, BOARD_W, BOARD_H);

  // Faint orthogonal survey grid (1px-style at board scale -> 3px world)
  g.strokeStyle = 'rgba(143, 179, 174, 0.085)';
  g.lineWidth = 2.5;
  g.beginPath();
  for (let x = 240; x < BOARD_W; x += 240) { g.moveTo(x, 400); g.lineTo(x, BOARD_H - 400); }
  for (let y = 400; y < BOARD_H; y += 240) { g.moveTo(160, y); g.lineTo(BOARD_W - 160, y); }
  g.stroke();

  // Topographic / hydrological elevation contours around Kali Krukut valley
  g.strokeStyle = 'rgba(95, 138, 134, 0.26)';
  g.lineWidth = 2.5;
  for (let k = 0; k < 14; k++) {
    const radX = 320 + k * 155;
    const radY = 480 + k * 210;
    g.beginPath();
    for (let a = 0; a <= 64; a++) {
      const ang = (a / 64) * TAU;
      const wob = 1 + 0.08 * Math.sin(ang * 3 + k) + 0.05 * Math.cos(ang * 5 - k * 0.7);
      const px = mapCenterX + Math.cos(ang) * radX * wob + (k % 2 ? 90 : -70);
      const py = mapCenterY + Math.sin(ang) * radY * wob;
      if (a === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();
  }

  // Secondary neighborhood street network (Tanah Abang / Pejompongan / Benhil blocks)
  g.strokeStyle = 'rgba(95, 138, 134, 0.30)';
  g.lineWidth = 3;
  g.beginPath();
  const streets = [
    [[740, 2120], [1820, 2240], [2740, 2410], [3620, 2580]],
    [[620, 2680], [1560, 2720], [2540, 2860], [3580, 2940]],
    [[780, 3240], [1640, 3360], [2380, 3420], [3440, 3560]],
    [[860, 3860], [1760, 3920], [2680, 4040], [3560, 4180]],
    [[1180, 1780], [1340, 2940], [1520, 3840], [1160, 4340], [1040, 5120]],
    [[1940, 1860], [2020, 2860], [2160, 3560], [2280, 4380], [2440, 5240]],
    [[2680, 1980], [2840, 2820], [2980, 3160], [3120, 3980], [2960, 4440]],
    [[1480, 2560], [2280, 2620]], [[1620, 3060], [2440, 3140]],
    [[1820, 3680], [2640, 3780]], [[1320, 4120], [2220, 4240]],
  ];
  for (const pts of streets) {
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  }
  g.stroke();

  // Major Arterial Corridors (4 Corridors of Benhil: Petamburan/Rail, Sudirman, Gatot Subroto, Pejompongan)
  g.strokeStyle = 'rgba(130, 170, 165, 0.48)';
  g.lineWidth = 7;
  g.beginPath();
  // Jl. Jend. Sudirman diagonal spine (NE to SW)
  g.moveTo(3720, 2680); g.lineTo(3180, 3780); g.lineTo(2960, 4440); g.lineTo(2460, 5420);
  // Jl. Gatot Subroto / Semanggi corridor (SE to W)
  g.moveTo(3920, 4620); g.lineTo(2960, 4440); g.lineTo(1860, 4560); g.lineTo(680, 4480);
  // Jl. Pejompongan Raya / Bendungan Hilir Raya
  g.moveTo(1340, 2940); g.lineTo(2160, 3560); g.lineTo(3160, 3840);
  g.stroke();

  // Semanggi cloverleaf hint near (3120, 4620)
  g.strokeStyle = 'rgba(130, 170, 165, 0.36)';
  g.lineWidth = 4;
  for (const [dx, dy] of [[-52, -48], [52, -48], [-52, 48], [52, 48]]) {
    g.beginPath(); g.arc(3120 + dx, 4620 + dy, 46, 0, TAU); g.stroke();
  }

  // Petamburan / Tanah Abang Railway line (dashed cross-ties)
  g.save();
  g.strokeStyle = 'rgba(143, 179, 174, 0.42)';
  g.lineWidth = 4;
  g.setLineDash([16, 12]);
  g.beginPath();
  g.moveTo(640, 3360); g.lineTo(1340, 2940); g.lineTo(1920, 2120); g.lineTo(2440, 1460);
  g.stroke();
  g.restore();

  // Kali Krukut Waterway (organic hydro channel flowing through Hulu -> Karet Tengsin -> Bendungan Hilir)
  g.save();
  g.strokeStyle = 'rgba(17, 31, 30, 0.72)';
  g.lineWidth = 44;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(1420, 1680);
  g.bezierCurveTo(1520, 2100, 1560, 2320, 1860, 2560);
  g.bezierCurveTo(2280, 2860, 2960, 2920, 2980, 3160);
  g.bezierCurveTo(3000, 3420, 2540, 3480, 2160, 3560);
  g.bezierCurveTo(1820, 3660, 1620, 4080, 1560, 4960);
  g.stroke();

  g.strokeStyle = 'rgba(115, 165, 160, 0.56)';
  g.lineWidth = 8;
  g.stroke();
  g.restore();

  // Kelurahan Bendungan Hilir dashed administrative boundary polygon (158 HA)
  g.save();
  g.strokeStyle = 'rgba(143, 179, 174, 0.34)';
  g.lineWidth = 4;
  g.setLineDash([18, 14]);
  g.beginPath();
  g.moveTo(1340, 2940);
  g.lineTo(2480, 2820);
  g.lineTo(3120, 3460);
  g.lineTo(2960, 4440);
  g.lineTo(1760, 4340);
  g.lineTo(1280, 3680);
  g.closePath();
  g.stroke();
  g.restore();

  // Faded Condensed Grotesque Map Labels (ALL CAPS, #8fb3ae at 45%)
  g.fillStyle = 'rgba(143, 179, 174, 0.48)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const mapLabels = [
    ['TANAH ABANG', 1940, 1980, 56],
    ['HULU KALI KRUKUT', 1560, 2240, 44],
    ['PEJOMPONGAN', 1760, 2940, 46],
    ['PETAMBURAN', 1240, 2860, 42],
    ['PALMERAH', 740, 3620, 44],
    ['KARET TENGSIN', 3020, 3070, 44],
    ['BENDUNGAN HILIR', 2160, 3470, 62],
    ['SENAYAN', 1160, 4425, 48],
    ['JL. JEND. SUDIRMAN', 3160, 4355, 42],
    ['JL. GATOT SUBROTO', 2160, 4660, 40],
    ['SEMANGGI', 3320, 4740, 38],
    ['JAKARTA PUSAT', 2160, 3960, 52],
  ];
  for (const [txt, x, y, sz] of mapLabels) {
    g.font = `600 ${sz}px "Barlow Condensed"`;
    g.letterSpacing = `${Math.round(sz * 0.14)}px`;
    g.fillText(txt, x, y);
  }
  g.letterSpacing = '0px';

  // Subtle dark felt vignette around far edges of board
  const edgeVig = g.createRadialGradient(BOARD_W / 2, BOARD_H / 2, 1400, BOARD_W / 2, BOARD_H / 2, 4300);
  edgeVig.addColorStop(0, 'rgba(10, 18, 18, 0)');
  edgeVig.addColorStop(1, 'rgba(10, 18, 18, 0.72)');
  g.fillStyle = edgeVig;
  g.fillRect(0, 0, BOARD_W, BOARD_H);

  g.restore();
  return cv;
}

export async function initEvidenceBoard() {
  if (ASSETS) return;
  await ensureFonts();
  const [ex01, ex02, ex04, ex05] = await Promise.all([
    loadImage(EXHIBITS.ex_01.asset),
    loadImage(EXHIBITS.ex_02.asset),
    loadImage(EXHIBITS.ex_04.asset),
    loadImage(EXHIBITS.ex_05.asset),
  ]);
  ASSETS = { ex_01: ex01, ex_02: ex02, ex_04: ex04, ex_05: ex05 };
  BOARD_CANVAS = buildStaticBoard();
  GRAIN_CANVAS = buildGrainTile();
  STAMP_CANVAS = buildDistressedStamp('TERCATAT');
}

// ---------------------------------------------------------------------------
// Virtual 2D Camera Trajectory across the Continuous 4320x7680 Board
// ---------------------------------------------------------------------------
function getCamera(gt) {
  // Always moving: every hold has gentle push-in, drift, and ±0.4° rotation
  let x = 2160, y = 3560, z = 0.56, rot = 0;

  if (gt < T.s2Start) {
    // Scene 1: YEAR_CARD slow push-in over central map (+6% zoom, +0.4° rot)
    const k = easeInOutSine(span(gt, 0, T.s2Start));
    x = lerp(2160, 1780, easeInOutSine(span(gt, 4.35, T.s2Start)));
    y = lerp(3560, 2600, easeInOutSine(span(gt, 4.35, T.s2Start)));
    z = lerp(0.52, 0.62, k);
    rot = lerp(-0.002, 0.006, k);
  } else if (gt < T.iris1CloseEnd) {
    // Scene 2: Continuous glide along Kali Krukut (Hulu -> Karet Tengsin -> Benhil)
    if (gt < 8.85) {
      const k = easeInOutSine(span(gt, T.s2Start, 8.85));
      x = lerp(1780, 1820, k);
      y = lerp(2600, 2480, k);
      z = lerp(0.62, 0.68, k);
      rot = lerp(0.006, 0.001, k);
    } else if (gt < 11.45) {
      const k = easeInOutSine(span(gt, 8.85, 11.45));
      x = lerp(1820, 2680, k);
      y = lerp(2480, 3140, k);
      z = lerp(0.68, 0.66, k);
      rot = lerp(0.001, -0.005, k);
    } else {
      const k = easeInOutSine(span(gt, 11.45, T.iris1CloseEnd));
      x = lerp(2680, 2160, k);
      y = lerp(3140, 3560, k);
      z = lerp(0.66, 0.75, k);
      rot = lerp(-0.005, 0.003, k);
    }
  } else if (gt < T.iris2CloseEnd) {
    // Scene 3: Sepia insert / intertitle (board waits at EX. 01 for iris return)
    x = 1140; y = 1230; z = 0.72; rot = -0.004;
  } else if (gt < T.whipToEx02Start) {
    // Scene 4a: Hold & slow push-in on EX. 01 Pejompongan
    const k = easeInOutSine(span(gt, T.iris2CloseEnd, T.whipToEx02Start));
    x = lerp(1140, 1152, k);
    y = lerp(1230, 1218, k);
    z = lerp(0.72, 0.77, k);
    rot = lerp(-0.004, 0.003, k);
  } else if (gt < T.whipToEx02End) {
    // Whip-pan 10f from EX. 01 to EX. 02
    const k = easeInOutCubic(span(gt, T.whipToEx02Start, T.whipToEx02End));
    x = lerp(1152, 3180, k);
    y = lerp(1218, 1390, k);
    z = lerp(0.77, 0.73, k);
    rot = lerp(0.003, -0.004, k);
  } else if (gt < T.whipToEx03Start) {
    // Scene 4b: Hold & slow push-in on EX. 02 Asian Games 1962
    const k = easeInOutSine(span(gt, T.whipToEx02End, T.whipToEx03Start));
    x = lerp(3180, 3162, k);
    y = lerp(1390, 1412, k);
    z = lerp(0.73, 0.78, k);
    rot = lerp(-0.004, 0.004, k);
  } else if (gt < T.whipToEx03End) {
    // Whip-pan 10f down to EX. 03 Memo SK 1966
    const k = easeInOutCubic(span(gt, T.whipToEx03Start, T.whipToEx03End));
    x = lerp(3162, 2160, k);
    y = lerp(1412, 5360, k);
    z = lerp(0.78, 0.565, k);
    rot = lerp(0.004, 0.002, k);
  } else if (gt < T.glideToEx04Start) {
    // Scene 5: DOC_FOCUS on EX. 03 (fills ~83% frame width for sharp mobile reading)
    const k = easeInOutSine(span(gt, T.whipToEx03End, T.glideToEx04Start));
    x = lerp(2160, 2178, k);
    y = lerp(5360, 5385, k);
    z = lerp(0.565, 0.608, k);
    rot = lerp(0.002, -0.004, k);
  } else if (gt < T.glideToEx04End) {
    // Scene 6a: Smooth glide along red string to EX. 04 Pasar Benhil
    const k = easeInOutCubic(span(gt, T.glideToEx04Start, T.glideToEx04End));
    x = lerp(2178, 1120, k);
    y = lerp(5385, 6760, k);
    z = lerp(0.608, 0.725, k);
    rot = lerp(-0.004, 0.004, k);
  } else if (gt < T.glideToEx05Start) {
    // Hold & slow push-in on EX. 04
    const k = easeInOutSine(span(gt, T.glideToEx04End, T.glideToEx05Start));
    x = lerp(1120, 1135, k);
    y = lerp(6760, 6750, k);
    z = lerp(0.725, 0.77, k);
    rot = lerp(0.004, -0.003, k);
  } else if (gt < T.glideToEx05End) {
    // Smooth glide to EX. 05 MRT Sudirman
    const k = easeInOutCubic(span(gt, T.glideToEx05Start, T.glideToEx05End));
    x = lerp(1135, 3200, k);
    y = lerp(6750, 6700, k);
    z = lerp(0.77, 0.725, k);
    rot = lerp(-0.003, 0.003, k);
  } else if (gt < T.networkPullStart) {
    // Hold & slow push-in on EX. 05
    const k = easeInOutSine(span(gt, T.glideToEx05End, T.networkPullStart));
    x = lerp(3200, 3185, k);
    y = lerp(6700, 6685, k);
    z = lerp(0.725, 0.77, k);
    rot = lerp(0.003, -0.003, k);
  } else if (gt < T.networkPullEnd) {
    // Scene 7: Dramatic decelerating NETWORK_REVEAL pull-out to full 4320x7680 board
    const k = easeOutCubic(span(gt, T.networkPullStart, T.networkPullEnd));
    x = lerp(3185, 2160, k);
    y = lerp(6685, 3840, k);
    z = Math.exp(lerp(Math.log(0.77), Math.log(0.252), k));
    rot = lerp(-0.003, 0.0, k);
  } else if (gt < T.thesisStart) {
    // Scene 7 tail + Closing Pin subtle breathing push-in
    const k = easeInOutSine(span(gt, T.networkPullEnd, T.thesisStart));
    x = 2160; y = 3840;
    z = lerp(0.252, 0.260, k);
    rot = 0;
  } else {
    // Scene 8: Thesis & Title Glitch gentle +2% push-in on full dimmed board
    const k = easeInOutSine(span(gt, T.thesisStart, TOTAL_FILM_SEC));
    x = 2160; y = 3840;
    z = lerp(0.260, 0.272, k);
    rot = 0;
  }

  // 2-frame camera shake (6px screen-space) on STAMP impact at T.stampTercatat
  let shakeX = 0, shakeY = 0;
  const dtStamp = gt - (T.stampTercatat + 3 / FPS);
  if (dtStamp >= 0 && dtStamp < 3.5 / FPS) {
    const f = Math.floor(dtStamp * FPS);
    const amp = f === 0 ? 7 : (f === 1 ? 5 : 2.5);
    shakeX = (f % 2 === 0 ? 1 : -1) * amp;
    shakeY = (f === 0 ? 1 : -0.7) * amp;
  }

  return { x, y, z, rot, shakeX, shakeY };
}

function isWhipPan(gt) {
  return (gt >= T.whipToEx02Start && gt <= T.whipToEx02End) ||
         (gt >= T.whipToEx03Start && gt <= T.whipToEx03End);
}

// ---------------------------------------------------------------------------
// Reusable Evidence Board Drawing Primitives (World Space 4320x7680)
// ---------------------------------------------------------------------------
function drawRedPin(g, x, y, prog, radius = 14, isClosing = false) {
  if (prog <= 0) return;
  const k = easeOutCubic(prog);
  const scale = lerp(1.8, 1.0, k);
  const r = radius * scale;
  g.save();
  g.globalAlpha = clamp(prog * 2.5);
  // Subtle closing pin ring pulse
  if (isClosing && prog < 1) {
    g.strokeStyle = C.red;
    g.lineWidth = 4;
    g.globalAlpha = (1 - prog) * 0.75;
    g.beginPath();
    g.arc(x, y, radius * (1.2 + prog * 3.8), 0, TAU);
    g.stroke();
    g.globalAlpha = clamp(prog * 2.5);
  }
  // Drop shadow
  g.fillStyle = 'rgba(0, 0, 0, 0.52)';
  g.beginPath(); g.arc(x + 4, y + 6, r, 0, TAU); g.fill();
  // Matte crimson pin body + dark rim
  g.fillStyle = C.red;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = C.redDark;
  g.lineWidth = Math.max(2.5, r * 0.22);
  g.stroke();
  // Tiny subtle highlight dot
  g.fillStyle = 'rgba(250, 210, 212, 0.45)';
  g.beginPath(); g.arc(x - r * 0.28, y - r * 0.28, r * 0.25, 0, TAU); g.fill();
  g.restore();
}

function drawRedString(g, p1, p2, prog, dashed = false, lineWidth = 5) {
  if (prog <= 0) return;
  const k = easeInOutSine(prog);
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);
  const sag = dashed ? 0 : Math.min(28, dist * 0.015);
  const cx = (p1.x + p2.x) / 2;
  const cy = (p1.y + p2.y) / 2 + sag;

  g.save();
  g.lineCap = 'round';
  const steps = 28;
  const maxStep = Math.max(1, Math.floor(steps * k));

  const tracePath = (ox, oy) => {
    g.beginPath();
    for (let i = 0; i <= maxStep; i++) {
      const u = (i / steps);
      const t = Math.min(u, k);
      const it = 1 - t;
      const px = it * it * p1.x + 2 * it * t * cx + t * t * p2.x + ox;
      const py = it * it * p1.y + 2 * it * t * cy + t * t * p2.y + oy;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    if (maxStep < steps) {
      const it = 1 - k;
      g.lineTo(it * it * p1.x + 2 * it * k * cx + k * k * p2.x + ox,
               it * it * p1.y + 2 * it * k * cy + k * k * p2.y + oy);
    }
  };

  if (dashed) g.setLineDash([28, 18]);

  // Soft shadow underneath string
  g.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  g.lineWidth = lineWidth + 2;
  tracePath(4, 7);
  g.stroke();

  // Crimson string
  g.strokeStyle = 'rgba(200, 32, 42, 0.88)';
  g.lineWidth = lineWidth;
  tracePath(0, 0);
  g.stroke();

  // Chevron arrowhead at tip for dashed map routes
  if (dashed && k > 0.15) {
    const t = k, it = 1 - t;
    const tipX = it * it * p1.x + 2 * it * t * cx + t * t * p2.x;
    const tipY = it * it * p1.y + 2 * it * t * cy + t * t * p2.y;
    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    g.setLineDash([]);
    g.translate(tipX, tipY);
    g.rotate(ang);
    g.fillStyle = C.red;
    g.beginPath();
    g.moveTo(8, 0); g.lineTo(-18, -12); g.lineTo(-12, 0); g.lineTo(-18, 12);
    g.closePath();
    g.fill();
  }
  g.restore();
}

function drawWobbleCircle(g, cx, cy, rx, ry, prog, seed = 1, lineWidth = 8) {
  if (prog <= 0) return;
  const k = easeOutCubic(prog);
  const totalAng = (375 * Math.PI / 180) * k; // 375° intentional overshoot
  const steps = Math.max(8, Math.floor(64 * k));
  g.save();
  g.strokeStyle = 'rgba(200, 32, 42, 0.92)';
  g.lineWidth = lineWidth;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = -0.35 + u * totalAng;
    const wob = 1 + 0.032 * Math.sin(a * 3 + seed) + 0.022 * Math.cos(a * 5 + seed * 2.1);
    const drift = u > 0.88 ? (u - 0.88) * 14 : 0;
    const px = cx + Math.cos(a) * (rx * wob + drift);
    const py = cy + Math.sin(a) * (ry * wob - drift * 0.5);
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
  g.restore();
}

function drawMarkerUnderline(g, x1, y1, x2, y2, prog, seed = 3, lineWidth = 8) {
  if (prog <= 0) return;
  const k = easeOutCubic(prog);
  const steps = 18;
  g.save();
  g.strokeStyle = 'rgba(200, 32, 42, 0.93)';
  g.lineWidth = lineWidth;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * k;
    const px = lerp(x1, x2, u);
    const py = lerp(y1, y2, u) + Math.sin(u * 14 + seed) * 3.2;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
  g.restore();
}

// Type-on Name Tag with blinking underscore cursor and red leader line to anchor
function drawNameTag(g, text, tagX, tagY, anchorX, anchorY, startT, gt, fontSize = 36) {
  const dt = gt - startT;
  if (dt < 0) return;
  const cps = 22;
  const chars = Math.min(text.length, Math.floor(dt * cps) + 1);
  const doneTime = text.length / cps;
  const showCursor = dt < doneTime + 0.55 && (Math.floor(dt * 8) % 2 === 0 || dt < doneTime);
  const visible = text.slice(0, chars) + (showCursor ? '_' : '');

  g.save();
  g.font = `600 ${fontSize}px "IBM Plex Mono"`;
  g.letterSpacing = `${Math.round(fontSize * 0.07)}px`;
  const fullW = g.measureText(text + '_').width;
  const padX = 24, padY = 14;
  const boxW = fullW + padX * 2;
  const boxH = fontSize + padY * 2;
  const boxX = tagX - boxW / 2;
  const boxY = tagY - boxH / 2;

  // Thin red leader line from box edge to subject anchor
  const leadProg = clamp(dt / 0.18);
  const nearX = clamp(anchorX, boxX + 20, boxX + boxW - 20);
  const nearY = anchorY > tagY ? boxY + boxH : boxY;
  g.strokeStyle = 'rgba(200, 32, 42, 0.92)';
  g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(anchorX, anchorY);
  g.lineTo(lerp(anchorX, nearX, leadProg), lerp(anchorY, nearY, leadProg));
  g.stroke();

  // Sharp-corner black box with subtle shadow
  const boxAlpha = clamp(dt / 0.10);
  g.globalAlpha = boxAlpha;
  g.fillStyle = 'rgba(0, 0, 0, 0.55)';
  g.fillRect(boxX + 6, boxY + 9, boxW, boxH);
  g.fillStyle = C.tagBg;
  g.fillRect(boxX, boxY, boxW, boxH);
  g.strokeStyle = 'rgba(233, 230, 220, 0.14)';
  g.lineWidth = 1.5;
  g.strokeRect(boxX, boxY, boxW, boxH);

  // Monospace ALL CAPS text
  g.fillStyle = C.tagText;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(visible, boxX + padX, tagY + 2);
  g.letterSpacing = '0px';
  g.restore();
}

// Photo Card with uniform cream border, archival contrast, drop+contact shadow, exhibit code & optional data overlay
function drawPhotoCard(g, ex, img, gt, extraOverlayFn = null) {
  const dt = gt - ex.dropT;
  if (dt < 0) return;

  // Entry drop: 10 frames (0.333s) from scale 1.12, +45px up, 0% alpha -> settled
  const dropK = easeOutCubic(span(dt, 0, 10 / FPS));
  const sc = lerp(1.12, 1.0, dropK);
  const liftY = lerp(-42, 0, dropK);
  const alpha = clamp(dt / (4 / FPS));
  const contactK = easeOutCubic(span(dt, 8 / FPS, 11 / FPS));

  g.save();
  g.globalAlpha = alpha;
  g.translate(ex.x, ex.y + liftY);
  g.rotate(ex.rot);
  g.scale(sc, sc);

  const hw = ex.w / 2, hh = ex.h / 2;
  const border = Math.round(ex.w * 0.032); // uniform 3.2% cream border (not Polaroid)

  // Outer diffused shadow + tighter contact shadow upon landing
  const shDist = lerp(34, 16, contactK);
  g.fillStyle = 'rgba(0, 0, 0, 0.56)';
  g.fillRect(-hw + shDist * 0.6, -hh + shDist, ex.w, ex.h);
  g.fillStyle = 'rgba(0, 0, 0, 0.34)';
  g.fillRect(-hw + shDist * 1.1, -hh + shDist * 1.5, ex.w, ex.h);

  // Cream archival paper card
  const paperGrad = g.createLinearGradient(-hw, -hh, hw, hh);
  paperGrad.addColorStop(0, C.paper);
  paperGrad.addColorStop(0.7, '#e2dac4');
  paperGrad.addColorStop(1, C.paperEdge);
  g.fillStyle = paperGrad;
  g.fillRect(-hw, -hh, ex.w, ex.h);

  // Subtle darkened card edge
  g.strokeStyle = 'rgba(130, 120, 98, 0.55)';
  g.lineWidth = 3;
  g.strokeRect(-hw + 1.5, -hh + 1.5, ex.w - 3, ex.h - 3);

  // Inner archival photograph image
  const ix = -hw + border, iy = -hh + border;
  const iw = ex.w - border * 2, ih = ex.h - border * 2;
  g.drawImage(img, ix, iy, iw, ih);

  // Crisp 1px inner hairline around photograph
  g.strokeStyle = 'rgba(20, 20, 18, 0.45)';
  g.lineWidth = 2;
  g.strokeRect(ix, iy, iw, ih);

  // Optional Data Overlay drawn directly over the photo (white hand-drawn chart/metric)
  if (extraOverlayFn) extraOverlayFn(g, ix, iy, iw, ih);

  // House Touch #2: Exhibit Number in upper-left cream border corner
  g.fillStyle = 'rgba(29, 27, 24, 0.62)';
  g.font = '600 22px "IBM Plex Mono"';
  g.letterSpacing = '2px';
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(ex.exhibit, -hw + border + 2, -hh + 8);
  g.letterSpacing = '0px';

  g.restore();

  // Pin dot at top anchor once card lands
  if (dt > 6 / FPS) {
    const pw = pinWorldPos(ex);
    drawRedPin(g, pw.x, pw.y, span(dt, 6 / FPS, 13 / FPS), 14);
  }
}

// Lined Cream Index Memo Card (EX. 03 — SK Gubernur 1966)
function drawMemoCard(g, ex, gt) {
  // Always pinned on the board from Scene 5 onward (and subtly visible during whip-pan into Scene 5)
  if (gt < T.whipToEx03Start - 0.1) return;

  g.save();
  g.translate(ex.x, ex.y);
  g.rotate(ex.rot);

  const hw = ex.w / 2, hh = ex.h / 2;

  // Drop shadows
  g.fillStyle = 'rgba(0, 0, 0, 0.58)';
  g.fillRect(-hw + 16, -hh + 22, ex.w, ex.h);
  g.fillStyle = 'rgba(0, 0, 0, 0.30)';
  g.fillRect(-hw + 28, -hh + 36, ex.w, ex.h);

  // Aged lined index-card paper stock
  const grad = g.createRadialGradient(0, -60, 120, 0, 0, ex.w * 0.72);
  grad.addColorStop(0, C.paper);
  grad.addColorStop(0.75, '#e2dac3');
  grad.addColorStop(1, '#cfc5aa');
  g.fillStyle = grad;
  g.fillRect(-hw, -hh, ex.w, ex.h);

  // Horizontal edge-to-edge ruled lines every 82px
  g.strokeStyle = 'rgba(138, 129, 108, 0.42)';
  g.lineWidth = 2;
  g.beginPath();
  for (let y = -hh + 148; y < hh - 40; y += 82) {
    g.moveTo(-hw + 28, y); g.lineTo(hw - 28, y);
  }
  g.stroke();

  // Double red-tinted header divider line
  g.strokeStyle = 'rgba(200, 32, 42, 0.38)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-hw + 56, -hh + 266); g.lineTo(hw - 56, -hh + 266);
  g.stroke();

  // Paper edge border
  g.strokeStyle = 'rgba(130, 120, 96, 0.5)';
  g.lineWidth = 3;
  g.strokeRect(-hw + 1.5, -hh + 1.5, ex.w - 3, ex.h - 3);

  // Exhibit number (EX. 03)
  g.fillStyle = 'rgba(29, 27, 24, 0.55)';
  g.font = '600 28px "IBM Plex Mono"';
  g.textAlign = 'right';
  g.textBaseline = 'top';
  g.fillText(ex.exhibit, hw - 44, -hh + 34);

  // Typewriter text reveal starting at T.docTypeStart (fast 38 cps so all lines finish cleanly by 35.8s)
  const dt = Math.max(0, gt - T.docTypeStart);
  const allStrings = [ex.header, ex.sub, ...ex.lines];
  let budget = Math.floor(dt * 38);

  const takeText = str => {
    if (budget <= 0) return '';
    const s = str.slice(0, budget);
    budget -= str.length;
    return s;
  };

  g.fillStyle = C.ink;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';

  // Header line
  g.font = '700 44px "IBM Plex Mono"';
  g.letterSpacing = '2.5px';
  g.fillText(takeText(allStrings[0]), -hw + 64, -hh + 140);

  // Subline (SK number & 12 AGUSTUS 1966)
  g.font = '600 38px "IBM Plex Mono"';
  g.letterSpacing = '2px';
  g.fillText(takeText(allStrings[1]), -hw + 64, -hh + 224);

  // Body lines aligned to horizontal ruled lines
  g.font = '600 40px "IBM Plex Mono"';
  g.letterSpacing = '1.8px';
  for (let i = 0; i < ex.lines.length; i++) {
    const yLine = -hh + 382 + i * 116;
    g.fillText(takeText(ex.lines[i]), -hw + 64, yLine);
  }
  g.letterSpacing = '0px';

  // Red marker UNDERLINE under SK number & date on "dua belas Agustus" (30.803s)
  if (gt >= T.underlineSk) {
    drawMarkerUnderline(g, -hw + 60, -hh + 240, -hw + 1060, -hh + 238, span(gt, T.underlineSk, T.underlineSk + 8 / FPS), 7, 10);
  }

  // Red marker WOBBLE CIRCLE around "KELURAHAN BENDUNGAN HILIR" (line 1 -> yLine = -hh + 498)
  if (gt >= T.circleBenhilDoc) {
    drawWobbleCircle(g, -hw + 755, -hh + 485, 425, 52, span(gt, T.circleBenhilDoc, T.circleBenhilDoc + 12 / FPS), 11, 9);
  }

  // Distressed rubber STAMP "TERCATAT" slamming at 37.838s (4f slam 1.6->0.96, 3f settle 0.96->1.0)
  if (gt >= T.stampTercatat && STAMP_CANVAS) {
    const st = gt - T.stampTercatat;
    let sc = 1.0, alpha = 0.86;
    if (st < 4 / FPS) {
      const k = easeOutCubic(st / (4 / FPS));
      sc = lerp(1.65, 0.96, k);
      alpha = lerp(0.0, 0.86, clamp(k * 1.4));
    } else if (st < 7 / FPS) {
      const k = easeInOutSine((st - 4 / FPS) / (3 / FPS));
      sc = lerp(0.96, 1.0, k);
    }
    g.save();
    g.translate(hw - 335, hh - 155);
    g.rotate(ex.stampRot);
    g.scale(sc, sc);
    g.globalAlpha = alpha;
    g.globalCompositeOperation = 'multiply';
    g.drawImage(STAMP_CANVAS, -STAMP_CANVAS.width / 2, -STAMP_CANVAS.height / 2);
    g.restore();
  }

  g.restore();

  // Top pin dot
  const pw = pinWorldPos(ex);
  drawRedPin(g, pw.x, pw.y, 1, 16);
}

// ---------------------------------------------------------------------------
// Data Overlays over EX. 02 and EX. 05 (Monochrome Hand-Drawn White Line Graphics)
// ---------------------------------------------------------------------------
function drawEx02Overlay(g, ix, iy, iw, ih, gt) {
  if (gt < T.overlayEx02) return;
  const k1 = easeOutCubic(span(gt, T.overlayEx02, T.overlayEx02 + 0.75));
  const k2 = easeOutCubic(span(gt, T.stringEx02Senayan, T.stringEx02Senayan + 0.55));

  g.save();
  g.strokeStyle = 'rgba(242, 238, 227, 0.94)';
  g.fillStyle = 'rgba(242, 238, 227, 0.94)';
  g.lineWidth = 4.5;
  g.lineCap = 'round';

  // Left-to-right comparison line chart / measurement callout across lower photo
  const yBase = iy + ih * 0.74;
  const x0 = ix + 64, xMid = ix + iw * 0.56, xEnd = ix + iw - 74;

  // Segment 1: ±300 HA KANDIDAT
  g.beginPath();
  g.moveTo(x0, yBase);
  g.lineTo(lerp(x0, xMid, k1), yBase - Math.sin(k1 * Math.PI * 0.5) * 34);
  g.stroke();

  if (k1 > 0.15) {
    g.fillStyle = 'rgba(14, 20, 19, 0.80)';
    g.fillRect(x0 - 8, yBase - 84, 415 * clamp(k1 * 1.4), 48);
    g.fillStyle = C.titleWhite;
    g.font = '600 30px "IBM Plex Mono"';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    const txt = '±300 HA KANDIDAT';
    g.fillText(txt.slice(0, Math.floor(txt.length * clamp(k1 * 1.25))), x0 + 6, yBase - 60);
  }

  // Segment 2: deflecting arrow → SENAYAN
  if (k2 > 0) {
    g.beginPath();
    g.moveTo(xMid, yBase - 34);
    const tx = lerp(xMid, xEnd, k2);
    const ty = lerp(yBase - 34, yBase + 28, k2);
    g.lineTo(tx, ty);
    g.stroke();
    // Arrowhead
    if (k2 > 0.6) {
      g.beginPath();
      g.moveTo(tx, ty); g.lineTo(tx - 20, ty - 14);
      g.moveTo(tx, ty); g.lineTo(tx - 16, ty + 16);
      g.stroke();
    }
    g.fillStyle = 'rgba(14, 20, 19, 0.82)';
    g.fillRect(xMid + 18, yBase + 38, 280 * clamp(k2 * 1.3), 48);
    g.fillStyle = C.titleWhite;
    g.font = '600 30px "IBM Plex Mono"';
    const txt2 = '→ SENAYAN';
    g.fillText(txt2.slice(0, Math.floor(txt2.length * clamp(k2 * 1.25))), xMid + 32, yBase + 62);
  }
  g.restore();
}

function drawEx05Overlay(g, ix, iy, iw, ih, gt) {
  if (gt < T.overlayEx05) return;
  const k = easeOutCubic(span(gt, T.overlayEx05, T.overlayEx05 + 0.85));
  g.save();
  g.strokeStyle = 'rgba(242, 238, 227, 0.94)';
  g.lineWidth = 4.5;
  g.lineCap = 'round';

  const x0 = ix + 60, x1 = ix + iw - 60, yLine = iy + ih * 0.22;
  // Architectural scale rule drawing left to right
  g.beginPath();
  g.moveTo(x0, yLine - 14); g.lineTo(x0, yLine + 14);
  g.moveTo(x0, yLine); g.lineTo(lerp(x0, x1, k), yLine);
  if (k > 0.92) { g.moveTo(x1, yLine - 14); g.lineTo(x1, yLine + 14); }
  // 4 corridor tick marks
  for (let i = 1; i <= 3; i++) {
    const u = i / 4;
    if (k > u) {
      const tx = lerp(x0, x1, u);
      g.moveTo(tx, yLine - 9); g.lineTo(tx, yLine + 9);
    }
  }
  g.stroke();

  // Headline mono readout
  const barW = 540 * clamp(k * 1.2);
  g.fillStyle = 'rgba(14, 20, 19, 0.82)';
  g.fillRect(x0, yLine + 24, barW, 50);
  g.fillStyle = C.titleWhite;
  g.font = '600 31px "IBM Plex Mono"';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  const label = '158 HA · 4 KORIDOR UTAMA';
  g.fillText(label.slice(0, Math.floor(label.length * clamp(k * 1.15))), x0 + 16, yLine + 49);

  if (k > 0.55) {
    const kSub = clamp((k - 0.55) / 0.45);
    g.globalAlpha = kSub;
    g.fillStyle = 'rgba(14, 20, 19, 0.72)';
    g.fillRect(x0, yLine + 80, 720, 36);
    g.fillStyle = '#d8d3c6';
    g.font = '500 20px "IBM Plex Mono"';
    g.fillText('PETAMBURAN · KALI KRUKUT · SUDIRMAN · GATOT SUBROTO', x0 + 14, yLine + 98);
  }
  g.restore();
}

// ---------------------------------------------------------------------------
// Full World Composite at Global Time gt
// ---------------------------------------------------------------------------
function drawWorldAt(ctx, gt, cam, scale) {
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Fill background
  ctx.fillStyle = C.boardDark;
  ctx.fillRect(0, 0, W, H);

  // Camera transform into 4320x7680 board coordinates
  ctx.save();
  ctx.translate(W / 2 + cam.shakeX, H / 2 + cam.shakeY);
  ctx.rotate(cam.rot);
  ctx.scale(cam.z, cam.z);
  ctx.translate(-cam.x, -cam.y);

  // 1. Pre-rendered Static Board + Faded Map Layer
  ctx.drawImage(BOARD_CANVAS, 0, 0, BOARD_W, BOARD_H);

  // 2. Dashed Map Routes (Scene 2 onward, remain permanently on board)
  if (gt >= T.routeHuluToKaret) {
    drawRedString(ctx, MAP_POINTS.map_hulu_krukut, MAP_POINTS.map_karet_tengsin,
      span(gt, T.routeHuluToKaret, T.routeHuluToKaret + 0.85), true, 7);
  }
  if (gt >= T.routeKaretToBenhil) {
    drawRedString(ctx, MAP_POINTS.map_karet_tengsin, MAP_POINTS.map_benhil,
      span(gt, T.routeKaretToBenhil, T.routeKaretToBenhil + 0.90), true, 7);
  }

  // 3. Connecting Red Strings between Exhibits & Map Points (grow on reveal, remain for NETWORK_REVEAL)
  const pEx01 = pinWorldPos(EXHIBITS.ex_01);
  const pEx02 = pinWorldPos(EXHIBITS.ex_02);
  const pEx03 = pinWorldPos(EXHIBITS.ex_03);
  const pEx04 = pinWorldPos(EXHIBITS.ex_04);
  const pEx05 = pinWorldPos(EXHIBITS.ex_05);

  if (gt >= T.dropEx01 + 0.20) {
    drawRedString(ctx, pEx01, MAP_POINTS.map_benhil, span(gt, T.dropEx01 + 0.20, T.dropEx01 + 0.90), false, 5);
  }
  if (gt >= T.dropEx02 + 0.20) {
    drawRedString(ctx, pEx02, MAP_POINTS.map_benhil, span(gt, T.dropEx02 + 0.20, T.dropEx02 + 0.90), false, 5);
  }
  if (gt >= T.stringEx02Senayan) {
    drawRedString(ctx, pEx02, MAP_POINTS.map_senayan, span(gt, T.stringEx02Senayan, T.stringEx02Senayan + 0.70), false, 5);
    drawRedPin(ctx, MAP_POINTS.map_senayan.x, MAP_POINTS.map_senayan.y, span(gt, T.stringEx02Senayan + 0.35, T.stringEx02Senayan + 0.65), 14);
  }
  if (gt >= T.whipToEx03Start) {
    drawRedString(ctx, pEx03, MAP_POINTS.map_benhil, span(gt, T.whipToEx03Start, T.whipToEx03Start + 0.65), false, 5.5);
  }
  if (gt >= T.dropEx04 + 0.15) {
    drawRedString(ctx, pEx04, pEx03, span(gt, T.dropEx04 + 0.15, T.dropEx04 + 0.75), false, 5);
    drawRedString(ctx, pEx04, MAP_POINTS.map_benhil, span(gt, T.dropEx04 + 0.25, T.dropEx04 + 0.95), false, 5);
  }
  if (gt >= T.stringEx05Sudirman) {
    drawRedString(ctx, pEx05, MAP_POINTS.map_sudirman, span(gt, T.stringEx05Sudirman, T.stringEx05Sudirman + 0.65), false, 5);
    drawRedString(ctx, pEx05, MAP_POINTS.map_benhil, span(gt, T.stringEx05Sudirman + 0.12, T.stringEx05Sudirman + 0.80), false, 5);
    drawRedPin(ctx, MAP_POINTS.map_sudirman.x, MAP_POINTS.map_sudirman.y, span(gt, T.stringEx05Sudirman + 0.30, T.stringEx05Sudirman + 0.60), 14);
  }

  // 4. Map Pins & Red Wobble Circle on BENDUNGAN HILIR
  if (gt >= T.pinHulu) drawRedPin(ctx, MAP_POINTS.map_hulu_krukut.x, MAP_POINTS.map_hulu_krukut.y, span(gt, T.pinHulu, T.pinHulu + 0.22), 16);
  if (gt >= T.pinKaret) drawRedPin(ctx, MAP_POINTS.map_karet_tengsin.x, MAP_POINTS.map_karet_tengsin.y, span(gt, T.pinKaret, T.pinKaret + 0.22), 16);
  if (gt >= T.pinBenhil) {
    drawRedPin(ctx, MAP_POINTS.map_benhil.x, MAP_POINTS.map_benhil.y, span(gt, T.pinBenhil, T.pinBenhil + 0.22), 18);
    // Subtle secondary boundary pin at Petamburan once Benhil appears
    drawRedPin(ctx, MAP_POINTS.map_petamburan.x, MAP_POINTS.map_petamburan.y, span(gt, T.pinBenhil + 0.25, T.pinBenhil + 0.55), 12);
  }
  if (gt >= T.circleBenhil) {
    drawWobbleCircle(ctx, MAP_POINTS.map_benhil.x, MAP_POINTS.map_benhil.y - 34, 245, 118,
      span(gt, T.circleBenhil, T.circleBenhil + 12 / FPS), 4.2, 9);
  }

  // 5. All 5 Exhibit Cards (fixed permanent coordinates)
  drawPhotoCard(ctx, EXHIBITS.ex_01, ASSETS.ex_01, gt);
  drawPhotoCard(ctx, EXHIBITS.ex_02, ASSETS.ex_02, gt, (g, ix, iy, iw, ih) => drawEx02Overlay(g, ix, iy, iw, ih, gt));
  drawMemoCard(ctx, EXHIBITS.ex_03, gt);
  drawPhotoCard(ctx, EXHIBITS.ex_04, ASSETS.ex_04, gt);
  drawPhotoCard(ctx, EXHIBITS.ex_05, ASSETS.ex_05, gt, (g, ix, iy, iw, ih) => drawEx05Overlay(g, ix, iy, iw, ih, gt));

  // 6. Diegetic NAME_TAGs (type-on with blinking _ cursor & red leader lines)
  if (gt >= T.pinHulu + 0.12) {
    drawNameTag(ctx, 'KALI KRUKUT · JAKARTA PUSAT', 1940, 2110, MAP_POINTS.map_hulu_krukut.x, MAP_POINTS.map_hulu_krukut.y, T.pinHulu + 0.12, gt, 36);
  }
  if (gt >= T.pinKaret + 0.12) {
    drawNameTag(ctx, 'ERA KOLONIAL · SISTEM BANJIR', 2420, 2905, MAP_POINTS.map_karet_tengsin.x, MAP_POINTS.map_karet_tengsin.y, T.pinKaret + 0.12, gt, 36);
  }
  if (gt >= T.pinBenhil + 0.10) {
    drawNameTag(ctx, 'POSISI HILIR · TANAH ABANG', 2160, 3825, MAP_POINTS.map_benhil.x, MAP_POINTS.map_benhil.y, T.pinBenhil + 0.10, gt, 38);
  }
  if (gt >= T.dropEx01 + 0.18) {
    drawNameTag(ctx, EXHIBITS.ex_01.tag, EXHIBITS.ex_01.x, EXHIBITS.ex_01.y - 515, pEx01.x, pEx01.y, T.dropEx01 + 0.18, gt, 36);
  }
  if (gt >= T.dropEx02 + 0.18) {
    drawNameTag(ctx, EXHIBITS.ex_02.tag, EXHIBITS.ex_02.x, EXHIBITS.ex_02.y - 515, pEx02.x, pEx02.y, T.dropEx02 + 0.18, gt, 36);
  }
  if (gt >= T.dropEx04 + 0.18) {
    drawNameTag(ctx, EXHIBITS.ex_04.tag, EXHIBITS.ex_04.x, EXHIBITS.ex_04.y + 515, EXHIBITS.ex_04.x, EXHIBITS.ex_04.y + 390, T.dropEx04 + 0.18, gt, 36);
  }
  if (gt >= T.dropEx05 + 0.18) {
    drawNameTag(ctx, EXHIBITS.ex_05.tag, EXHIBITS.ex_05.x, EXHIBITS.ex_05.y + 515, EXHIBITS.ex_05.x, EXHIBITS.ex_05.y + 390, T.dropEx05 + 0.18, gt, 36);
  }

  // 7. House Touch #3: THE CLOSING PIN at 52.595s ("Jakarta Pusat")
  if (gt >= T.closingPin) {
    drawRedPin(ctx, MAP_POINTS.map_benhil.x, MAP_POINTS.map_benhil.y,
      span(gt, T.closingPin, T.closingPin + 0.35), 34, true);
  }

  ctx.restore(); // end camera transform
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scene 1: YEAR_CARD Overlay (Dimmed Board, Warm Flash, Rolling Odometer 1960 -> 1966)
// ---------------------------------------------------------------------------
function drawYearCardOverlay(ctx, gt, scale) {
  if (gt >= T.yearFadeEnd) return;
  const fadeOut = 1 - easeInOutSine(span(gt, T.yearFadeStart, T.yearFadeEnd));

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Dim board to 35% (65% dark scrim)
  ctx.fillStyle = `rgba(9, 15, 15, ${0.66 * fadeOut})`;
  ctx.fillRect(0, 0, W, H);

  ctx.globalAlpha = fadeOut;

  // Top mono date: 12 AGUSTUS
  const dateAlpha = easeOutCubic(span(gt, 0.08, 0.42));
  ctx.save();
  ctx.globalAlpha = fadeOut * dateAlpha;
  ctx.fillStyle = C.titleWhite;
  ctx.font = '600 34px "IBM Plex Mono"';
  ctx.letterSpacing = '7px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12 AGUSTUS', W / 2, H * 0.425);
  ctx.letterSpacing = '0px';
  ctx.restore();

  // Thin horizontal rules extending left and right through midpoint of year
  const ruleY = H * 0.505;
  const ruleK = easeOutCubic(span(gt, 0.12, 0.65));
  ctx.strokeStyle = 'rgba(242, 238, 227, 0.58)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 235, ruleY); ctx.lineTo(W / 2 - 235 - 230 * ruleK, ruleY);
  ctx.moveTo(W / 2 + 235, ruleY); ctx.lineTo(W / 2 + 235 + 230 * ruleK, ruleY);
  ctx.stroke();

  // Giant serif rolling odometer year: 1960 -> 1966 (18 frames, clean integer start, last digit settles last)
  const digits = [
    { from: 1, to: 1, delay: 0.00, dur: 0.25 },
    { from: 9, to: 9, delay: 0.00, dur: 0.25 },
    { from: 6, to: 6, delay: 0.00, dur: 0.25 },
    { from: 0, to: 6, delay: 0.05, dur: 0.62 }, // rolls cleanly 1960 -> 1961 -> ... -> 1966
  ];
  const fontSize = 186;
  const digitW = 108;
  const startX = W / 2 - digitW * 1.5;
  const clipH = 210;

  ctx.font = `700 ${fontSize}px "Source Serif 4"`;
  ctx.fillStyle = C.titleWhite;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < 4; i++) {
    const d = digits[i];
    const cx = startX + i * digitW;
    const k = easeOutCubic(span(gt, T.odometerStart + d.delay, T.odometerStart + d.delay + d.dur));
    const val = lerp(d.from, d.to, k);
    const base = Math.floor(val);
    const frac = val - base;

    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - digitW * 0.55, ruleY - clipH / 2, digitW * 1.1, clipH);
    ctx.clip();
    ctx.fillText(String(((base % 10) + 10) % 10), cx, ruleY - frac * fontSize * 1.05 + 6);
    if (frac > 0.001) {
      ctx.fillText(String((((base + 1) % 10) + 10) % 10), cx, ruleY + (1 - frac) * fontSize * 1.05 + 6);
    }
    ctx.restore();
  }

  // Subtle archive context micro-line below
  const subAlpha = easeOutCubic(span(gt, 0.60, 1.10));
  ctx.globalAlpha = fadeOut * subAlpha * 0.72;
  ctx.fillStyle = C.mapLabel;
  ctx.font = '600 24px "IBM Plex Mono"';
  ctx.letterSpacing = '4px';
  ctx.fillText('TANAH ABANG · JAKARTA PUSAT', W / 2, H * 0.590);
  ctx.letterSpacing = '0px';

  // Warm exposure flash on cut-in (+40% decaying over 12 frames = 0.40s)
  if (gt < 0.42) {
    const fk = Math.pow(1 - span(gt, 0, 0.42), 2);
    ctx.globalAlpha = fk * 0.48;
    ctx.fillStyle = '#f5e7cb';
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scene 3: VINTAGE_2D_INSERT (Sepia Schematic + Silhouette) & INTERTITLE
// ---------------------------------------------------------------------------
function drawVintageSepiaWorld(ctx, gt, scale) {
  const f = Math.round(gt * FPS);
  // Gate weave ±2px & analog flicker ±6%
  const weaveX = (hash2(f, 1.9) - 0.5) * 4.0;
  const weaveY = (hash2(f, 3.7) - 0.5) * 4.0;
  const flicker = 1 + (hash2(f, 8.3) - 0.5) * 0.12;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = '#090807';
  ctx.fillRect(0, 0, W, H);

  // Rounded-corner projector gate clip
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(38 + weaveX, 68 + weaveY, W - 76, H - 136, 48);
  ctx.clip();

  // Aged sepia parchment radial gradient
  const bg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, H * 0.62);
  bg.addColorStop(0, C.sepiaStart);
  bg.addColorStop(0.68, C.sepiaEnd);
  bg.addColorStop(1, '#3d3324');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Sepia blotches
  for (let i = 0; i < 18; i++) {
    const bx = hash2(i, 21.1) * W, by = hash2(i, 22.3) * H, br = 90 + hash2(i, 23.7) * 260;
    const gr = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    gr.addColorStop(0, 'rgba(65, 48, 28, 0.18)');
    gr.addColorStop(1, 'rgba(65, 48, 28, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(bx - br, by - br, br * 2, br * 2);
  }

  // Slide transition between Part A (Schematic River/Dam Map) and Part B (Silhouette Embankment Re-enactment)
  const slideK = easeInOutCubic(span(gt, T.sepiaSlideStart, T.sepiaSlideEnd));

  // PART A: Sepia Schematic Map of Kali Krukut & Flood-Control Dam
  if (slideK < 1) {
    ctx.save();
    ctx.translate(-W * slideK + weaveX, weaveY);

    // Header
    ctx.fillStyle = C.sepiaInk;
    ctx.font = '700 54px "Source Serif 4"';
    ctx.textAlign = 'center';
    ctx.fillText('SKEMA ALIRAN KALI KRUKUT', W / 2, 240);
    ctx.font = '600 26px "IBM Plex Mono"';
    ctx.letterSpacing = '4px';
    ctx.fillText('HULU → HILIR · ERA HINDIA BELANDA', W / 2, 300);
    ctx.letterSpacing = '0px';

    // Flat schematic hills/contours (minimalist 2D triangles)
    ctx.fillStyle = '#9a8b6c';
    ctx.strokeStyle = C.sepiaInk;
    ctx.lineWidth = 3;
    const hills = [[210, 560, 120, 75], [320, 580, 95, 60], [820, 640, 130, 82], [230, 1280, 140, 88]];
    for (const [hx, hy, hw, hh] of hills) {
      ctx.beginPath(); ctx.moveTo(hx - hw, hy); ctx.lineTo(hx, hy - hh); ctx.lineTo(hx + hw, hy); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Organic sepia river channel flowing north -> south
    ctx.strokeStyle = '#5c4e38';
    ctx.lineWidth = 38;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(460, 410);
    ctx.bezierCurveTo(440, 680, 690, 820, 640, 1040);
    ctx.bezierCurveTo(590, 1240, 420, 1360, 490, 1620);
    ctx.stroke();

    // Dam / Sluice Gate block across lower (hilir) channel
    ctx.fillStyle = C.sepiaInk;
    ctx.fillRect(465, 1110, 225, 34);
    ctx.fillStyle = '#b4a482';
    ctx.fillRect(495, 1118, 34, 18);
    ctx.fillRect(560, 1118, 34, 18);
    ctx.fillRect(625, 1118, 34, 18);

    // Animated red dashed flow route + chevron
    const routeK = easeInOutSine(span(gt, T.iris1OpenStart + 0.25, T.iris1OpenStart + 1.45));
    drawRedString(ctx, { x: 460, y: 450 }, { x: 580, y: 1125 }, routeK, true, 7);

    // Red wobble circle around dam sluice
    if (gt >= T.iris1OpenStart + 0.95) {
      drawWobbleCircle(ctx, 578, 1127, 165, 86, span(gt, T.iris1OpenStart + 0.95, T.iris1OpenStart + 1.45), 9, 6);
    }

    // Red mono callout label
    ctx.fillStyle = C.red;
    ctx.font = '700 32px "IBM Plex Mono"';
    ctx.letterSpacing = '3px';
    ctx.fillText('BENDUNGAN PENGENDALI BANJIR', W / 2, 1340);
    ctx.fillStyle = C.sepiaInk;
    ctx.font = '600 24px "IBM Plex Mono"';
    ctx.fillText('SISI HILIR · TANAH ABANG', W / 2, 1392);
    ctx.letterSpacing = '0px';
    ctx.restore();
  }

  // PART B: Sepia Dusk Silhouette Re-enactment (Colonial Embankment & Two Minimal Silhouetted Figures)
  if (slideK > 0) {
    ctx.save();
    ctx.translate(W * (1 - slideK) + weaveX, weaveY);

    // Dusk sepia sky gradient (warm contrast so dam arches & figures read cleanly)
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#3e3528');
    sky.addColorStop(0.48, '#7d6c51');
    sky.addColorStop(0.72, '#baa784');
    sky.addColorStop(1, '#2a2218');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Distant colonial Batavia rooftops & palm silhouettes
    ctx.fillStyle = '#2d261c';
    ctx.beginPath();
    ctx.moveTo(0, 1180); ctx.lineTo(140, 1100); ctx.lineTo(290, 1180);
    ctx.lineTo(390, 1110); ctx.lineTo(540, 1110); ctx.lineTo(540, 1180);
    ctx.lineTo(740, 1080); ctx.lineTo(920, 1160); ctx.lineTo(1080, 1120);
    ctx.lineTo(1080, 1350); ctx.lineTo(0, 1350); ctx.closePath();
    ctx.fill();

    // Colonial Flood-Control Dam / Sluice Masonry Structure (Hero Silhouette)
    ctx.fillStyle = '#120f0b';
    ctx.fillRect(80, 960, 920, 380);
    // Three arched floodgate bays with glowing water light behind
    const waveShift = (Math.floor(gt * 6) % 2) * 10;
    for (let i = 0; i < 3; i++) {
      const bx = 175 + i * 265;
      ctx.fillStyle = '#8b7a5b';
      ctx.beginPath();
      ctx.arc(bx + 100, 1105, 86, Math.PI, 0);
      ctx.lineTo(bx + 186, 1310); ctx.lineTo(bx + 14, 1310); ctx.closePath();
      ctx.fill();
      // Vertical steel sluice gate bars
      ctx.strokeStyle = '#120f0b';
      ctx.lineWidth = 6;
      for (let b = 34; b <= 166; b += 33) {
        ctx.beginPath(); ctx.moveTo(bx + b, 1020); ctx.lineTo(bx + b, 1290); ctx.stroke();
      }
      // 2-pose stylized flowing water ripples at base
      ctx.strokeStyle = '#cfc2a0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 10 + waveShift, 1270); ctx.quadraticCurveTo(bx + 100, 1255, bx + 190 - waveShift, 1272);
      ctx.moveTo(bx + 20 - waveShift, 1295); ctx.quadraticCurveTo(bx + 100, 1280, bx + 180 + waveShift, 1295);
      ctx.stroke();
    }

    // Foreground dark embankment ledge
    ctx.fillStyle = '#0d0b08';
    ctx.fillRect(0, 1320, W, 600);

    // Two minimal silhouetted figures (circle head + rectangle torso/legs, 2-pose arm raise)
    const armPose = Math.floor((gt - T.sepiaSlideStart) * 2.2) % 2;
    const drawFigure = (fx, fy, sc, pointing) => {
      ctx.save();
      ctx.translate(fx, fy); ctx.scale(sc, sc);
      ctx.fillStyle = '#090806';
      ctx.beginPath(); ctx.arc(0, -148, 22, 0, TAU); ctx.fill();
      ctx.fillRect(-24, -120, 48, 86); // torso
      ctx.fillRect(-20, -34, 15, 72);  // leg L
      ctx.fillRect(5, -34, 15, 72);    // leg R
      // Arm (2-pose limited animation)
      ctx.strokeStyle = '#090806'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      if (pointing) {
        const ang = armPose === 0 ? -0.55 : -0.95;
        ctx.moveTo(20, -106); ctx.lineTo(20 + Math.cos(ang) * 76, -106 + Math.sin(ang) * 76);
      } else {
        ctx.moveTo(-20, -106); ctx.lineTo(-34, -46);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawFigure(285, 1460, 1.15, true);
    drawFigure(400, 1475, 1.05, false);

    // Red documentary callout tag on dark silhouette
    ctx.fillStyle = 'rgba(13, 12, 11, 0.88)';
    ctx.fillRect(150, 740, 780, 74);
    ctx.fillStyle = C.red;
    ctx.font = '700 32px "IBM Plex Mono"';
    ctx.letterSpacing = '4px';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BENDUNGAN HILIR · KALI KRUKUT', W / 2, 777);
    ctx.letterSpacing = '0px';

    ctx.restore();
  }

  // Flicker modulation
  if (flicker < 1) {
    ctx.fillStyle = `rgba(0, 0, 0, ${(1 - flicker) * 0.9})`;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = `rgba(255, 240, 210, ${(flicker - 1) * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Analog vertical film scratches & dust specks
  const scratchX = W * (0.76 + (hash2(f, 5.1) - 0.5) * 0.03);
  ctx.strokeStyle = 'rgba(240, 230, 205, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(scratchX, 0); ctx.lineTo(scratchX, H); ctx.stroke();
  if (hash2(f, 9.4) > 0.45) {
    const sx2 = W * (0.22 + hash2(f, 9.7) * 0.06);
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.35)';
    ctx.beginPath(); ctx.moveTo(sx2, 0); ctx.lineTo(sx2, H); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(240, 230, 205, 0.35)' : 'rgba(20, 16, 12, 0.48)';
    ctx.beginPath();
    ctx.arc(hash2(f * 7 + i, 1.3) * W, hash2(f * 7 + i, 2.9) * H, 1.5 + hash2(i, f) * 2.5, 0, TAU);
    ctx.fill();
  }

  // Projector gate vignette
  const pVig = ctx.createRadialGradient(W / 2, H / 2, 340, W / 2, H / 2, H * 0.62);
  pVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  pVig.addColorStop(1, 'rgba(10, 8, 6, 0.72)');
  ctx.fillStyle = pVig;
  ctx.fillRect(0, 0, W, H);

  ctx.restore();
  ctx.restore();
}

function drawIntertitleCard(ctx, gt, scale) {
  const f = Math.round(gt * FPS);
  const dt = gt - T.intertitleStart;
  const fadeIn = easeOutCubic(span(dt, 0, 0.25));
  const flicker = (hash2(f, 12.1) - 0.5) * 0.06;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Near-black intertitle background
  ctx.fillStyle = C.intertitleBg;
  ctx.fillRect(0, 0, W, H);

  ctx.globalAlpha = fadeIn;

  // Double thin cream border (outer 1.5px + 14px gap + inner 1.5px)
  const pad = 74, gap = 14;
  ctx.strokeStyle = 'rgba(218, 208, 186, 0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad + 60, W - pad * 2, H - (pad + 60) * 2);
  ctx.strokeRect(pad + gap, pad + 60 + gap, W - (pad + gap) * 2, H - (pad + 60 + gap) * 2);

  // 4 flat crimson dots at inner corners
  const corners = [
    [pad + gap, pad + 60 + gap],
    [W - pad - gap, pad + 60 + gap],
    [pad + gap, H - pad - 60 - gap],
    [W - pad - gap, H - pad - 60 - gap],
  ];
  ctx.fillStyle = C.red;
  for (const [cx, cy] of corners) {
    ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, TAU); ctx.fill();
  }

  // Headline serif: Era 1950-an.
  ctx.fillStyle = C.titleWhite;
  ctx.font = '700 84px "Source Serif 4"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Era 1950-an.', W / 2, H * 0.435);

  // Short centered crimson divider bar
  const barK = easeOutCubic(span(dt, 0.12, 0.50));
  ctx.fillStyle = C.red;
  ctx.fillRect(W / 2 - 110 * barK, H * 0.482, 220 * barK, 4);

  // Mono subline: PEJOMPONGAN — JAKARTA PUSAT
  ctx.fillStyle = '#dcd4c0';
  ctx.font = '600 28px "IBM Plex Mono"';
  ctx.letterSpacing = '4px';
  ctx.fillText('PEJOMPONGAN — JAKARTA PUSAT', W / 2, H * 0.526);
  ctx.letterSpacing = '0px';

  // Serif body line: Sebelum nama Benhil resmi berdiri.
  ctx.fillStyle = '#e8e0ce';
  ctx.font = '400 44px "Source Serif 4"';
  ctx.fillText('Sebelum nama Benhil resmi berdiri.', W / 2, H * 0.585);

  // Vertical film scratch & flicker
  const sx = W * (0.79 + (hash2(f, 3.3) - 0.5) * 0.02);
  ctx.strokeStyle = 'rgba(235, 225, 205, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();

  if (flicker !== 0) {
    ctx.fillStyle = flicker > 0 ? `rgba(255,248,230,${flicker})` : `rgba(0,0,0,${-flicker})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// Circular Iris Wipe Mask (closes to black or opens from black over 14 frames)
function applyIrisMask(ctx, openness, scale) {
  if (openness >= 1) return;
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const maxR = Math.hypot(W / 2, H / 2) + 40;
  const r = Math.max(0, maxR * easeInOutSine(openness));
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  if (r > 0.5) ctx.arc(W / 2, H / 2, r, 0, TAU, true);
  ctx.fill('evenodd');
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scene 8: THESIS + TITLE_GLITCH + FADE TO BLACK
// ---------------------------------------------------------------------------
function drawThesisAndTitle(ctx, gt, scale) {
  if (gt < T.thesisStart) return;
  const f = Math.round(gt * FPS);

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  if (gt < T.titleGlitchStart) {
    // THESIS PHASE: board dims to 30%
    const dimK = easeOutCubic(span(gt, T.thesisStart, T.thesisStart + 0.35));
    ctx.fillStyle = `rgba(7, 11, 11, ${0.72 * dimK})`;
    ctx.fillRect(0, 0, W, H);

    // Struck-through mono line: BENDUNGANNYA HILANG.
    const monoAlpha = easeOutCubic(span(gt, T.thesisStart + 0.10, T.thesisStart + 0.45));
    ctx.save();
    ctx.globalAlpha = monoAlpha;
    ctx.fillStyle = C.tagText;
    ctx.font = '600 40px "IBM Plex Mono"';
    ctx.letterSpacing = '4px';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const strikeY = H * 0.405;
    ctx.fillText('BENDUNGANNYA HILANG.', W / 2, strikeY);
    ctx.letterSpacing = '0px';

    // Crimson marker strike-through (6 frames = 0.20s at 54.752s)
    if (gt >= T.thesisStrike) {
      const sk = easeOutCubic(span(gt, T.thesisStrike, T.thesisStrike + 6 / FPS));
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      const x1 = W / 2 - 295, x2 = W / 2 + 295;
      ctx.beginPath();
      ctx.moveTo(x1, strikeY + 4);
      ctx.lineTo(lerp(x1, x2, sk), strikeY - 4);
      ctx.stroke();
    }
    ctx.restore();

    // Giant Serif Conclusion word-by-word: SEJARAHNYA / TERCATAT + red full stop "."
    ctx.font = '700 104px "Source Serif 4"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (gt >= T.thesisWord1) {
      const k1 = easeOutCubic(span(gt, T.thesisWord1, T.thesisWord1 + 0.28));
      ctx.save();
      ctx.globalAlpha = k1;
      ctx.fillStyle = C.titleWhite;
      ctx.fillText('SEJARAHNYA', W / 2, H * 0.505 + lerp(22, 0, k1));
      ctx.restore();
    }

    if (gt >= T.thesisWord2) {
      const k2 = easeOutCubic(span(gt, T.thesisWord2, T.thesisWord2 + 0.28));
      ctx.save();
      ctx.globalAlpha = k2;
      ctx.fillStyle = C.titleWhite;
      const y2 = H * 0.578 + lerp(22, 0, k2);
      const wWord = ctx.measureText('TERCATAT').width;
      const wDot = ctx.measureText('.').width;
      const baseX = W / 2 - wDot * 0.35;
      ctx.fillText('TERCATAT', baseX, y2);

      // Red full stop "." slams as final thesis beat at 57.348s
      if (gt >= T.thesisRedDot) {
        const kd = easeOutCubic(span(gt, T.thesisRedDot, T.thesisRedDot + 4 / FPS));
        ctx.save();
        ctx.translate(baseX + wWord / 2 + wDot * 0.42, y2);
        ctx.scale(lerp(1.5, 1.0, kd), lerp(1.5, 1.0, kd));
        ctx.fillStyle = C.red;
        ctx.fillText('.', 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
  } else {
    // TITLE_GLITCH PHASE (57.798s - 60.500s)
    // Heavy dark scrim keeping evidence board faintly visible (~14%)
    ctx.fillStyle = 'rgba(6, 9, 9, 0.86)';
    ctx.fillRect(0, 0, W, H);

    const glitching = gt < T.titleGlitchEnd;
    const holdPush = 1 + 0.024 * easeInOutSine(span(gt, T.titleGlitchEnd, T.fadeBlackEnd));

    const drawTitleContent = (ox = 0, oy = 0, colorOverride = null) => {
      ctx.save();
      ctx.translate(W / 2 + ox, H / 2 + oy);
      ctx.scale(holdPush, holdPush);
      ctx.translate(-W / 2, -H / 2);

      // Matte Crimson Bold Serif Title: BENDUNGAN / HILIR
      ctx.fillStyle = colorOverride || C.red;
      ctx.font = '700 120px "Source Serif 4"';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BENDUNGAN', W / 2, H * 0.445);
      ctx.fillText('HILIR', W / 2, H * 0.525);

      if (!colorOverride) {
        // Mono subline: ARSIP JAKPUS #01 · KANTAH JAKARTA PUSAT
        ctx.fillStyle = C.tagText;
        ctx.font = '600 28px "IBM Plex Mono"';
        ctx.letterSpacing = '3.5px';
        ctx.fillText('ARSIP JAKPUS #01 · KANTAH JAKARTA PUSAT', W / 2, H * 0.602);

        // Faint meta line
        ctx.fillStyle = C.mapLabel;
        ctx.font = '500 22px "IBM Plex Mono"';
        ctx.letterSpacing = '3px';
        ctx.fillText('12 AGUSTUS 1966 · 158 HEKTARE', W / 2, H * 0.642);
        ctx.letterSpacing = '0px';
      }
      ctx.restore();
    };

    if (glitching) {
      // 5-frame digital glitch: RGB split ±12px, 8 horizontal slice shifts, white noise burst
      ctx.save();
      ctx.globalAlpha = 0.72;
      drawTitleContent(-13, 2, '#e22a34');
      drawTitleContent(13, -2, '#62c2bc');
      ctx.restore();

      // 8 horizontal displaced slices
      for (let s = 0; s < 8; s++) {
        const sy = Math.floor(hash2(f, s * 3.1) * H * 0.7 + H * 0.15);
        const sh = 16 + Math.floor(hash2(f, s * 5.7) * 58);
        const shiftX = (hash2(f, s * 7.3) - 0.5) * 90;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, sy, W, sh); ctx.clip();
        drawTitleContent(shiftX, 0);
        ctx.restore();
      }
      // White noise horizontal scanline bursts
      for (let n = 0; n < 24; n++) {
        ctx.fillStyle = `rgba(242, 238, 227, ${0.15 + hash2(f, n * 2.1) * 0.42})`;
        ctx.fillRect(hash2(f, n * 4.3) * W * 0.6, hash2(f, n * 6.7) * H, 120 + hash2(f, n) * 480, 3 + hash2(n, f) * 5);
      }
    } else {
      drawTitleContent(0, 0);
    }

    // Smooth 18-frame Fade to Black (59.900s - 60.500s)
    if (gt >= T.fadeBlackStart) {
      const fk = easeInOutSine(span(gt, T.fadeBlackStart, T.fadeBlackEnd));
      ctx.fillStyle = `rgba(0, 0, 0, ${fk})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 1-of-1 House Film Treatment (Desk Lamp, Sweeping Shadow Band, Vignette, Grain, Flicker, Edge CA)
// ---------------------------------------------------------------------------
function drawFilmTreatment(ctx, gt, scale) {
  const f = Math.round(gt * FPS);
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // 1. House Touch #1: Drifting warm-white "desk lamp" light pool (+22% brightness)
  const lampX = W * (0.50 + 0.08 * Math.sin(gt * 0.31));
  const lampY = H * (0.46 + 0.07 * Math.cos(gt * 0.23));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const lamp = ctx.createRadialGradient(lampX, lampY, 60, lampX, lampY, H * 0.54);
  lamp.addColorStop(0, 'rgba(255, 244, 222, 0.17)');
  lamp.addColorStop(0.5, 'rgba(240, 228, 200, 0.06)');
  lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 2. Sweeping shadow band (8s cycle, 15% darkening — FREEZES on House Touch #3 Closing Pin at 52.595s!)
  const bandT = Math.min(gt, T.closingPin);
  const bandPhase = (bandT % 8) / 8;
  const bandY = lerp(-480, H + 480, bandPhase);
  ctx.save();
  ctx.translate(W / 2, bandY);
  ctx.rotate(-0.18);
  const bandGrad = ctx.createLinearGradient(0, -240, 0, 240);
  bandGrad.addColorStop(0, 'rgba(4, 8, 8, 0)');
  bandGrad.addColorStop(0.5, 'rgba(4, 8, 8, 0.16)');
  bandGrad.addColorStop(1, 'rgba(4, 8, 8, 0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(-W, -240, W * 2, 480);
  ctx.restore();

  // 3. Heavy elliptical vignette (-55% edges -> deep corners)
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, H * 0.64);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.62, 'rgba(4, 9, 9, 0.34)');
  vig.addColorStop(1, 'rgba(2, 5, 5, 0.82)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 4. Subtle edge chromatic aberration (1px crimson/teal optical rim)
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#c8202a'; ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);
  ctx.strokeStyle = '#5f8a86'; ctx.lineWidth = 3;
  ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.restore();

  // 5. Gentle exposure flicker (±2%)
  const flick = (hash2(f, 41.7) - 0.5) * 0.04;
  if (flick > 0) {
    ctx.fillStyle = `rgba(255, 248, 232, ${flick})`;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = `rgba(0, 0, 0, ${-flick})`;
    ctx.fillRect(0, 0, W, H);
  }

  // 6. Animated deterministic film grain (5% strength)
  if (GRAIN_CANVAS) {
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.globalCompositeOperation = 'overlay';
    const ox = -Math.floor(hash2(f, 71.3) * 256);
    const oy = -Math.floor(hash2(f, 89.1) * 256);
    for (let x = ox; x < W; x += 256) {
      for (let y = oy; y < H; y += 256) {
        ctx.drawImage(GRAIN_CANVAS, x, y);
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Master Frame Renderer (Pure Function of Global Time gt)
// ---------------------------------------------------------------------------
let SUB_CANVAS = null;

export function renderGlobalFrame(ctx, gt, scale) {
  const inSepia = gt >= T.iris1OpenStart && gt < T.intertitleStart;
  const inIntertitle = gt >= T.intertitleStart && gt < T.iris2CloseEnd;

  if (inSepia) {
    drawVintageSepiaWorld(ctx, gt, scale);
    if (gt < T.iris1OpenEnd) {
      applyIrisMask(ctx, span(gt, T.iris1OpenStart, T.iris1OpenEnd), scale);
    }
    return;
  }

  if (inIntertitle) {
    drawIntertitleCard(ctx, gt, scale);
    if (gt > T.iris2CloseStart) {
      applyIrisMask(ctx, 1 - span(gt, T.iris2CloseStart, T.iris2CloseEnd), scale);
    }
    return;
  }

  // Evidence Board World — with 6-subframe directional motion blur during whip-pans
  if (isWhipPan(gt)) {
    const pw = Math.round(W * scale), ph = Math.round(H * scale);
    if (!SUB_CANVAS || SUB_CANVAS.width !== pw || SUB_CANVAS.height !== ph) {
      SUB_CANVAS = Object.assign(document.createElement('canvas'), { width: pw, height: ph });
    }
    const sg = SUB_CANVAS.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = C.boardDark;
    ctx.fillRect(0, 0, pw, ph);

    const SAMPLES = 6;
    const shutter = 0.6 / FPS;
    for (let i = 0; i < SAMPLES; i++) {
      const st = Math.max(0, gt - shutter * (i / (SAMPLES - 1)));
      const cam = getCamera(st);
      drawWorldAt(sg, st, cam, scale);
      ctx.globalAlpha = 1 / (i + 1);
      ctx.drawImage(SUB_CANVAS, 0, 0);
    }
    ctx.globalAlpha = 1;
  } else {
    const cam = getCamera(gt);
    drawWorldAt(ctx, gt, cam, scale);
  }

  // Scene-specific overlays over the board
  if (gt < T.yearFadeEnd) drawYearCardOverlay(ctx, gt, scale);
  if (gt >= T.thesisStart) drawThesisAndTitle(ctx, gt, scale);

  // Apply continuous documentary film treatment (except during pure-black tail)
  if (gt < T.fadeBlackEnd - 0.02) {
    drawFilmTreatment(ctx, gt, scale);
    // Re-apply pure black fade on top of film treatment so last frames hit true #000
    if (gt >= T.fadeBlackStart) {
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = `rgba(0, 0, 0, ${easeInOutSine(span(gt, T.fadeBlackStart, T.fadeBlackEnd))})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // Iris masks bordering Scene 3
  if (gt >= T.iris1CloseStart && gt <= T.iris1CloseEnd) {
    applyIrisMask(ctx, 1 - span(gt, T.iris1CloseStart, T.iris1CloseEnd), scale);
  }
  if (gt >= T.iris2OpenStart && gt <= T.iris2OpenEnd) {
    applyIrisMask(ctx, span(gt, T.iris2OpenStart, T.iris2OpenEnd), scale);
  }
}

// ---------------------------------------------------------------------------
// Motlab Scene Page Bootstrap Helper (Contract: #c, renderAt, TOTAL, ready, EVENTS)
// ---------------------------------------------------------------------------
export function mountScene(sceneIndex, sceneEvents = []) {
  const meta = SCENE_FRAMES[sceneIndex];
  const sceneStartSec = meta.startFrame / FPS;
  const totalSec = meta.frames / FPS;

  const params = new URLSearchParams(location.search);
  const scale = parseFloat(params.get('scale') || '1');
  const cv = document.querySelector('#c');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  cv.width = Math.round(W * scale);
  cv.height = Math.round(H * scale);

  window.TOTAL = totalSec;
  window.EVENTS = sceneEvents.map(ev => ({ name: ev.name, t: Number((ev.gt - sceneStartSec).toFixed(3)) }));
  window.renderAt = function renderAt(t) {
    const clampedT = clamp(t, 0, totalSec);
    renderGlobalFrame(ctx, sceneStartSec + clampedT, scale);
  };

  window.ready = initEvidenceBoard().then(() => {
    if (params.has('t') || window.top !== window) {
      window.renderAt(parseFloat(params.get('t') || '0'));
    } else {
      const startMs = performance.now();
      (function loop(now) {
        window.renderAt(((now - startMs) / 1000) % totalSec);
        requestAnimationFrame(loop);
      })(startMs);
    }
    return true;
  });
}
