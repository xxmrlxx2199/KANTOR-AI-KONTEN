import type { AgentDesk, AgentStatus } from '../types/office';

export const OFFICE_WIDTH = 480;
export const OFFICE_HEIGHT = 280;

export interface DeskHitbox {
  agentId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  centerX: number;
  centerY: number;
}

const DESK_POSITIONS: { x: number; y: number }[] = [
  { x: 92, y: 108 },  // Meja 1: Web Command Center Humas
  { x: 240, y: 108 }, // Meja 2: Jarvis AI
  { x: 388, y: 108 }, // Meja 3: Extension Repost Humas
  { x: 156, y: 208 }, // Meja 4: VR Project
  { x: 324, y: 208 }, // Meja 5: Tools On Off Skill
];

export function getDeskHitboxes(agents: AgentDesk[]): DeskHitbox[] {
  return agents.map((agent, idx) => {
    const pos = DESK_POSITIONS[idx] ?? { x: 92 + idx * 90, y: 150 };
    const w = 114;
    const h = 78;
    return {
      agentId: agent.id,
      x: pos.x - w / 2,
      y: pos.y - 40,
      w,
      h,
      centerX: pos.x,
      centerY: pos.y,
    };
  });
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPlant(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  // Terracotta pot
  px(ctx, x - 5, y, 10, 8, '#b45309');
  px(ctx, x - 6, y - 2, 12, 3, '#d97706');
  px(ctx, x - 4, y + 2, 8, 2, '#92400e');

  // Swaying leaves
  const sway = Math.floor(tick / 40) % 2 === 0 ? 0 : 1;
  px(ctx, x - 2, y - 10, 4, 8, '#15803d');
  px(ctx, x - 7 + sway, y - 8, 5, 4, '#22c55e');
  px(ctx, x + 2 + sway, y - 9, 5, 4, '#16a34a');
  px(ctx, x - 5 - sway, y - 13, 4, 4, '#4ade80');
  px(ctx, x + 1, y - 14, 4, 4, '#22c55e');
}

function drawWindow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tick: number) {
  // Window frame
  px(ctx, x - 2, y - 2, w + 4, h + 4, '#334155');
  px(ctx, x, y, w, h, '#0f172a');

  // Twilight sky gradient bands
  px(ctx, x, y, w, 8, '#1e1b4b');
  px(ctx, x, y + 8, w, 8, '#312e81');
  px(ctx, x, y + 16, w, h - 16, '#1e293b');

  // Stars
  const twinkle = Math.floor(tick / 30) % 2 === 0;
  px(ctx, x + 8, y + 4, 1, 1, twinkle ? '#fef08a' : '#94a3b8');
  px(ctx, x + 28, y + 6, 1, 1, '#e2e8f0');
  px(ctx, x + 48, y + 3, 1, 1, twinkle ? '#94a3b8' : '#fef08a');

  // City silhouette
  px(ctx, x + 4, y + 14, 10, h - 14, '#0f172a');
  px(ctx, x + 16, y + 10, 12, h - 10, '#111827');
  px(ctx, x + 32, y + 16, 14, h - 16, '#0f172a');
  px(ctx, x + 48, y + 12, 12, h - 12, '#111827');

  // Lit building windows
  px(ctx, x + 6, y + 17, 2, 2, '#facc15');
  px(ctx, x + 19, y + 13, 2, 2, '#38bdf8');
  px(ctx, x + 23, y + 18, 2, 2, '#facc15');
  px(ctx, x + 36, y + 20, 2, 2, '#38bdf8');
  px(ctx, x + 52, y + 16, 2, 2, '#facc15');

  // Mullion / window divider
  px(ctx, x + w / 2 - 1, y, 2, h, '#475569');
  px(ctx, x, y + h / 2, w, 2, '#475569');
}

function drawOfficeEnvironment(ctx: CanvasRenderingContext2D, tick: number) {
  // Top Wall
  px(ctx, 0, 0, OFFICE_WIDTH, 46, '#1e293b');
  px(ctx, 0, 44, OFFICE_WIDTH, 4, '#334155');
  px(ctx, 0, 48, OFFICE_WIDTH, 2, '#0f172a');

  // Subtle wall paneling
  for (let wx = 0; wx < OFFICE_WIDTH; wx += 32) {
    px(ctx, wx, 0, 1, 44, '#263348');
  }

  // Floor base
  px(ctx, 0, 50, OFFICE_WIDTH, OFFICE_HEIGHT - 50, '#181c28');

  // Pixel floor tiles (subtle dark warm slate/wood grid)
  const tileSize = 16;
  for (let ty = 50; ty < OFFICE_HEIGHT; ty += tileSize) {
    for (let tx = 0; tx < OFFICE_WIDTH; tx += tileSize) {
      const isAlt = ((tx / tileSize) + Math.floor(ty / tileSize)) % 2 === 0;
      px(ctx, tx, ty, tileSize - 1, tileSize - 1, isAlt ? '#1f2433' : '#1b202e');
    }
  }

  // Windows
  drawWindow(ctx, 22, 10, 64, 26, tick);
  drawWindow(ctx, 394, 10, 64, 26, tick);

  // Center Whiteboard ("KANTOR AI HQ")
  px(ctx, 174, 7, 132, 32, '#475569');
  px(ctx, 176, 9, 128, 28, '#e2e8f0');
  px(ctx, 176, 35, 128, 2, '#94a3b8');
  // Whiteboard sticky notes & mini chart
  px(ctx, 182, 13, 10, 8, '#fde047');
  px(ctx, 195, 13, 10, 8, '#67e8f9');
  px(ctx, 208, 13, 10, 8, '#fca5a5');
  px(ctx, 274, 24, 4, 8, '#3b82f6');
  px(ctx, 280, 20, 4, 12, '#10b981');
  px(ctx, 286, 16, 4, 16, '#8b5cf6');
  px(ctx, 292, 22, 4, 10, '#f97316');

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KANTOR AI HQ', 246, 22);
  ctx.fillStyle = '#475569';
  ctx.font = '6px monospace';
  ctx.fillText('5 DIVISI AKTIF', 246, 31);

  // Coffee machine station (left of whiteboard)
  px(ctx, 114, 24, 18, 22, '#334155');
  px(ctx, 116, 26, 14, 10, '#475569');
  px(ctx, 118, 28, 10, 6, '#0f172a');
  px(ctx, 121, 37, 4, 5, '#f8fafc'); // mug
  if (Math.floor(tick / 20) % 2 === 0) {
    px(ctx, 122, 34, 1, 2, '#94a3b8'); // steam
  }

  // Server rack (right of whiteboard)
  px(ctx, 346, 14, 20, 32, '#0f172a');
  px(ctx, 348, 16, 16, 28, '#1e293b');
  for (let sy = 18; sy <= 38; sy += 6) {
    px(ctx, 350, sy, 12, 4, '#334155');
    const blink = ((Math.floor(tick / 15) + sy) % 3) === 0;
    px(ctx, 351, sy + 1, 2, 2, blink ? '#22c55e' : '#38bdf8');
    px(ctx, 355, sy + 1, 2, 2, sy === 30 && blink ? '#f59e0b' : '#475569');
  }

  // Plants
  drawPlant(ctx, 148, 42, tick);
  drawPlant(ctx, 328, 42, tick);
  drawPlant(ctx, 18, 256, tick);
  drawPlant(ctx, 462, 256, tick);
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  tick: number
) {
  const bob = Math.floor(tick / 18) % 2 === 0 ? 0 : -2;
  const by = y + bob;
  const label = text.length > 14 ? `${text.slice(0, 13)}…` : text;
  const bw = Math.max(30, label.length * 5 + 12);
  const bx = Math.round(x - bw / 2);

  // Drop shadow
  px(ctx, bx + 1, by + 1, bw, 15, 'rgba(0,0,0,0.45)');
  // Bubble outline & fill
  px(ctx, bx, by, bw, 15, '#f59e0b');
  px(ctx, bx + 1, by + 1, bw - 2, 13, '#fffbeb');
  // Tail
  px(ctx, x - 2, by + 14, 4, 3, '#f59e0b');
  px(ctx, x - 1, by + 14, 2, 2, '#fffbeb');

  ctx.fillStyle = '#92400e';
  ctx.font = 'bold 6px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, by + 10);
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  agent: AgentDesk,
  tick: number
) {
  const { shirt, shirtShadow, hair, skin } = agent.palette;
  const status: AgentStatus = agent.status;

  // Animation offsets
  const idleBob = status === 'idle' && Math.floor(tick / 35) % 2 === 0 ? 0 : 1;
  const alertJump = status === 'alert' && Math.floor(tick / 12) % 2 === 0 ? -2 : 0;
  const codingLean = status === 'coding' ? (Math.floor(tick / 8) % 2 === 0 ? 0 : 1) : 0;
  const offsetY = status === 'alert' ? alertJump : status === 'idle' ? idleBob : 0;

  // Chair back behind character
  px(ctx, cx - 8, cy - 12, 16, 14, '#334155');
  px(ctx, cx - 7, cy - 11, 14, 11, '#475569');

  // Torso / shirt
  px(ctx, cx - 7, cy - 10 + offsetY, 14, 11, shirt);
  px(ctx, cx - 7, cy - 2 + offsetY, 14, 3, shirtShadow);

  // Head
  px(ctx, cx - 6, cy - 22 + offsetY + codingLean, 12, 11, skin);
  // Hair top & sides
  px(ctx, cx - 7, cy - 24 + offsetY + codingLean, 14, 5, hair);
  px(ctx, cx - 7, cy - 20 + offsetY + codingLean, 2, 4, hair);
  px(ctx, cx + 5, cy - 20 + offsetY + codingLean, 2, 4, hair);

  // Eyes (blinking occasionally in idle)
  const blink = status === 'idle' && tick % 140 > 132;
  if (!blink) {
    px(ctx, cx - 3, cy - 16 + offsetY + codingLean, 2, 2, '#0f172a');
    px(ctx, cx + 2, cy - 16 + offsetY + codingLean, 2, 2, '#0f172a');
  } else {
    px(ctx, cx - 3, cy - 15 + offsetY + codingLean, 2, 1, '#0f172a');
    px(ctx, cx + 2, cy - 15 + offsetY + codingLean, 2, 1, '#0f172a');
  }

  // Arms / Hands per status
  if (status === 'coding') {
    const handAlt = Math.floor(tick / 6) % 2 === 0;
    // Rapid alternating typing hands
    px(ctx, cx - 9, cy - 5 + (handAlt ? 1 : -1), 3, 5, shirt);
    px(ctx, cx + 6, cy - 5 + (handAlt ? -1 : 1), 3, 5, shirt);
    px(ctx, cx - 6, cy - 1 + (handAlt ? 1 : 0), 3, 2, skin);
    px(ctx, cx + 3, cy - 1 + (handAlt ? 0 : 1), 3, 2, skin);
  } else if (status === 'reading') {
    // Holding document + magnifying glass scanning
    const scanX = Math.floor(tick / 20) % 2 === 0 ? -1 : 1;
    px(ctx, cx - 9, cy - 6, 3, 5, shirt);
    px(ctx, cx + 6, cy - 7, 3, 5, shirt);
    // Document page
    px(ctx, cx - 5, cy - 4, 10, 7, '#f8fafc');
    px(ctx, cx - 3, cy - 2, 6, 1, '#64748b');
    px(ctx, cx - 3, cy, 4, 1, '#94a3b8');
    // Magnifying glass
    px(ctx, cx + 3 + scanX, cy - 6, 4, 4, '#38bdf8');
    px(ctx, cx + 4 + scanX, cy - 5, 2, 2, '#bae6fd');
  } else if (status === 'alert') {
    // Raised waving hand
    const wave = Math.floor(tick / 10) % 2 === 0 ? -2 : 0;
    px(ctx, cx - 9, cy - 6 + offsetY, 3, 5, shirt);
    px(ctx, cx + 6, cy - 12 + offsetY + wave, 3, 7, shirt);
    px(ctx, cx + 6, cy - 14 + offsetY + wave, 3, 2, skin);
  } else {
    // Idle: relaxed + holding coffee mug on right
    px(ctx, cx - 9, cy - 6 + offsetY, 3, 5, shirt);
    px(ctx, cx + 6, cy - 6 + offsetY, 3, 5, shirt);
    // Mug
    px(ctx, cx + 9, cy - 4 + offsetY, 4, 4, '#f8fafc');
    px(ctx, cx + 10, cy - 3 + offsetY, 2, 1, '#78350f');
    // Rising steam
    const steamStep = Math.floor(tick / 18) % 3;
    px(ctx, cx + 10, cy - 6 - steamStep, 1, 2, 'rgba(226, 232, 240, 0.7)');
  }
}

function drawDeskAndProps(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  agent: AgentDesk,
  tick: number
) {
  // Desk shadow
  px(ctx, cx - 34, cy + 16, 68, 4, 'rgba(0,0,0,0.35)');

  // Desk top & front panel
  px(ctx, cx - 34, cy - 2, 68, 13, '#92400e');
  px(ctx, cx - 32, cy, 64, 9, '#b45309');
  // Front edge
  px(ctx, cx - 34, cy + 11, 68, 6, '#78350f');
  // Desk legs
  px(ctx, cx - 32, cy + 17, 4, 4, '#451a03');
  px(ctx, cx + 28, cy + 17, 4, 4, '#451a03');

  // Monitor stand & monitor
  px(ctx, cx - 3, cy + 2, 6, 3, '#334155');
  px(ctx, cx - 12, cy - 12, 24, 14, '#1e293b');
  px(ctx, cx - 10, cy - 10, 20, 10, '#0f172a');

  // Animated monitor screen content by status
  if (agent.status === 'coding') {
    const scroll = Math.floor(tick / 10) % 3;
    px(ctx, cx - 8, cy - 8, 10, 1, '#22c55e');
    px(ctx, cx - 8, cy - 6 + (scroll === 0 ? 1 : 0), 14, 1, '#38bdf8');
    px(ctx, cx - 6, cy - 4, 12, 1, '#a78bfa');
    px(ctx, cx - 8, cy - 2, 8, 1, '#facc15');
  } else if (agent.status === 'reading') {
    px(ctx, cx - 8, cy - 8, 16, 6, '#1e3a5f');
    px(ctx, cx - 6, cy - 7, 10, 1, '#bae6fd');
    px(ctx, cx - 6, cy - 5, 12, 1, '#7dd3fc');
  } else if (agent.status === 'alert') {
    const flash = Math.floor(tick / 15) % 2 === 0;
    px(ctx, cx - 10, cy - 10, 20, 10, flash ? '#451a03' : '#7f1d1d');
    px(ctx, cx - 1, cy - 8, 2, 4, '#fbbf24');
    px(ctx, cx - 1, cy - 3, 2, 1, '#fbbf24');
  } else {
    // Idle dim screensaver
    const dotX = (Math.floor(tick / 16) % 14) - 7;
    px(ctx, cx + dotX, cy - 6, 2, 2, '#475569');
  }

  // Keyboard on desk
  px(ctx, cx - 8, cy + 5, 16, 3, '#cbd5e1');
  px(ctx, cx - 7, cy + 6, 14, 1, '#64748b');

  // Division-specific desk props
  switch (agent.propType) {
    case 'command':
      // Secondary side monitor
      px(ctx, cx - 28, cy - 9, 13, 10, '#1e293b');
      px(ctx, cx - 26, cy - 7, 9, 6, '#1d4ed8');
      px(ctx, cx - 25, cy - 5, 3, 3, '#60a5fa');
      px(ctx, cx - 21, cy - 6, 3, 4, '#34d399');
      break;
    case 'ai-core': {
      // Glowing AI Core crystal/tower
      const pulse = Math.floor(tick / 14) % 2 === 0;
      px(ctx, cx + 17, cy - 7, 9, 10, '#312e81');
      px(ctx, cx + 19, cy - 5, 5, 6, pulse ? '#a78bfa' : '#7c3aed');
      px(ctx, cx + 20, cy - 4, 3, 3, '#ede9fe');
      break;
    }
    case 'extension':
      // Chrome extension badge / lamp
      px(ctx, cx + 18, cy - 5, 8, 8, '#065f46');
      px(ctx, cx + 19, cy - 4, 6, 6, '#34d399');
      px(ctx, cx + 21, cy - 2, 2, 2, '#ecfdf5');
      break;
    case 'vr':
      // Meta Quest 3S headset on stand
      px(ctx, cx + 16, cy - 4, 11, 6, '#f8fafc');
      px(ctx, cx + 17, cy - 3, 9, 4, '#1e293b');
      px(ctx, cx + 18, cy - 2, 2, 2, '#38bdf8');
      px(ctx, cx + 23, cy - 2, 2, 2, '#38bdf8');
      break;
    case 'tools':
      // Skill toggle switch box
      px(ctx, cx + 16, cy - 4, 12, 7, '#334155');
      px(ctx, cx + 18, cy - 2, 3, 3, '#22c55e');
      px(ctx, cx + 23, cy - 2, 3, 3, '#ec4899');
      break;
  }
}

const STATUS_BADGE_COLORS: Record<AgentStatus, { dot: string; label: string }> = {
  coding: { dot: '#38bdf8', label: 'CODING' },
  reading: { dot: '#a78bfa', label: 'READING' },
  idle: { dot: '#94a3b8', label: 'IDLE' },
  alert: { dot: '#f59e0b', label: 'ALERT!' },
};

export function renderOfficeScene(
  ctx: CanvasRenderingContext2D,
  agents: AgentDesk[],
  selectedAgentId: string | null,
  hoveredAgentId: string | null,
  tick: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, OFFICE_WIDTH, OFFICE_HEIGHT);

  drawOfficeEnvironment(ctx, tick);

  const hitboxes = getDeskHitboxes(agents);

  agents.forEach((agent, idx) => {
    const box = hitboxes[idx];
    if (!box) return;

    const isSelected = agent.id === selectedAgentId;
    const isHovered = agent.id === hoveredAgentId;
    const isAlert = agent.status === 'alert';

    // Division zone rug
    px(ctx, box.x + 2, box.y + 4, box.w - 4, box.h - 14, agent.palette.deskZone);
    px(ctx, box.x + 4, box.y + 6, box.w - 8, box.h - 18, 'rgba(255,255,255,0.03)');

    // Selection / Hover / Alert outline
    if (isSelected || isHovered || isAlert) {
      const pulse = Math.floor(tick / 16) % 2 === 0;
      const borderColor = isSelected
        ? '#38bdf8'
        : isAlert
          ? pulse
            ? '#f59e0b'
            : '#fbbf24'
          : '#94a3b8';
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeRect(
        Math.round(box.x + 1.5),
        Math.round(box.y + 3.5),
        Math.round(box.w - 3),
        Math.round(box.h - 13)
      );
    }

    // Draw character behind desk, then desk on top
    drawCharacter(ctx, box.centerX, box.centerY - 4, agent, tick);
    drawDeskAndProps(ctx, box.centerX, box.centerY, agent, tick);

    // Speech bubble when alert
    if (agent.status === 'alert') {
      drawSpeechBubble(
        ctx,
        box.centerX,
        box.centerY - 44,
        agent.speechBubble ?? 'Butuh ACC!',
        tick
      );
    }

    // Bottom pixel nameplate
    const badge = STATUS_BADGE_COLORS[agent.status];
    const plateY = box.y + box.h - 9;
    px(ctx, box.x + 4, plateY, box.w - 8, 12, '#0f172a');
    px(ctx, box.x + 5, plateY + 1, box.w - 10, 10, '#1e293b');
    // Status dot
    px(ctx, box.x + 8, plateY + 4, 4, 4, badge.dot);

    // Short project label
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'left';
    const shortName =
      agent.projectName.length > 13
        ? `${agent.projectName.slice(0, 12)}…`
        : agent.projectName;
    ctx.fillText(shortName, box.x + 15, plateY + 8);

    // Status tag on right
    ctx.fillStyle = badge.dot;
    ctx.font = 'bold 5px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(badge.label, box.x + box.w - 7, plateY + 8);
  });
}
