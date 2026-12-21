// overlays.js — close-ups the player leans into: the wall chart, the drawer
// padlock's three dials, the vault keypad, the gate moon dial, the plaque
// through the lens, the journal, plus title and escape screens.

import { MOON_PHASES, GATE_PHASE, PLAQUE_TEXT, formatClock } from './puzzles.js';
import { roundedRect, brassPlate, drawChartContent, drawMoonDialFace, drawMoonPhase, VIEW_W, VIEW_H } from './room-art.js';
import { drawItemIcon, wrapText } from './inventory.js';

// Geometry shared by drawing and hit-testing.
export const DRAWER_DIAL_CENTRES = [500, 640, 780].map((x) => ({ x, y: 368, r: 62 }));
export const KEYPAD_GRID = { x: 428, y: 262, cellW: 88, cellH: 62, gap: 12 };
export const GATE_DIAL = { x: 528, y: 352, r: 148 };
const KEYPAD_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(4,8,18,0.58)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function panel(ctx, x, y, w, h, title, showClose = true) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#26303f'); g.addColorStop(1, '#161e2a');
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundedRect(ctx, x + 8, y + 12, w, h, 18); ctx.fill();
  ctx.fillStyle = g; roundedRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,79,0.4)'; ctx.lineWidth = 1.5;
  roundedRect(ctx, x + 9, y + 9, w - 18, h - 18, 13); ctx.stroke();
  if (title) {
    ctx.fillStyle = '#ffe9a8'; ctx.font = '700 27px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, x + w / 2, y + 38);
  }
  if (!showClose) return;
  // Close cross.
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 17, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✕', x + w - 34, y + 35);
}

function bigButton(ctx, x, y, w, h, label, enabled = true, accent = false) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (!enabled) { g.addColorStop(0, '#3a414c'); g.addColorStop(1, '#262c35'); }
  else if (accent) { g.addColorStop(0, '#3f8f5a'); g.addColorStop(1, '#256b3e'); }
  else { g.addColorStop(0, '#6b5226'); g.addColorStop(1, '#46351a'); }
  ctx.fillStyle = g; roundedRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = enabled ? '#ffd76a' : '#55606e'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = enabled ? '#fff6da' : '#9aa5b2';
  ctx.font = '700 20px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

export function drawTitleScreen(ctx, t) {
  dimRoom(ctx);
  const x = 290, y = 92, w = 700, h = 500;
  panel(ctx, x, y, w, h, null, false);
  drawMoonPhase(ctx, 640, 196, 52, GATE_PHASE, '#fdf3d0', '#232c47');
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText('The Glasshouse', 640, 292);
  ctx.font = 'italic 700 40px Georgia, serif';
  ctx.fillText('at Midnight', 640, 342);
  ctx.fillStyle = 'rgba(232,220,192,0.95)';
  ctx.font = '17.5px Georgia, serif'; ctx.textAlign = 'left';
  wrapText(ctx, 'Locked in after closing time, among the prize blooms. Three locks stand between you and the dawn garden: a drawer that remembers the garden, a vault that wakes when fed, and a gate that opens only under tonight\u2019s moon.', 390, 392, 500, 25);
  ctx.font = '700 16px Georgia, serif'; ctx.fillStyle = '#bcd6f2'; ctx.textAlign = 'center';
  ctx.fillText('🖱 Click to explore & use items    ⌨ Digits · ← → dials · H hint · J journal', 640, 486);
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
  ctx.save(); ctx.globalAlpha = pulse;
  bigButton(ctx, 520, 512, 240, 56, '🌙  Begin escaping', true, true);
  ctx.restore();
}

export function drawPosterCloseUp(ctx) {
  dimRoom(ctx);
  panel(ctx, 262, 84, 756, 540, 'The clue in plain sight');
  drawChartContent(ctx, 306, 140, 668, 400, true);
  ctx.fillStyle = 'rgba(232,220,192,0.95)';
  ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Heights for the drawer. A circled moon for the gate. Esc to step back.', 640, 578);
}

export function drawDrawerLockCloseUp(ctx, state) {
  dimRoom(ctx);
  const x = 322, y = 118, w = 636, h = 470;
  panel(ctx, x, y, w, h, '🔒  Prize drawer — three-dial padlock');
  ctx.fillStyle = 'rgba(232,220,192,0.92)';
  ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('“The drawer remembers the garden.”  Click ▲ ▼, or use ← → and ↑ ↓.', 640, y + 78);

  // Shackle and body.
  ctx.strokeStyle = '#cfd6df'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(640, 300, 118, Math.PI, 0); ctx.stroke();
  const body = ctx.createLinearGradient(420, 300, 860, 300);
  body.addColorStop(0, '#8a6527'); body.addColorStop(0.5, '#d8b25e'); body.addColorStop(1, '#8a6527');
  ctx.fillStyle = body; roundedRect(ctx, 414, 292, 452, 168, 20); ctx.fill();
  ctx.strokeStyle = '#5d430f'; ctx.lineWidth = 3.5; ctx.stroke();

  const names = ['FERN', 'ORCHID', 'PALM'];
  DRAWER_DIAL_CENTRES.forEach((c, i) => {
    // Chevron buttons.
    [[c.y - 96, '▲'], [c.y + 96, '▼']].forEach(([cy, glyph]) => {
      ctx.fillStyle = '#26303f';
      ctx.beginPath(); ctx.arc(c.x, cy, 21, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#ffe9a8'; ctx.font = '700 16px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(glyph, c.x, cy + 1);
    });
    // Wheel with neighbours peeking.
    ctx.fillStyle = '#1d2430'; roundedRect(ctx, c.x - 42, c.y - 62, 84, 124, 12); ctx.fill();
    ctx.strokeStyle = '#0d1117'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,233,168,0.4)'; ctx.font = '700 30px Georgia, serif';
    ctx.fillText(String((state.dials[i] + 9) % 10), c.x, c.y - 40);
    ctx.fillText(String((state.dials[i] + 1) % 10), c.x, c.y + 42);
    ctx.fillStyle = state.activeDial === i ? '#ffd76a' : '#ffe9a8';
    ctx.font = '700 58px Georgia, serif';
    ctx.fillText(String(state.dials[i]), c.x, c.y + 2);
    if (state.activeDial === i) {
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3;
      roundedRect(ctx, c.x - 42, c.y - 62, 84, 124, 12); ctx.stroke();
    }
    ctx.fillStyle = '#43300f'; ctx.font = '700 15px Georgia, serif';
    ctx.fillText(names[i], c.x, c.y + 82);
  });

  bigButton(ctx, 530, 496, 220, 54, 'Try the lock  ⏎', true, true);
  if (state.overlayMessage) {
    ctx.fillStyle = '#ffb0a0'; ctx.font = 'italic 700 16.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.overlayMessage, 640, 478);
  }
}

export function drawVaultKeypadCloseUp(ctx, state) {
  dimRoom(ctx);
  const x = 332, y = 96, w = 616, h = 520;
  panel(ctx, x, y, w, h, '🔢  Seed vault keypad');
  ctx.fillStyle = 'rgba(232,220,192,0.92)';
  ctx.font = 'italic 16.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Four digits. Click the keys or type them. ⏎ to try, C to clear.', 640, y + 74);

  // Display.
  const shakeX = state.shake > 0 ? Math.sin(state.shake * 40) * 5 * state.shake : 0;
  ctx.fillStyle = '#0d2b1a'; roundedRect(ctx, 428 + shakeX, 196, 288, 52, 10); ctx.fill();
  ctx.strokeStyle = '#2f9e63'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#7dffb0'; ctx.font = '700 36px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.keypadEntry.padEnd(4, '·').split('').join(' '), 572 + shakeX, 224);

  KEYPAD_LABELS.forEach((lab, i) => {
    const bx = KEYPAD_GRID.x + (i % 3) * (KEYPAD_GRID.cellW + KEYPAD_GRID.gap);
    const by = KEYPAD_GRID.y + Math.floor(i / 3) * (KEYPAD_GRID.cellH + KEYPAD_GRID.gap);
    const isEnter = lab === '⏎', isClear = lab === 'C';
    const g = ctx.createLinearGradient(bx, by, bx, by + KEYPAD_GRID.cellH);
    g.addColorStop(0, isEnter ? '#3f8f5a' : isClear ? '#8a4a3a' : '#556274');
    g.addColorStop(1, isEnter ? '#256b3e' : isClear ? '#63342a' : '#2c3542');
    ctx.fillStyle = g; roundedRect(ctx, bx, by, KEYPAD_GRID.cellW, KEYPAD_GRID.cellH, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f2f7ff'; ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(lab, bx + KEYPAD_GRID.cellW / 2, by + KEYPAD_GRID.cellH / 2 + 1);
  });

  // Journal clue card pinned beside the keypad.
  const cx = 736, cy = 196, cw = 186, ch = 352;
  ctx.fillStyle = '#f3e6c4'; roundedRect(ctx, cx, cy, cw, ch, 10); ctx.fill();
  ctx.strokeStyle = '#8a6527'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#8c2f22'; ctx.beginPath(); ctx.arc(cx + cw / 2, cy + 16, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#43300f'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('📖 Journal', cx + 18, cy + 46);
  ctx.font = '15.5px Georgia, serif';
  let ly = cy + 78;
  const lines = state.flags.plaqueRead
    ? ['Plaque, through', 'the lens:', '', 'ASHWORTH', 'GLASSHOUSE', '', 'EST. 1893', '', '“Its code is the', 'year this house', 'was born.”']
    : ['A drawer note:', '', '“Vault wakes', 'when fed. Its', 'code is the year', 'this house was', 'born.”', '', 'The plaque by', 'the shelf is', 'written small…'];
  for (const line of lines) {
    ctx.font = line.includes('1893') ? '700 24px Georgia, serif' : '15.5px Georgia, serif';
    ctx.fillStyle = line.includes('1893') ? '#7a1f14' : '#43300f';
    ctx.fillText(line, cx + 18, ly);
    ly += line.includes('1893') ? 32 : 23;
  }

  if (state.overlayMessage) {
    ctx.fillStyle = '#ffb0a0'; ctx.font = 'italic 700 16.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.overlayMessage, 572, 578);
  }
}

export function drawGateDialCloseUp(ctx, state, t) {
  dimRoom(ctx);
  const x = 272, y = 92, w = 736, h = 528;
  panel(ctx, x, y, w, h, '🌙  Iron gate — the moon dial');
  ctx.fillStyle = 'rgba(232,220,192,0.92)';
  ctx.font = 'italic 16.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Turn the dial to tonight\u2019s moon (chart, red circle), then turn the key. ← → work too.', 640, y + 74);

  drawMoonDialFace(ctx, GATE_DIAL.x, GATE_DIAL.y, GATE_DIAL.r, state.moonPhase, t);
  // Turn arrows.
  [[GATE_DIAL.x - GATE_DIAL.r - 52, '◀'], [GATE_DIAL.x + GATE_DIAL.r + 52, '▶']].forEach(([ax, glyph]) => {
    ctx.fillStyle = '#26303f'; ctx.beginPath(); ctx.arc(ax, GATE_DIAL.y, 27, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '700 22px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyph, ax, GATE_DIAL.y + 1);
  });
  ctx.fillStyle = '#ffe9a8'; ctx.font = '700 25px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(MOON_PHASES[state.moonPhase], GATE_DIAL.x, GATE_DIAL.y + GATE_DIAL.r + 44);

  // Key side: the brass key, or its absence.
  const kx = 852;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; roundedRect(ctx, kx - 78, 218, 156, 196, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,79,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  if (state.items.includes('key')) {
    drawItemIcon(ctx, 'key', kx, 282, 1.7);
    ctx.fillStyle = '#e8dcc0'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Brass key', kx, 336);
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('moon-stamped bow', kx, 360);
  } else {
    ctx.fillStyle = 'rgba(232,220,192,0.5)'; ctx.font = '700 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('🗝 ?', kx, 288);
    ctx.font = 'italic 14.5px Georgia, serif'; ctx.textAlign = 'left';
    wrapText(ctx, 'No key yet. Something in this room is guarding one.', kx - 62, 332, 128, 20);
  }
  bigButton(ctx, kx - 92, 440, 184, 56, '🗝 Turn the key', state.items.includes('key'), true);
  if (state.overlayMessage) {
    ctx.fillStyle = '#ffb0a0'; ctx.font = 'italic 700 16px Georgia, serif'; ctx.textAlign = 'left';
    wrapText(ctx, state.overlayMessage, kx - 100, 530, 204, 21);
  }
}

export function drawPlaqueThroughLens(ctx) {
  dimRoom(ctx);
  panel(ctx, 352, 128, 576, 430, '🔍  Through the brass lens');
  // Magnified plaque inside a lens circle.
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 348, 158, 0, 6.29); ctx.clip();
  const g = ctx.createLinearGradient(482, 190, 798, 506);
  g.addColorStop(0, '#e8c97a'); g.addColorStop(0.5, '#c9a44f'); g.addColorStop(1, '#96702c');
  ctx.fillStyle = g; ctx.fillRect(482, 190, 316, 316);
  ctx.fillStyle = '#43300f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('ASHWORTH', 640, 300);
  ctx.fillText('GLASSHOUSE', 640, 340);
  ctx.fillStyle = '#7a1f14'; ctx.font = '700 44px Georgia, serif';
  ctx.fillText('EST. 1893', 640, 402);
  ctx.restore();
  ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(640, 348, 158, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 348, 140, Math.PI * 1.05, Math.PI * 1.4); ctx.stroke();
  ctx.fillStyle = 'rgba(232,220,192,0.95)';
  ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('The year this house was born. Noted in your journal (J).', 640, 532);
  void PLAQUE_TEXT;
}

export function drawJournal(ctx, state) {
  dimRoom(ctx);
  const x = 392, y = 104, w = 496, h = 512;
  ctx.fillStyle = '#f3e6c4'; roundedRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#8a6527'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,101,39,0.5)'; ctx.lineWidth = 1.5;
  roundedRect(ctx, x + 10, y + 10, w - 20, h - 20, 10); ctx.stroke();
  ctx.fillStyle = '#43300f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('📖  Field Journal', 640, y + 44);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 17, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '700 17px Georgia, serif';
  ctx.fillText('✕', x + w - 34, y + 35);

  const entries = [];
  entries.push(state.flags.posterRead
    ? '✿ Chart: fern 4 · orchid 7 · palm 2. Tonight\u2019s moon circled red — waxing gibbous.'
    : '✿ The wall chart is hiding in plain sight. (Click it.)');
  if (state.flags.drawerOpen) entries.push('✿ Drawer note: “Vault wakes when fed. Its code is the year this house was born.”');
  if (state.flags.plaqueRead) entries.push('✿ Plaque through the lens: ASHWORTH GLASSHOUSE · EST. 1893.');
  if (state.flags.fuseIn) entries.push('✿ Fuse seated. The vault keypad glows green.');
  if (state.items.includes('key')) entries.push('✿ Brass key in hand. The gate wants tonight\u2019s moon first, then the key.');
  if (state.flags.watered) entries.push('✿ Watered the moonflower. It bloomed for you. (+150)');
  entries.push('✿ Objective: ' + state.objective);

  ctx.textAlign = 'left';
  let ly = y + 102;
  for (const entry of entries) {
    ctx.fillStyle = '#43300f'; ctx.font = '17px Georgia, serif';
    ly = wrapText(ctx, entry, x + 38, ly, w - 76, 24) + 34;
  }
  ctx.fillStyle = '#6b4d1c'; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Esc or J to close · H for a hint', 640, y + h - 30);
}

export function drawEscapeScreen(ctx, state, t) {
  // Panel on the left so the open gate and dawn stay visible on the right.
  const x = 56, y = 108, w = 560, h = 452;
  panel(ctx, x, y, w, h, null, false);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 46px Georgia, serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('🌅 You escaped!', x + w / 2, y + 62);
  ctx.font = 'italic 18px Georgia, serif'; ctx.fillStyle = 'rgba(232,220,192,0.95)'; ctx.textAlign = 'left';
  wrapText(ctx, 'The gate sighs open on the dawn garden. Behind you, the moonflower keeps blooming — and the chart keeps its secrets for the next keeper.', x + 56, y + 112, w - 112, 26);

  // Stars.
  for (let i = 0; i < 3; i++) {
    const sx = x + w / 2 + (i - 1) * 92, sy = y + 218 + (i === 1 ? -16 : 0);
    const lit = i < state.stars;
    ctx.save(); ctx.translate(sx, sy);
    if (lit) { ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 22 + Math.sin(t * 3 + i) * 6; }
    ctx.fillStyle = lit ? '#ffd76a' : 'rgba(160,170,185,0.35)';
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? 38 : 16;
      const a = -Math.PI / 2 + (p / 10) * Math.PI * 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  ctx.fillStyle = '#e8dcc0'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText(`⏱ Time  ${formatClock(state.elapsed)}      💡 Hints  ${state.hintsUsed}`, x + w / 2, y + 300);
  ctx.fillText(`🏆 Score  ${state.score}` + (state.flags.watered ? '  ·  moonflower +150' : ''), x + w / 2, y + 338);
  ctx.font = 'italic 15.5px Georgia, serif'; ctx.fillStyle = 'rgba(232,220,192,0.85)';
  ctx.fillText(state.stars === 3 ? 'A keeper\u2019s escape. The garden approves.'
    : state.stars === 2 ? 'Out before the kettle boiled. Nicely done.'
    : 'Out is out. The dawn does not grade on style.', x + w / 2, y + 374);
  bigButton(ctx, x + w / 2 - 130, y + 392, 260, 48, '↺  Play again (R)', true, true);
}

// One hit-test for every overlay: returns an action string or null.
export function overlayActionAt(state, x, y) {
  const near = (cx, cy, r) => Math.hypot(x - cx, y - cy) <= r;
  const inRect = (rx, ry, rw, rh) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
  if (state.screen === 'title') return inRect(520, 512, 240, 56) ? 'start' : null;
  if (state.screen === 'escaped') return inRect(206, 500, 260, 48) ? 'restart' : null;
  switch (state.overlay) {
    case 'poster': return near(954, 118, 22) ? 'close' : null;
    case 'plaque': return near(894, 162, 22) ? 'close' : null;
    case 'journal': return near(854, 138, 22) ? 'close' : null;
    case 'drawer': {
      if (near(924, 152, 22)) return 'close';
      if (inRect(530, 496, 220, 54)) return 'drawer-try';
      for (let i = 0; i < 3; i++) {
        const c = DRAWER_DIAL_CENTRES[i];
        if (near(c.x, c.y - 96, 26)) return 'dial-up-' + i;
        if (near(c.x, c.y + 96, 26)) return 'dial-down-' + i;
        if (inRect(c.x - 42, c.y - 62, 84, 124)) return 'dial-focus-' + i;
      }
      return null;
    }
    case 'keypad': {
      if (near(914, 130, 22)) return 'close';
      for (let i = 0; i < 12; i++) {
        const bx = KEYPAD_GRID.x + (i % 3) * (KEYPAD_GRID.cellW + KEYPAD_GRID.gap);
        const by = KEYPAD_GRID.y + Math.floor(i / 3) * (KEYPAD_GRID.cellH + KEYPAD_GRID.gap);
        if (inRect(bx, by, KEYPAD_GRID.cellW, KEYPAD_GRID.cellH)) return 'key-' + KEYPAD_LABELS[i];
      }
      return null;
    }
    case 'gate': {
      if (near(974, 126, 22)) return 'close';
      if (near(GATE_DIAL.x - GATE_DIAL.r - 52, GATE_DIAL.y, 32)) return 'moon-prev';
      if (near(GATE_DIAL.x + GATE_DIAL.r + 52, GATE_DIAL.y, 32)) return 'moon-next';
      if (inRect(760, 440, 184, 56)) return 'gate-key';
      if (near(GATE_DIAL.x, GATE_DIAL.y, GATE_DIAL.r)) return 'moon-next';
      return null;
    }
    default: return null;
  }
}

export function drawActiveOverlay(ctx, state, t) {
  if (state.screen === 'title') { drawTitleScreen(ctx, t); return; }
  if (state.screen === 'escaped') { drawEscapeScreen(ctx, state, t); return; }
  switch (state.overlay) {
    case 'poster': drawPosterCloseUp(ctx); break;
    case 'drawer': drawDrawerLockCloseUp(ctx, state); break;
    case 'keypad': drawVaultKeypadCloseUp(ctx, state); break;
    case 'gate': drawGateDialCloseUp(ctx, state, t); break;
    case 'plaque': drawPlaqueThroughLens(ctx); break;
    case 'journal': drawJournal(ctx, state); break;
    default: break;
  }
}

export { brassPlate };
