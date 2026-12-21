// room-art.js — the whole glasshouse drawn in Canvas2D: arched glass, moon,
// seed vault with its keypad, desk and prize drawer, the wall chart (the clue
// in plain sight), moonflower, telescope, and the iron gate with its moon
// dial. No image files; every leaf and rivet is code.

import { PRIZE_BLOOMS, GATE_PHASE } from './puzzles.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const ROOM_TOP = 56;
export const ROOM_BOTTOM = 612;

// Clickable regions of the room, shared by the renderer (hover glow) and
// the input router in main.js.
export const HOTSPOTS = [
  { id: 'vault',     x: 34,   y: 205, w: 268, h: 380, label: 'Seed vault' },
  { id: 'fusebox',   x: 312,  y: 296, w: 54,  h: 96,  label: 'Fuse box' },
  { id: 'poster',    x: 505,  y: 232, w: 292, h: 196, label: 'Moon & Bloom chart' },
  { id: 'drawer',    x: 424,  y: 470, w: 238, h: 82,  label: 'Prize drawer' },
  { id: 'lens',      x: 578,  y: 404, w: 62,  h: 48,  label: 'Brass lens' },
  { id: 'lamp',      x: 398,  y: 348, w: 76,  h: 100, label: 'Desk lamp' },
  { id: 'plaque',    x: 822,  y: 186, w: 168, h: 54,  label: 'Brass plaque' },
  { id: 'moonflower',x: 728,  y: 372, w: 150, h: 228, label: 'Moonflower' },
  { id: 'can',       x: 668,  y: 516, w: 76,  h: 72,  label: 'Watering can' },
  { id: 'telescope', x: 872,  y: 368, w: 124, h: 220, label: 'Telescope' },
  { id: 'gate',      x: 1012, y: 116, w: 238, h: 484, label: 'Iron gate' },
];

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function brassPlate(ctx, x, y, w, h, text, fontPx = 16) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#e8c97a'); g.addColorStop(0.5, '#b98f3e'); g.addColorStop(1, '#8a6527');
  ctx.fillStyle = g;
  roundedRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,8,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#2e2005';
  ctx.font = `700 ${fontPx}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

// Deterministic scatter so stars, dust and leaves never jump between frames.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const STARS = (() => { const r = seeded(1893); return Array.from({ length: 170 }, () => ({ x: r() * VIEW_W, y: 60 + r() * 400, r: 0.6 + r() * 1.7, p: r() * 6.28 })); })();
const DUST = (() => { const r = seeded(472); return Array.from({ length: 46 }, () => ({ x: r() * VIEW_W, y: 120 + r() * 440, r: 1 + r() * 2.2, p: r() * 6.28, sp: 0.3 + r() * 0.7 })); })();
const FLIES = (() => { const r = seeded(77); return Array.from({ length: 22 }, () => ({ x: 80 + r() * 1120, y: 300 + r() * 280, p: r() * 6.28, sp: 0.5 + r() })); })();

export function drawMoonPhase(ctx, x, y, r, phaseIndex, lit = '#f4ead0', dark = '#232c47') {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.clip();
  ctx.fillStyle = dark; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = lit;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  // Shadow disc sliding across gives crescent -> gibbous -> full -> wane.
  const p = phaseIndex / 8;
  const dx = p <= 0.5 ? -2 * r * (p * 2) + 0 : 2 * r * ((p - 0.5) * 2);
  const shadowX = p <= 0.5 ? x - 2 * r * (p * 2) * 0.92 : x + 2 * r * ((p - 0.5) * 2) * 0.92;
  void dx;
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.arc(shadowX, y, r * 0.98, 0, 6.29); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(220,210,180,0.55)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.stroke();
}

function archPath(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawNightSkyAndMoon(ctx, t, escaped) {
  const sky = ctx.createLinearGradient(0, ROOM_TOP, 0, 520);
  if (escaped) { sky.addColorStop(0, '#2c4a7c'); sky.addColorStop(0.6, '#7d7fa8'); sky.addColorStop(1, '#e8a56b'); }
  else { sky.addColorStop(0, '#0a1230'); sky.addColorStop(0.55, '#16264f'); sky.addColorStop(1, '#274067'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);

  for (const s of STARS) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + s.p));
    ctx.fillStyle = `rgba(235,240,255,${(escaped ? 0.25 : 0.85) * tw})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
  }

  // The moon herself, top centre, with halo and craters.
  const mx = 651, my = 148, mr = 44;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.4);
  halo.addColorStop(0, 'rgba(240,235,200,0.5)'); halo.addColorStop(1, 'rgba(240,235,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(mx - 160, my - 160, 320, 320);
  const mg = ctx.createRadialGradient(mx - 14, my - 14, 6, mx, my, mr);
  mg.addColorStop(0, '#fdf6dc'); mg.addColorStop(1, '#d9cba0');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(180,165,130,0.5)';
  [[-14, -6, 9], [12, 10, 7], [4, -20, 5], [-24, 14, 6], [22, -12, 4]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, 6.29); ctx.fill();
  });
}

function drawGlasshouseFrame(ctx) {
  // Brick-and-stone lower wall behind the furniture.
  const wall = ctx.createLinearGradient(0, 430, 0, ROOM_BOTTOM);
  wall.addColorStop(0, '#2e3a4a'); wall.addColorStop(1, '#1b2431');
  ctx.fillStyle = wall; ctx.fillRect(0, 430, VIEW_W, ROOM_BOTTOM - 430);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let y = 462; y < ROOM_BOTTOM; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke(); }
  for (let row = 0; row < 6; row++) {
    for (let x = (row % 2) * 45; x < VIEW_W; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 430 + row * 32); ctx.lineTo(x, 462 + row * 32); ctx.stroke();
    }
  }

  // Three great arches of glass with iron mullions.
  const arches = [[46, 84, 330, 430], [472, 72, 358, 442], [902, 84, 330, 430]];
  for (const [x, y, w, h] of arches) {
    ctx.save();
    archPath(ctx, x, y, w, h); ctx.clip();
    const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
    sheen.addColorStop(0, 'rgba(170,210,255,0.13)'); sheen.addColorStop(0.45, 'rgba(170,210,255,0.02)');
    sheen.addColorStop(0.7, 'rgba(255,240,200,0.07)'); sheen.addColorStop(1, 'rgba(170,210,255,0.10)');
    ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(20,28,40,0.85)'; ctx.lineWidth = 5;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke(); }
    for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(x, y + (h / 4) * j); ctx.lineTo(x + w, y + (h / 4) * j); ctx.stroke(); }
    ctx.restore();
    archPath(ctx, x, y, w, h);
    ctx.strokeStyle = '#101722'; ctx.lineWidth = 13; ctx.stroke();
    archPath(ctx, x, y, w, h);
    ctx.strokeStyle = 'rgba(150,180,210,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  }

  // Stone floor with perspective joints and a worn rug.
  const floor = ctx.createLinearGradient(0, 500, 0, ROOM_BOTTOM);
  floor.addColorStop(0, '#3a4152'); floor.addColorStop(1, '#232936');
  ctx.fillStyle = floor; ctx.fillRect(0, 500, VIEW_W, ROOM_BOTTOM - 500);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 62, 500); ctx.lineTo(640 + i * 150, ROOM_BOTTOM); ctx.stroke();
  }
  [528, 562, 592].forEach((y) => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke(); });
  ctx.fillStyle = 'rgba(112,44,54,0.85)';
  ctx.beginPath();
  ctx.moveTo(430, 560); ctx.lineTo(880, 560); ctx.lineTo(930, 608); ctx.lineTo(385, 608); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(232,201,122,0.7)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(232,201,122,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(452, 570); ctx.lineTo(862, 570); ctx.lineTo(898, 600); ctx.lineTo(420, 600); ctx.closePath(); ctx.stroke();
}

function drawLeafCluster(ctx, x, y, scale, hue, t, swayPhase) {
  const sway = Math.sin(t * 0.8 + swayPhase) * 3;
  ctx.save(); ctx.translate(x + sway, y); ctx.scale(scale, scale);
  const r = seeded(Math.floor(x * 7 + y));
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (r() - 0.5) * 1.9;
    const len = 44 + r() * 52;
    const ex = Math.cos(ang) * len, ey = Math.sin(ang) * len;
    ctx.strokeStyle = `hsl(${hue},42%,${16 + r() * 10}%)`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(ex * 0.5, ey * 0.6 - 12, ex, ey); ctx.stroke();
    ctx.fillStyle = `hsl(${hue + r() * 24 - 12},48%,${22 + r() * 16}%)`;
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang + 0.5);
    ctx.beginPath(); ctx.ellipse(13, 0, 16, 6.5, 0, 0, 6.29); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

function drawPot(ctx, x, y, w, h, colour = '#8a4b32') {
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, colour); g.addColorStop(0.5, '#a86244'); g.addColorStop(1, '#6e3a26');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 9, y + h); ctx.lineTo(x + 9, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 3, y - 8, w + 6, 12);
  ctx.fillStyle = '#2c1c10'; ctx.fillRect(x + 2, y - 6, w - 4, 6);
}

export function drawKeypadPanel(ctx, x, y, w, h, powered, entry = '') {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#39424f'); g.addColorStop(1, '#20262f');
  ctx.fillStyle = g; roundedRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#0d1117'; ctx.lineWidth = 2.5; ctx.stroke();
  // Display
  ctx.fillStyle = powered ? '#0d2b1a' : '#14181f';
  roundedRect(ctx, x + 9, y + 10, w - 18, 30, 5); ctx.fill();
  ctx.strokeStyle = powered ? '#2f9e63' : '#333c48'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = powered ? '#7dffb0' : '#4a5566';
  ctx.font = '700 21px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(powered ? (entry.padEnd(4, '·')) : '----', x + w / 2, y + 26);
  // Mini buttons 1-9, C 0 ⏎
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  const bw = (w - 26) / 3, bh = (h - 58) / 4;
  labels.forEach((lab, i) => {
    const bx = x + 9 + (i % 3) * (bw + 4), by = y + 48 + Math.floor(i / 3) * (bh + 4);
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, powered ? '#556274' : '#3a424e'); bg.addColorStop(1, '#232a34');
    ctx.fillStyle = bg; roundedRect(ctx, bx, by, bw, bh, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = powered ? '#eaf6ff' : '#8b96a5';
    ctx.font = `700 ${Math.max(13, bh * 0.52)}px Georgia, serif`;
    ctx.fillText(lab, bx + bw / 2, by + bh / 2 + 1);
  });
  // Status lamp
  ctx.fillStyle = powered ? '#51ff8e' : '#ff5a4e';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(x + w - 13, y + 16, 4.5, 0, 6.29); ctx.fill();
  ctx.shadowBlur = 0;
}

function drawSeedVault(ctx, state, t) {
  const { flags, items } = state;
  const x = 34, y = 205, w = 268, h = 380;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 8, w * 0.55, 15, 0, 0, 6.29); ctx.fill();
  const body = ctx.createLinearGradient(x, y, x + w, y);
  body.addColorStop(0, '#2c4a44'); body.addColorStop(0.45, '#3f6a5e'); body.addColorStop(1, '#223a35');
  ctx.fillStyle = body; roundedRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#12211d'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(232,201,122,0.5)'; ctx.lineWidth = 2;
  roundedRect(ctx, x + 12, y + 12, w - 24, h - 24, 11); ctx.stroke();
  // Rivets
  ctx.fillStyle = '#c9a44f';
  for (let i = 0; i < 8; i++) {
    const rx = x + 20 + i * ((w - 40) / 7);
    [y + 20, y + h - 20].forEach((ry) => { ctx.beginPath(); ctx.arc(rx, ry, 3.4, 0, 6.29); ctx.fill(); });
  }
  brassPlate(ctx, x + 34, y + 30, 200, 34, '✿  SEED VAULT  ✿', 19);

  if (flags.vaultOpen) {
    // Open mouth: dark shelves of seed jars, key glinting if still inside.
    ctx.fillStyle = '#0a120f'; roundedRect(ctx, x + 26, y + 82, 150, 252, 12); ctx.fill();
    ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = 2.5; ctx.stroke();
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = y + 150 + shelf * 72;
      ctx.fillStyle = '#4a3826'; ctx.fillRect(x + 34, sy, 134, 7);
      for (let jar = 0; jar < 3; jar++) {
        const jx = x + 46 + jar * 44;
        ctx.fillStyle = ['#7fae5a', '#c97bb8', '#e0b45a'][(shelf + jar) % 3];
        roundedRect(ctx, jx, sy - 34, 30, 34, 6); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(jx + 4, sy - 30, 6, 26);
        ctx.fillStyle = '#8a6527'; ctx.fillRect(jx + 2, sy - 40, 26, 7);
      }
    }
    if (!items.includes('key')) {
      const glint = 0.6 + 0.4 * Math.sin(t * 3);
      ctx.save(); ctx.translate(x + 101, y + 306); ctx.rotate(-0.5);
      drawBrassKeyShape(ctx, 0, 0, 1.15);
      ctx.fillStyle = `rgba(255,240,180,${glint})`;
      ctx.beginPath(); ctx.arc(16, -8, 3, 0, 6.29); ctx.fill();
      ctx.restore();
    }
    // Door swung toward viewer, edge-on at the left.
    ctx.fillStyle = '#33554b';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 82); ctx.lineTo(x - 8, y + 108); ctx.lineTo(x - 8, y + 320); ctx.lineTo(x + 26, y + 334);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#12211d'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    // Closed round door with spoked wheel.
    const cx = x + 101, cy = y + 208;
    const dg = ctx.createRadialGradient(cx - 26, cy - 30, 12, cx, cy, 86);
    dg.addColorStop(0, '#4d7d6d'); dg.addColorStop(1, '#27473e');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(cx, cy, 84, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52); ctx.stroke();
      ctx.fillStyle = '#d8b25e';
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 7, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#8a6527'; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e8c97a'; ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 6.29); ctx.fill();
    // Hinges
    ctx.fillStyle = '#1c2f2a';
    [y + 120, y + 280].forEach((hy) => { roundedRect(ctx, x + 8, hy, 26, 34, 5); ctx.fill(); });
  }

  // The keypad: lock number two, readable from across the room.
  drawKeypadPanel(ctx, x + 190, y + 92, 66, 150, flags.fuseIn, state.keypadEntry);
  brassPlate(ctx, x + 186, y + 252, 74, 24, 'KEYPAD', 13);
  ctx.fillStyle = flags.fuseIn ? '#7dffb0' : '#ff8a7a';
  ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(flags.vaultOpen ? 'OPEN' : flags.fuseIn ? '● LIVE' : '● NO POWER', x + 223, y + 296);
}

export function drawBrassKeyShape(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-16, 0, 11, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#b98f3e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-16, 0, 6, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
  ctx.restore();
}

function drawFuseBox(ctx, state, t) {
  const x = 312, y = 296, w = 54, h = 96;
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#4a4238'); g.addColorStop(1, '#2c2620');
  ctx.fillStyle = g; roundedRect(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = '#14100c'; ctx.lineWidth = 2.5; ctx.stroke();
  brassPlate(ctx, x + 4, y + 6, w - 8, 20, 'FUSE', 12);
  if (state.flags.fuseIn) {
    ctx.fillStyle = '#f2e3c2'; roundedRect(ctx, x + 17, y + 36, 20, 38, 6); ctx.fill();
    ctx.fillStyle = '#b98f3e'; ctx.fillRect(x + 17, y + 36, 20, 8); ctx.fillRect(x + 17, y + 66, 20, 8);
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(125,255,176,${0.5 + pulse * 0.5})`;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 55, 5, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = '#171310'; roundedRect(ctx, x + 15, y + 34, 24, 42, 6); ctx.fill();
    ctx.strokeStyle = '#6b5a44'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ff8a7a'; ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', x + w / 2, y + 56);
  }
  // Cable running to the vault.
  ctx.strokeStyle = '#14100c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y + 60); ctx.quadraticCurveTo(x - 16, y + 78, x - 12, y + 120); ctx.stroke();
}

export function drawChartContent(ctx, x, y, w, h, big) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#f3e6c4'); g.addColorStop(1, '#e2cd9c');
  ctx.fillStyle = g; roundedRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#8a6527'; ctx.lineWidth = big ? 4 : 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,101,39,0.55)'; ctx.lineWidth = 1.5;
  roundedRect(ctx, x + 8, y + 8, w - 16, h - 16, 6); ctx.stroke();

  ctx.fillStyle = '#43300f';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${big ? 34 : 19}px Georgia, serif`;
  ctx.fillText('MOON & BLOOM CHART', x + w / 2, y + (big ? 36 : 24));
  ctx.font = `italic ${big ? 19 : 12.5}px Georgia, serif`;
  ctx.fillStyle = '#6b4d1c';
  ctx.fillText('the three prize blooms, by height', x + w / 2, y + (big ? 66 : 44));

  // Bloom height bars — the drawer code, hiding in plain sight.
  const baseY = y + h * 0.62, maxBar = h * 0.34;
  const slotW = w / 3;
  PRIZE_BLOOMS.forEach((bloom, i) => {
    const cx = x + slotW * i + slotW / 2;
    const barH = (bloom.height / 8) * maxBar;
    ctx.fillStyle = bloom.colour;
    roundedRect(ctx, cx - (big ? 34 : 22), baseY - barH, big ? 68 : 44, barH, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(67,48,15,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    // Little flower on top of each bar.
    ctx.fillStyle = i === 1 ? '#e8a7d8' : '#f6e7b8';
    for (let petal = 0; petal < 5; petal++) {
      const a = (petal / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (big ? 11 : 7), baseY - barH - (big ? 14 : 9) + Math.sin(a) * (big ? 11 : 7), big ? 8 : 5, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = '#43300f';
    ctx.font = `700 ${big ? 40 : 26}px Georgia, serif`;
    ctx.fillText(String(bloom.height), cx, baseY - barH / 2);
    ctx.font = `700 ${big ? 19 : 13.5}px Georgia, serif`;
    ctx.fillText(bloom.name, cx, baseY + (big ? 20 : 14));
  });
  ctx.strokeStyle = '#8a6527'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 18, baseY); ctx.lineTo(x + w - 18, baseY); ctx.stroke();

  // Moon phase row, tonight circled in red.
  const moonY = y + h * (big ? 0.83 : 0.845);
  const mr = big ? 24 : 13.5;
  for (let i = 0; i < 8; i++) {
    const cx = x + w * 0.09 + i * (w * 0.82 / 7);
    drawMoonPhase(ctx, cx, moonY, mr, i, '#f7efD2', '#3a4460');
    if (i === GATE_PHASE) {
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = big ? 4 : 2.6;
      ctx.beginPath(); ctx.arc(cx, moonY, mr + (big ? 8 : 5), 0, 6.29); ctx.stroke();
    }
  }
  ctx.fillStyle = '#8c2f22';
  ctx.font = `italic 700 ${big ? 19 : 12.5}px Georgia, serif`;
  ctx.fillText('tonight she wears her gibbous face', x + w / 2, y + h - (big ? 20 : 13));
}

function drawWallChart(ctx) {
  // Wooden frame + hanging cords.
  ctx.strokeStyle = 'rgba(20,16,10,0.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(545, 232); ctx.lineTo(651, 196); ctx.lineTo(757, 232); ctx.stroke();
  ctx.fillStyle = '#4a3826';
  roundedRect(ctx, 498, 225, 306, 210, 9); ctx.fill();
  drawChartContent(ctx, 505, 232, 292, 196, false);
}

function drawDeskAndDrawer(ctx, state, t) {
  const { flags, items } = state;
  // Warm lamp glow first, so it washes the desk and chart's lower edge.
  const glow = ctx.createRadialGradient(436, 392, 8, 436, 392, 250);
  glow.addColorStop(0, 'rgba(255,196,110,0.5)'); glow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(170, 130, 540, 470);

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(545, 592, 175, 14, 0, 0, 6.29); ctx.fill();
  // Desk body and top.
  const wood = ctx.createLinearGradient(395, 440, 395, 590);
  wood.addColorStop(0, '#6b4a2e'); wood.addColorStop(1, '#46301d');
  ctx.fillStyle = wood; roundedRect(ctx, 405, 452, 282, 132, 8); ctx.fill();
  ctx.strokeStyle = '#2a1c0f'; ctx.lineWidth = 3; ctx.stroke();
  const top = ctx.createLinearGradient(388, 436, 388, 458);
  top.addColorStop(0, '#8a6238'); top.addColorStop(1, '#5d3f22');
  ctx.fillStyle = top; roundedRect(ctx, 388, 436, 316, 22, 6); ctx.fill();
  ctx.strokeStyle = '#2a1c0f'; ctx.stroke();
  // Legs + side drawers detail.
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(414, 580, 16, 22); ctx.fillRect(662, 580, 16, 22);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  roundedRect(ctx, 416, 466, 66, 104, 6); ctx.stroke();
  ctx.fillStyle = '#c9a44f'; ctx.beginPath(); ctx.arc(449, 518, 5, 0, 6.29); ctx.fill();

  // The prize drawer: lock number one, three dials on its padlock.
  const dx = 492, dy = 466, dw = 184, dh = 88;
  if (flags.drawerOpen) {
    ctx.fillStyle = '#241708'; roundedRect(ctx, dx, dy, dw, dh, 7); ctx.fill();
    // Pulled-out drawer box below the opening.
    const box = ctx.createLinearGradient(dx, dy + dh, dx, dy + dh + 34);
    box.addColorStop(0, '#7d5836'); box.addColorStop(1, '#54391f');
    ctx.fillStyle = box;
    ctx.beginPath();
    ctx.moveTo(dx + 6, dy + dh - 6); ctx.lineTo(dx + dw - 6, dy + dh - 6);
    ctx.lineTo(dx + dw + 8, dy + dh + 30); ctx.lineTo(dx - 8, dy + dh + 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a1c0f'; ctx.lineWidth = 2.5; ctx.stroke();
    if (!items.includes('fuse') && !flags.fuseIn) {
      // The fuse, waiting in the drawer.
      ctx.fillStyle = '#f2e3c2'; roundedRect(ctx, dx + 62, dy + dh + 2, 58, 20, 8); ctx.fill();
      ctx.fillStyle = '#b98f3e'; ctx.fillRect(dx + 62, dy + dh + 2, 12, 20); ctx.fillRect(dx + 108, dy + dh + 2, 12, 20);
      ctx.fillStyle = '#fff3cf'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('FUSE', dx + 91, dy + dh + 13);
    }
    ctx.fillStyle = '#f3e6c4'; roundedRect(ctx, dx + 128, dy + dh - 2, 44, 26, 3); ctx.fill();
    ctx.strokeStyle = '#8a6527'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#6b4d1c'; ctx.font = 'italic 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('a note', dx + 150, dy + dh + 12);
    brassPlate(ctx, dx + 27, dy + 8, 130, 24, 'DRAWER · OPEN', 12);
  } else {
    const front = ctx.createLinearGradient(dx, dy, dx, dy + dh);
    front.addColorStop(0, '#75522f'); front.addColorStop(1, '#4e351d');
    ctx.fillStyle = front; roundedRect(ctx, dx, dy, dw, dh, 7); ctx.fill();
    ctx.strokeStyle = '#2a1c0f'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(232,201,122,0.45)'; ctx.lineWidth = 1.5;
    roundedRect(ctx, dx + 8, dy + 8, dw - 16, dh - 16, 5); ctx.stroke();
    brassPlate(ctx, dx + 32, dy + 7, 120, 23, 'PRIZE DRAWER', 12.5);
    // Three-dial padlock, centre stage.
    const lx = dx + dw / 2, ly = dy + 58;
    ctx.strokeStyle = '#cfd6df'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(lx, ly - 14, 15, Math.PI, 0); ctx.stroke();
    const lockG = ctx.createLinearGradient(lx - 34, ly, lx + 34, ly);
    lockG.addColorStop(0, '#8a6527'); lockG.addColorStop(0.5, '#e8c97a'); lockG.addColorStop(1, '#8a6527');
    ctx.fillStyle = lockG; roundedRect(ctx, lx - 36, ly - 14, 72, 40, 8); ctx.fill();
    ctx.strokeStyle = '#5d430f'; ctx.lineWidth = 2; ctx.stroke();
    state.dials.forEach((d, i) => {
      const wx = lx - 22 + i * 22;
      ctx.fillStyle = '#1d2430'; roundedRect(ctx, wx - 9, ly - 6, 18, 24, 4); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.font = '700 17px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(d), wx, ly + 7);
    });
  }

  // Lamp with green glass shade.
  ctx.strokeStyle = '#2a1c0f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(436, 436); ctx.lineTo(436, 398); ctx.stroke();
  ctx.fillStyle = '#2a1c0f'; ctx.beginPath(); ctx.ellipse(436, 438, 24, 6, 0, 0, 6.29); ctx.fill();
  const shade = ctx.createLinearGradient(404, 360, 468, 360);
  shade.addColorStop(0, '#1e6b4a'); shade.addColorStop(0.5, '#35a06c'); shade.addColorStop(1, '#17573c');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(408, 398); ctx.quadraticCurveTo(412, 356, 436, 352);
  ctx.quadraticCurveTo(460, 356, 464, 398); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0f3a28'; ctx.lineWidth = 2.5; ctx.stroke();
  const flicker = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
  ctx.fillStyle = `rgba(255,224,150,${flicker})`;
  ctx.beginPath(); ctx.ellipse(436, 400, 26, 7, 0, 0, 6.29); ctx.fill();

  // Papers, ink pot, small potted herb on the desk.
  ctx.fillStyle = '#efe3c2';
  ctx.save(); ctx.translate(520, 430); ctx.rotate(-0.08); ctx.fillRect(-34, -8, 68, 14); ctx.restore();
  ctx.save(); ctx.translate(528, 424); ctx.rotate(0.12); ctx.fillStyle = '#e4d3a8'; ctx.fillRect(-30, -7, 60, 13); ctx.restore();
  ctx.strokeStyle = 'rgba(90,70,40,0.7)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(498, 426 + i * 4); ctx.lineTo(548, 424 + i * 4); ctx.stroke(); }
  // A stack of seed ledgers at the desk's right end.
  ctx.fillStyle = '#5a3a4a'; roundedRect(ctx, 640, 424, 52, 13, 3); ctx.fill();
  ctx.fillStyle = '#2e4a5a'; roundedRect(ctx, 646, 412, 44, 13, 3); ctx.fill();
  ctx.fillStyle = '#e8c97a'; ctx.fillRect(646, 417, 44, 2.5); ctx.fillRect(640, 429, 52, 2.5);

  // The brass lens, if not yet pocketed.
  if (!items.includes('lens')) {
    ctx.save(); ctx.translate(606, 428); ctx.rotate(-0.6);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(34, 34); ctx.stroke();
    ctx.fillStyle = 'rgba(180,225,255,0.4)';
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
    ctx.restore();
  }
}

function drawPlaqueAndShelf(ctx, state, t) {
  // Brass plaque — tiny writing, the keypad clue.
  const g = ctx.createLinearGradient(822, 186, 990, 240);
  g.addColorStop(0, '#c9a44f'); g.addColorStop(0.5, '#e8c97a'); g.addColorStop(1, '#96702c');
  ctx.fillStyle = g; roundedRect(ctx, 822, 186, 168, 54, 7); ctx.fill();
  ctx.strokeStyle = '#5d430f'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#43300f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 12.5px Georgia, serif';
  ctx.fillText('ASHWORTH GLASSHOUSE', 906, 204);
  ctx.font = state.flags.plaqueRead ? '700 19px Georgia, serif' : '700 11px Georgia, serif';
  ctx.fillStyle = state.flags.plaqueRead ? '#7a1f14' : 'rgba(67,48,15,0.75)';
  ctx.fillText(state.flags.plaqueRead ? 'EST. 1893' : '· est. ····· ·', 906, 226);
  [[830, 194], [982, 194], [830, 232], [982, 232]].forEach(([sx, sy]) => {
    ctx.fillStyle = '#5d430f'; ctx.beginPath(); ctx.arc(sx, sy, 3, 0, 6.29); ctx.fill();
  });

  // Shelf of seed jars and bottles.
  ctx.fillStyle = '#4a3826'; ctx.fillRect(814, 322, 186, 12);
  ctx.fillStyle = '#33261a';
  ctx.beginPath(); ctx.moveTo(830, 334); ctx.lineTo(846, 334); ctx.lineTo(830, 356); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(984, 334); ctx.lineTo(968, 334); ctx.lineTo(984, 356); ctx.closePath(); ctx.fill();
  const jarColours = ['#7fae5a', '#c97bb8', '#5a8ab0', '#e0b45a', '#9a6bc9', '#5fae8a'];
  jarColours.slice(0, 4).forEach((colour, i) => {
    const jx = 824 + i * 45, jh = 38 + (i % 3) * 9;
    ctx.fillStyle = colour; roundedRect(ctx, jx, 322 - jh, 34, jh, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(jx + 5, 326 - jh, 7, jh - 10);
    ctx.fillStyle = '#8a6527'; ctx.fillRect(jx + 3, 316 - jh, 28, 8);
    ctx.fillStyle = '#f3e6c4'; roundedRect(ctx, jx + 6, 322 - jh + 14, 22, 15, 2); ctx.fill();
  });
  drawLeafCluster(ctx, 990, 320, 0.55, 140, t, 4.1);
}

function drawMoonflowerAndCan(ctx, state, t) {
  const { flags, items } = state;
  // Big terracotta pot, the moonflower vine climbing a trellis.
  ctx.strokeStyle = 'rgba(90,64,38,0.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(758, 560); ctx.lineTo(758, 386); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(842, 560); ctx.lineTo(842, 386); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(758, 386); ctx.lineTo(842, 386); ctx.stroke();
  ctx.strokeStyle = '#2f6b45'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(800, 548);
  ctx.bezierCurveTo(760, 500, 848, 470, 792, 420);
  ctx.bezierCurveTo(764, 396, 800, 384, 800, 372); ctx.stroke();
  drawLeafCluster(ctx, 776, 470, 0.95, 135, t, 1.3);
  drawLeafCluster(ctx, 828, 432, 0.85, 120, t, 3.4);
  drawLeafCluster(ctx, 792, 520, 0.8, 145, t, 5.2);
  drawPot(ctx, 748, 540, 104, 62);

  if (flags.watered) {
    // Bloomed: three great white trumpets glowing in the moonlight.
    [[806, 374], [766, 414], [850, 408]].forEach(([fx, fy], i) => {
      const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, 38);
      glow.addColorStop(0, 'rgba(255,250,220,0.6)'); glow.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = glow; ctx.fillRect(fx - 40, fy - 40, 80, 80);
      ctx.fillStyle = '#fdf6e3';
      for (let petal = 0; petal < 6; petal++) {
        const a = (petal / 6) * Math.PI * 2 + i;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(12, 0, 13.5, 6.5, 0, 0, 6.29); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = '#e8c97a'; ctx.beginPath(); ctx.arc(fx, fy, 7, 0, 6.29); ctx.fill();
    });
  } else {
    // Closed buds, waiting for water.
    [[800, 372], [758, 410], [844, 404]].forEach(([fx, fy]) => {
      ctx.fillStyle = '#cfe3c8';
      ctx.beginPath(); ctx.ellipse(fx, fy, 11, 20, 0.3, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#7fae7a'; ctx.lineWidth = 2; ctx.stroke();
    });
    ctx.fillStyle = 'rgba(220,235,255,0.9)';
    ctx.font = 'italic 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('thirsty…', 800, 352);
  }

  // Watering can on the floor, if not yet taken.
  if (!items.includes('can')) drawWateringCanShape(ctx, 702, 552, 1);
}

export function drawWateringCanShape(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-26, 0, 26, 0);
  g.addColorStop(0, '#5a7d8a'); g.addColorStop(0.5, '#86aebc'); g.addColorStop(1, '#496874');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-24, -6); ctx.lineTo(24, -6); ctx.lineTo(20, 34); ctx.lineTo(-20, 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c424c'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#3d5a66'; ctx.beginPath(); ctx.ellipse(0, -6, 24, 6, 0, 0, 6.29); ctx.fill();
  // Spout with rose head, and handle.
  ctx.strokeStyle = '#5a7d8a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, 22); ctx.lineTo(-46, -12); ctx.stroke();
  ctx.fillStyle = '#86aebc';
  ctx.beginPath(); ctx.ellipse(-50, -16, 11, 7, -0.7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#496874'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(24, 8, 17, -1.2, 1.4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(-9, 12, 5, 15, 0.15, 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawTelescope(ctx, t) {
  ctx.save(); ctx.translate(932, 470);
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  [[-38, 118], [40, 118], [2, 122]].forEach(([lx, ly]) => {
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(lx, ly); ctx.stroke();
  });
  ctx.save(); ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -15, 0, 15);
  tube.addColorStop(0, '#c9a44f'); tube.addColorStop(0.5, '#e8c97a'); tube.addColorStop(1, '#8a6527');
  ctx.fillStyle = tube; roundedRect(ctx, -78, -14, 156, 28, 12); ctx.fill();
  ctx.strokeStyle = '#5d430f'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#6b4d1c';
  [-52, 6, 58].forEach((bx) => ctx.fillRect(bx, -16, 9, 32));
  ctx.fillStyle = 'rgba(170,220,255,0.85)';
  ctx.beginPath(); ctx.ellipse(78, 0, 6, 13, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#43300f'; roundedRect(ctx, -96, -7, 20, 14, 5); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#8a6527'; ctx.beginPath(); ctx.arc(0, 4, 11, 0, 6.29); ctx.fill();
  ctx.restore();
  void t;
}

export function drawMoonDialFace(ctx, cx, cy, r, phaseIndex, t) {
  // Brass ring with eight phase stations.
  const ring = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
  ring.addColorStop(0, '#4a3a20'); ring.addColorStop(1, '#241a0d');
  ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = Math.max(3, r * 0.055); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,79,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, 6.29); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI * 2;
    const sx = cx + Math.cos(a) * r * 0.8, sy = cy + Math.sin(a) * r * 0.8;
    drawMoonPhase(ctx, sx, sy, r * 0.145, i, '#f4ead0', '#2c3550');
    if (i === phaseIndex) {
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3;
      ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(sx, sy, r * 0.2, 0, 6.29); ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }
  // The great moon in the middle wears the chosen phase.
  drawMoonPhase(ctx, cx, cy, r * 0.44, phaseIndex, '#fdf3d0', '#232c47');
  // Pointer at the top.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - r - 4); ctx.lineTo(cx + 9, cy - r - 4); ctx.lineTo(cx, cy - r + 13);
  ctx.closePath(); ctx.fill();
  void t;
}

function drawIronGate(ctx, state, t) {
  const { flags } = state;
  const x = 1012, y = 116, w = 238, h = 484;
  // Stone arch surround.
  ctx.fillStyle = '#39424f';
  archPath(ctx, x - 14, y - 14, w + 28, h + 14); ctx.fill();
  ctx.strokeStyle = '#161d27'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const bx = x + w / 2 + Math.cos(a) * (w / 2 + 7), by = y + w / 2 + Math.sin(a) * (w / 2 + 7);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2);
    ctx.fillRect(-24, -13, 48, 26); ctx.restore();
  }
  brassPlate(ctx, x + 44, y + 16, 150, 30, 'IRON GATE', 17);

  ctx.save();
  archPath(ctx, x, y, w, h); ctx.clip();
  if (flags.gateOpen) {
    // Dawn garden beyond.
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f7c873'); dawn.addColorStop(0.55, '#e88a5a'); dawn.addColorStop(1, '#5a7d4a');
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 240, 42, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(46,74,44,0.9)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 330);
    ctx.quadraticCurveTo(x + 60, y + 280, x + 110, y + 340);
    ctx.quadraticCurveTo(x + 170, y + 290, x + w, y + 350);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    drawLeafCluster(ctx, x + 40, y + h - 6, 1.15, 120, t, 0.7);
    drawLeafCluster(ctx, x + w - 36, y + h - 4, 1.25, 135, t, 2.9);
    // Light spilling onto the floor.
    const spill = ctx.createLinearGradient(x, y + h, x - 240, y + h);
    spill.addColorStop(0, 'rgba(255,205,130,0.4)'); spill.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h); ctx.lineTo(x - 260, y + h + 14); ctx.lineTo(x + 60, y + h - 60);
    ctx.closePath(); ctx.fill();
    // Door swung open against the right wall.
    ctx.fillStyle = 'rgba(24,32,28,0.92)';
    ctx.beginPath();
    ctx.moveTo(x + w - 6, y + 60); ctx.lineTo(x + w + 34, y + 110);
    ctx.lineTo(x + w + 34, y + h - 30); ctx.lineTo(x + w - 6, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,79,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
  } else {
    const iron = ctx.createLinearGradient(x, y, x + w, y);
    iron.addColorStop(0, '#1e2b26'); iron.addColorStop(0.5, '#2c4038'); iron.addColorStop(1, '#182420');
    ctx.fillStyle = iron; ctx.fillRect(x, y, w, h);
    // Vertical bars with spear tips and two cross rails.
    for (let i = 0; i < 7; i++) {
      const bx = x + 24 + i * ((w - 48) / 6);
      ctx.fillStyle = '#10181a'; ctx.fillRect(bx - 4, y + 66, 8, h - 66);
      ctx.fillStyle = 'rgba(190,220,205,0.35)'; ctx.fillRect(bx - 4, y + 66, 2.5, h - 66);
      ctx.fillStyle = '#c9a44f';
      ctx.beginPath(); ctx.moveTo(bx - 7, y + 72); ctx.lineTo(bx + 7, y + 72); ctx.lineTo(bx, y + 48);
      ctx.closePath(); ctx.fill();
    }
    [y + 168, y + 356].forEach((ry) => {
      ctx.fillStyle = '#141f1c'; ctx.fillRect(x + 6, ry, w - 12, 15);
      ctx.fillStyle = 'rgba(201,164,79,0.55)'; ctx.fillRect(x + 6, ry, w - 12, 2.5);
    });
    // Vine curling through the bars.
    ctx.strokeStyle = '#2f6b45'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 14, y + h);
    ctx.bezierCurveTo(x + 70, y + 380, x + 8, y + 300, x + 62, y + 216);
    ctx.stroke();
    drawLeafCluster(ctx, x + 40, y + 300, 0.62, 130, t, 1.9);
    drawLeafCluster(ctx, x + w - 30, y + 430, 0.7, 142, t, 4.4);
  }
  ctx.restore();
  archPath(ctx, x, y, w, h);
  ctx.strokeStyle = '#0d1411'; ctx.lineWidth = 5; ctx.stroke();

  if (!flags.gateOpen) {
    // Lock number three: the moon dial and the keyhole beneath it.
    drawMoonDialFace(ctx, x + w / 2, y + 238, 66, state.moonPhase, t);
    brassPlate(ctx, x + 54, y + 316, 130, 25, 'MOON DIAL', 13.5);
    const kx = x + w / 2, ky = y + 392;
    const plate = ctx.createRadialGradient(kx - 8, ky - 10, 4, kx, ky, 34);
    plate.addColorStop(0, '#e8c97a'); plate.addColorStop(1, '#8a6527');
    ctx.fillStyle = plate; ctx.beginPath(); ctx.arc(kx, ky, 31, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#5d430f'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#1a1206';
    ctx.beginPath(); ctx.arc(kx, ky - 6, 8, 0, 6.29); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(kx - 6, ky - 2); ctx.lineTo(kx + 6, ky - 2); ctx.lineTo(kx + 9, ky + 18); ctx.lineTo(kx - 9, ky + 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; ctx.font = '700 13.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(state.items.includes('key') ? 'the brass key fits here' : 'a moon-stamped keyhole', kx, ky + 52);
  }
}

function drawForegroundPlants(ctx, t) {
  // Hanging vines from the top corners.
  [[30, 0], [120, 1.7], [1150, 3.1], [1246, 5.0]].forEach(([vx, phase]) => {
    const sway = Math.sin(t * 0.7 + phase) * 5;
    ctx.strokeStyle = '#24513a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(vx, ROOM_TOP);
    ctx.quadraticCurveTo(vx + sway, 150, vx + sway * 1.6, 228); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ly = 84 + i * 26, lx = vx + sway * (i / 5) * 1.5;
      ctx.fillStyle = `hsl(${128 + i * 6},46%,${20 + i * 2.4}%)`;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(i % 2 ? 0.8 : -0.8);
      ctx.beginPath(); ctx.ellipse(13, 0, 15, 6, 0, 0, 6.29); ctx.fill(); ctx.restore();
    }
  });
  // Ferns in the near corners frame the room.
  drawPot(ctx, 6, 566, 74, 46, '#5a4632');
  drawLeafCluster(ctx, 42, 568, 1.25, 138, t, 0.4);
  drawPot(ctx, 1196, 570, 76, 42, '#5a4632');
  drawLeafCluster(ctx, 1234, 572, 1.15, 126, t, 2.6);
  drawLeafCluster(ctx, 368, 606, 0.9, 144, t, 3.8);
}

function drawLightShaftsDustAndFlies(ctx, t, escaped) {
  // Moonlight shafts slanting from the centre arch.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const shaft = ctx.createLinearGradient(560, 90, 900, 612);
  shaft.addColorStop(0, escaped ? 'rgba(255,200,140,0.12)' : 'rgba(190,215,255,0.085)');
  shaft.addColorStop(1, 'rgba(190,215,255,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(540, 84); ctx.lineTo(760, 84); ctx.lineTo(1010, 612); ctx.lineTo(700, 612);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(120, 110); ctx.lineTo(300, 110); ctx.lineTo(520, 612); ctx.lineTo(300, 612);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  for (const d of DUST) {
    const dx = d.x + Math.sin(t * d.sp + d.p) * 14;
    const dy = d.y + Math.cos(t * d.sp * 0.7 + d.p) * 10;
    ctx.fillStyle = 'rgba(240,240,220,0.35)';
    ctx.beginPath(); ctx.arc(dx, dy, d.r, 0, 6.29); ctx.fill();
  }
  for (const f of FLIES) {
    const fx = f.x + Math.sin(t * f.sp + f.p) * 26;
    const fy = f.y + Math.cos(t * f.sp * 1.3 + f.p) * 16;
    const glowA = Math.max(0, Math.sin(t * 1.6 + f.p * 3));
    ctx.fillStyle = `rgba(255,240,150,${0.15 + glowA * 0.75})`;
    ctx.shadowColor = '#ffec96'; ctx.shadowBlur = 9 * glowA;
    ctx.beginPath(); ctx.arc(fx, fy, 2.3, 0, 6.29); ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function drawHoverGlow(ctx, state) {
  const spot = HOTSPOTS.find((s) => s.id === state.hover);
  if (!spot || state.overlay || state.screen !== 'play') return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,106,0.9)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  roundedRect(ctx, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 12); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '700 15px Georgia, serif';
  const tw = ctx.measureText(spot.label).width + 22;
  const lx = Math.min(VIEW_W - tw - 8, Math.max(8, spot.x + spot.w / 2 - tw / 2));
  const ly = Math.max(ROOM_TOP + 6, spot.y - 34);
  ctx.fillStyle = 'rgba(16,22,32,0.88)';
  roundedRect(ctx, lx, ly, tw, 26, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(spot.label, lx + tw / 2, ly + 14);
  ctx.restore();
}

// The whole room, one frame. `state` carries flags/items/dials/phase/hover.
export function drawGlasshouseRoom(ctx, state, t) {
  drawNightSkyAndMoon(ctx, t, state.flags.gateOpen);
  drawGlasshouseFrame(ctx);
  drawWallChart(ctx);
  drawPlaqueAndShelf(ctx, state, t);
  drawSeedVault(ctx, state, t);
  drawFuseBox(ctx, state, t);
  drawDeskAndDrawer(ctx, state, t);
  drawMoonflowerAndCan(ctx, state, t);
  drawTelescope(ctx, t);
  drawIronGate(ctx, state, t);
  drawForegroundPlants(ctx, t);
  drawLightShaftsDustAndFlies(ctx, t, state.flags.gateOpen);
  // Vignette to hold the eye in the room.
  const vig = ctx.createRadialGradient(640, 340, 380, 640, 340, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(2,4,12,0.5)');
  ctx.fillStyle = vig; ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  drawHoverGlow(ctx, state);
}
