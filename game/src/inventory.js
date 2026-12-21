// inventory.js — the found-items bar along the bottom: drawn icons with
// names, click-to-select, the selected item's story, and the hint / journal
// / sound / restart buttons.

import { ITEM_DEFS } from './puzzles.js';
import { roundedRect, drawWateringCanShape, drawBrassKeyShape, VIEW_W } from './room-art.js';

export const BAR_Y = 612;
const SLOT_W = 96, SLOT_H = 86, SLOT_GAP = 14, SLOT_X = 176, SLOT_Y = 622;
const ALL_ITEMS = ['can', 'lens', 'fuse', 'key'];

export const BAR_BUTTONS = [
  { id: 'hint',    x: 1006, y: 626, w: 118, h: 36, label: '💡 Hint  (H)' },
  { id: 'journal', x: 1136, y: 626, w: 118, h: 36, label: '📖 Journal (J)' },
  { id: 'sound',   x: 1006, y: 670, w: 118, h: 36, label: '🔊 Sound (M)' },
  { id: 'restart', x: 1136, y: 670, w: 118, h: 36, label: '↺ Restart (R)' },
];

export function inventorySlotAt(x, y, items) {
  for (let i = 0; i < ALL_ITEMS.length; i++) {
    const sx = SLOT_X + i * (SLOT_W + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT_W && y >= SLOT_Y && y <= SLOT_Y + SLOT_H) {
      const id = ALL_ITEMS[i];
      return items.includes(id) ? id : null;
    }
  }
  return null;
}

export function barButtonAt(x, y) {
  const b = BAR_BUTTONS.find((btn) => x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h);
  return b ? b.id : null;
}

export function drawItemIcon(ctx, id, cx, cy, s = 1) {
  if (id === 'can') { drawWateringCanShape(ctx, cx, cy - 8 * s, 0.92 * s); return; }
  if (id === 'key') { drawBrassKeyShape(ctx, cx, cy, 1.25 * s); return; }
  if (id === 'lens') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(-0.6);
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(15, 15); ctx.lineTo(36, 36); ctx.stroke();
    ctx.fillStyle = 'rgba(180,225,255,0.45)';
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
    ctx.restore();
    return;
  }
  if (id === 'fuse') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    const g = ctx.createLinearGradient(-30, 0, 30, 0);
    g.addColorStop(0, '#d9c49a'); g.addColorStop(0.5, '#f7ecd2'); g.addColorStop(1, '#c4a878');
    ctx.fillStyle = g; roundedRect(ctx, -32, -14, 64, 28, 9); ctx.fill();
    ctx.strokeStyle = '#8a6527'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#b98f3e'; ctx.fillRect(-32, -14, 13, 28); ctx.fillRect(19, -14, 13, 28);
    ctx.fillStyle = '#7a1f14'; ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('FUSE', 0, 1);
    ctx.restore();
  }
}

export function drawInventoryBar(ctx, state) {
  const g = ctx.createLinearGradient(0, BAR_Y, 0, 720);
  g.addColorStop(0, '#2a2118'); g.addColorStop(1, '#171208');
  ctx.fillStyle = g; ctx.fillRect(0, BAR_Y, VIEW_W, 720 - BAR_Y);
  ctx.fillStyle = '#c9a44f'; ctx.fillRect(0, BAR_Y, VIEW_W, 3);

  ctx.fillStyle = '#e8c97a';
  ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🎒 INVENTORY', 22, 648);
  ctx.fillStyle = 'rgba(232,220,192,0.75)';
  ctx.font = 'italic 13.5px Georgia, serif';
  ctx.fillText('click an item,', 22, 674);
  ctx.fillText('then click its place', 22, 692);

  ALL_ITEMS.forEach((id, i) => {
    const sx = SLOT_X + i * (SLOT_W + SLOT_GAP);
    const owned = state.items.includes(id);
    const selected = state.selected === id;
    const sg = ctx.createLinearGradient(sx, SLOT_Y, sx, SLOT_Y + SLOT_H);
    sg.addColorStop(0, selected ? '#5d4a22' : '#33291c');
    sg.addColorStop(1, selected ? '#42341a' : '#241c11');
    ctx.fillStyle = sg; roundedRect(ctx, sx, SLOT_Y, SLOT_W, SLOT_H, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : owned ? '#8a6527' : 'rgba(138,101,39,0.4)';
    ctx.lineWidth = selected ? 3.5 : 2; ctx.stroke();
    if (selected) {
      ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 14;
      roundedRect(ctx, sx, SLOT_Y, SLOT_W, SLOT_H, 10); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    if (owned) {
      drawItemIcon(ctx, id, sx + SLOT_W / 2, SLOT_Y + 34, 0.8);
      ctx.fillStyle = selected ? '#ffe9a8' : '#e8dcc0';
      ctx.font = '700 14.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[id].name, sx + SLOT_W / 2, SLOT_Y + SLOT_H - 13);
    } else {
      ctx.fillStyle = 'rgba(232,220,192,0.28)';
      ctx.font = '700 26px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('· ? ·', sx + SLOT_W / 2, SLOT_Y + 36);
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillText('not found yet', sx + SLOT_W / 2, SLOT_Y + SLOT_H - 13);
    }
  });

  // Selected item's story, or a gentle prompt.
  const tx = 648;
  if (state.selected && state.items.includes(state.selected)) {
    ctx.fillStyle = '#ffe9a8'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(ITEM_DEFS[state.selected].name + ' — selected', tx, 642);
    ctx.fillStyle = 'rgba(232,220,192,0.92)'; ctx.font = 'italic 15px Georgia, serif';
    wrapText(ctx, ITEM_DEFS[state.selected].blurb, tx, 668, 336, 20);
  } else {
    ctx.fillStyle = 'rgba(232,220,192,0.85)'; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'left';
    wrapText(ctx, 'Three locks: drawer dials, vault keypad, gate moon dial. The chart on the wall knows more than it says.', tx, 648, 336, 21);
  }

  for (const btn of BAR_BUTTONS) {
    const label = btn.id === 'sound' && state.muted ? '🔇 Muted (M)' : btn.label;
    const bg = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
    bg.addColorStop(0, '#4a3a20'); bg.addColorStop(1, '#2e2413');
    ctx.fillStyle = bg; roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 9); ctx.fill();
    ctx.strokeStyle = '#c9a44f'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '700 14.5px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy); line = word; cy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}
