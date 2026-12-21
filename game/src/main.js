// main.js — game state, input routing, the HUD, and the lock-chain logic
// that ties room, inventory and overlays together. Also stages the four
// deterministic ?shot=N scenes used for the entry screenshots, through the
// game's own state and renderer.

import {
  checkDrawerDials, checkVaultKeypad, checkGateMoonDial, nextObjective,
  hintForLock, computeEscapeScore, starsForScore, formatClock, MOON_PHASES,
} from './puzzles.js';
import { drawGlasshouseRoom, HOTSPOTS, roundedRect, VIEW_W, VIEW_H } from './room-art.js';
import { drawInventoryBar, inventorySlotAt, barButtonAt } from './inventory.js';
import { drawActiveOverlay, overlayActionAt } from './overlays.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function freshState() {
  return {
    screen: 'title',           // title | play | escaped
    overlay: null,             // poster | drawer | keypad | gate | plaque | journal
    overlayMessage: '',
    items: [],
    selected: null,
    flags: {
      posterRead: false, drawerOpen: false, fuseIn: false,
      plaqueRead: false, vaultOpen: false, watered: false, gateOpen: false,
    },
    dials: [0, 0, 0],
    activeDial: 0,
    keypadEntry: '',
    moonPhase: 0,
    hover: null,
    message: '',
    messageUntil: 0,
    objective: '',
    elapsed: 0,
    hintsUsed: 0,
    hintStage: 0,
    score: 0,
    stars: 0,
    shake: 0,
    muted: false,
    frozenClock: false,
  };
}

let state = freshState();
let lastFrame = performance.now();

function say(message, seconds = 4.5) {
  state.message = message;
  state.messageUntil = performance.now() / 1000 + seconds;
  statusLine.textContent = message;
}

function locksOpened() {
  return (state.flags.drawerOpen ? 1 : 0)
    + (state.flags.vaultOpen ? 1 : 0)
    + (state.flags.gateOpen ? 1 : 0);
}

function giveItem(id, message) {
  if (!state.items.includes(id)) state.items.push(id);
  state.selected = id;
  sfx.playPickup();
  say(message);
}

function openOverlay(name) {
  state.overlay = name;
  state.overlayMessage = '';
  sfx.playClick();
}

function closeOverlay() {
  state.overlay = null;
  state.overlayMessage = '';
  sfx.playClick();
}

function startGame() {
  const keepMuted = state.muted;
  state = freshState();
  state.muted = keepMuted;
  state.screen = 'play';
  say('Locked in. Read the room — the chart on the wall is hiding in plain sight.', 6);
}

function escapeTheGlasshouse() {
  state.flags.gateOpen = true;
  state.overlay = null;
  state.screen = 'escaped';
  state.score = computeEscapeScore(state.elapsed, state.hintsUsed, state.flags.watered);
  state.stars = starsForScore(state.score);
  sfx.playGateCreak();
  sfx.playEscapeChime();
  statusLine.textContent = 'You escaped the glasshouse.';
}

// ---- Room hotspots -------------------------------------------------------

function clickHotspot(id) {
  const { flags, items } = state;
  switch (id) {
    case 'poster':
      flags.posterRead = true;
      openOverlay('poster');
      break;
    case 'drawer':
      if (!flags.drawerOpen) { openOverlay('drawer'); break; }
      if (!items.includes('fuse') && !flags.fuseIn) {
        giveItem('fuse', 'Ceramic fuse taken. The drawer note says: “Vault wakes when fed.”');
      } else {
        say('The note again: “Vault wakes when fed. Its code is the year this house was born.”');
      }
      break;
    case 'lens':
      if (!items.includes('lens')) giveItem('lens', 'Brass lens taken. Small writing, beware.');
      break;
    case 'can':
      if (!items.includes('can')) giveItem('can', 'Watering can taken — still half full.');
      break;
    case 'fusebox':
      if (flags.fuseIn) { say('The fuse hums happily. The vault keypad glows green.'); sfx.playClick(); }
      else if (items.includes('fuse')) {
        flags.fuseIn = true;
        state.items = items.filter((i) => i !== 'fuse');
        if (state.selected === 'fuse') state.selected = null;
        state.hintStage = 0;
        sfx.playFuseSeat();
        say('Fuse seated with a clunk. Across the vault, the keypad wakes: ● LIVE.');
      } else {
        say('An empty fuse slot, labelled FUSE. The vault keypad is dead without one.');
        sfx.playClick();
      }
      break;
    case 'vault':
      if (flags.vaultOpen) {
        if (!items.includes('key')) giveItem('key', 'Brass key taken from the seed vault. The iron gate is waiting.');
        else say('Seed jars, neatly labelled. The keeper was tidy; the lock was not.');
      } else if (flags.fuseIn) {
        openOverlay('keypad');
      } else {
        say('The keypad is dark — ● NO POWER. Its fuse box is on the wall beside the vault.');
        sfx.playWrongBuzz();
      }
      break;
    case 'plaque':
      if (items.includes('lens')) {
        const first = !flags.plaqueRead;
        flags.plaqueRead = true;
        openOverlay('plaque');
        if (first) state.hintStage = 0;
      } else {
        say('A brass plaque, written far too small. Something on the desk could magnify it…');
        sfx.playClick();
      }
      break;
    case 'moonflower':
      if (flags.watered) say('The moonflower glows, smug and gorgeous.');
      else if (items.includes('can')) {
        flags.watered = true;
        sfx.playWaterPour();
        say('You water the moonflower. It blooms on the spot, trumpets of moonlight. (+150)', 6);
      } else say('A moonflower, buds shut tight. Thirsty, by the look of it.');
      break;
    case 'telescope':
      say('Through the telescope: tonight\u2019s moon, fat and gibbous, waxing. Just like the red circle on the chart.', 6);
      sfx.playClick();
      break;
    case 'lamp':
      say('The green lamp hums. Warm light, cool moonlight — the room is showing off.');
      sfx.playClick();
      break;
    case 'gate':
      if (!flags.gateOpen) openOverlay('gate');
      break;
    default:
      break;
  }
}

// ---- Overlay actions -----------------------------------------------------

function turnDrawerDial(index, delta) {
  state.activeDial = index;
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  state.overlayMessage = '';
  sfx.playDialTick();
}

function tryDrawerLock() {
  if (checkDrawerDials(state.dials)) {
    state.flags.drawerOpen = true;
    state.hintStage = 0;
    closeOverlay();
    sfx.playPadlockOpen();
    say('4 – 7 – 2. The padlock springs open! Inside: a ceramic fuse and a note. Click the drawer.', 6);
  } else {
    state.overlayMessage = 'The shackle rattles but holds. The garden disagrees.';
    state.shake = 1;
    sfx.playWrongBuzz();
  }
}

function pressKeypadKey(label) {
  if (label === 'C') {
    state.keypadEntry = '';
    state.overlayMessage = '';
    sfx.playClick();
    return;
  }
  if (label === '⏎') { tryVaultKeypad(); return; }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += label;
    state.overlayMessage = '';
    sfx.playKeypadBeep(label);
    if (state.keypadEntry.length === 4) tryVaultKeypad();
  }
}

function tryVaultKeypad() {
  if (checkVaultKeypad(state.keypadEntry)) {
    state.flags.vaultOpen = true;
    state.hintStage = 0;
    state.keypadEntry = '';
    closeOverlay();
    sfx.playVaultOpen();
    say('1893. Bolts roll back — the seed vault swings open. Something brass glints inside…', 6);
  } else {
    state.overlayMessage = '✕ Wrong year. The keypad buzzes, unimpressed.';
    state.keypadEntry = '';
    state.shake = 1;
    sfx.playWrongBuzz();
  }
}

function turnMoonDial(delta) {
  state.moonPhase = (state.moonPhase + delta + 8) % 8;
  state.overlayMessage = '';
  sfx.playDialTick();
}

function tryGateKey() {
  if (!state.items.includes('key')) {
    state.overlayMessage = 'No key yet — the vault is guarding one.';
    sfx.playWrongBuzz();
    return;
  }
  if (checkGateMoonDial(state.moonPhase, true)) {
    escapeTheGlasshouse();
  } else {
    state.overlayMessage = `The key turns a quarter… and sticks. The dial reads ${MOON_PHASES[state.moonPhase]} — not tonight\u2019s moon.`;
    state.shake = 1;
    sfx.playWrongBuzz();
  }
}

function requestHint() {
  if (state.screen !== 'play') return;
  const hint = hintForLock(state.flags, state.items, state.hintStage);
  state.hintStage += 1;
  state.hintsUsed += 1;
  sfx.playClick();
  say('💡 ' + hint, 7);
}

function handleOverlayAction(action) {
  if (!action) return;
  if (action === 'start') { sfx.wakeAudio(); startGame(); return; }
  if (action === 'restart') { startGame(); return; }
  if (action === 'close') { closeOverlay(); return; }
  if (action.startsWith('dial-up-')) turnDrawerDial(Number(action.slice(8)), 1);
  else if (action.startsWith('dial-down-')) turnDrawerDial(Number(action.slice(10)), -1);
  else if (action.startsWith('dial-focus-')) { state.activeDial = Number(action.slice(11)); sfx.playClick(); }
  else if (action === 'drawer-try') tryDrawerLock();
  else if (action.startsWith('key-')) pressKeypadKey(action.slice(4));
  else if (action === 'moon-next') turnMoonDial(1);
  else if (action === 'moon-prev') turnMoonDial(-1);
  else if (action === 'gate-key') tryGateKey();
}

// ---- Input ---------------------------------------------------------------

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toLogical(event);
  const spot = state.screen === 'play' && !state.overlay
    ? HOTSPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h)
    : null;
  state.hover = spot ? spot.id : null;
  canvas.style.cursor = spot || state.overlay || state.screen !== 'play' ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  sfx.wakeAudio();
  const { x, y } = toLogical(event);

  if (state.screen !== 'play' || state.overlay) {
    handleOverlayAction(overlayActionAt(state, x, y));
    return;
  }

  const button = barButtonAt(x, y);
  if (button === 'hint') { requestHint(); return; }
  if (button === 'journal') { openOverlay('journal'); return; }
  if (button === 'sound') { state.muted = sfx.toggleMute(); say(state.muted ? 'Sound off.' : 'Sound on.'); return; }
  if (button === 'restart') { startGame(); return; }

  const item = inventorySlotAt(x, y, state.items);
  if (item) {
    state.selected = state.selected === item ? null : item;
    sfx.playClick();
    if (state.selected) say(item === 'fuse' ? 'Fuse selected — now click the fuse box beside the vault.'
      : item === 'lens' ? 'Lens selected — now click the brass plaque by the shelf.'
      : item === 'can' ? 'Watering can selected — something here is thirsty.'
      : 'Brass key selected — the iron gate, once its moon is right.');
    return;
  }

  const spot = HOTSPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
  if (spot) clickHotspot(spot.id);
});

window.addEventListener('keydown', (event) => {
  sfx.wakeAudio();
  const key = event.key;
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) { startGame(); return; }
  if (state.screen === 'escaped' && (key === 'r' || key === 'R' || key === 'Enter')) { startGame(); return; }
  if (state.screen !== 'play') return;

  if (key === 'Escape') { if (state.overlay) closeOverlay(); return; }
  if (key === 'h' || key === 'H') { requestHint(); return; }
  if (key === 'j' || key === 'J') {
    if (state.overlay === 'journal') closeOverlay(); else openOverlay('journal');
    return;
  }
  if (key === 'm' || key === 'M') { state.muted = sfx.toggleMute(); say(state.muted ? 'Sound off.' : 'Sound on.'); return; }
  if (key === 'r' || key === 'R') { startGame(); return; }

  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypadKey(key);
    else if (key === 'Backspace') { state.keypadEntry = state.keypadEntry.slice(0, -1); sfx.playClick(); }
    else if (key === 'Enter') tryVaultKeypad();
    else if (key === 'c' || key === 'C') pressKeypadKey('C');
  } else if (state.overlay === 'drawer') {
    if (key === 'ArrowLeft') { state.activeDial = (state.activeDial + 2) % 3; sfx.playDialTick(); }
    else if (key === 'ArrowRight') { state.activeDial = (state.activeDial + 1) % 3; sfx.playDialTick(); }
    else if (key === 'ArrowUp') turnDrawerDial(state.activeDial, 1);
    else if (key === 'ArrowDown') turnDrawerDial(state.activeDial, -1);
    else if (/^[0-9]$/.test(key)) {
      state.dials[state.activeDial] = Number(key);
      state.activeDial = Math.min(2, state.activeDial + 1);
      sfx.playDialTick();
    } else if (key === 'Enter') tryDrawerLock();
  } else if (state.overlay === 'gate') {
    if (key === 'ArrowRight' || key === 'ArrowUp') turnMoonDial(1);
    else if (key === 'ArrowLeft' || key === 'ArrowDown') turnMoonDial(-1);
    else if (key === 'Enter') tryGateKey();
  } else if (!state.overlay && key === 'Enter') {
    // Enter leans into whatever the mouse is hovering.
    if (state.hover) clickHotspot(state.hover);
  }
  if (key.startsWith('Arrow') || key === ' ') event.preventDefault();
});

// ---- HUD and toast -------------------------------------------------------

function drawTopBar() {
  const g = ctx.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, '#1c2735'); g.addColorStop(1, '#111926');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#c9a44f'; ctx.fillRect(0, 54, VIEW_W, 2.5);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('🌙 The Glasshouse at Midnight', 20, 29);

  // Objective pill, centre.
  ctx.font = 'italic 700 16.5px Georgia, serif';
  const label = '🎯 ' + state.objective;
  const tw = Math.min(640, ctx.measureText(label).width + 36);
  const px = 640 - tw / 2;
  ctx.fillStyle = 'rgba(255,215,106,0.13)';
  roundedRect(ctx, px, 9, tw, 38, 19); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
  ctx.fillText(label, 640, 29, tw - 24);

  ctx.fillStyle = '#bcd6f2'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(`🔒 ${locksOpened()}/3    💡 ${state.hintsUsed}    ⏱ ${formatClock(state.elapsed)}`, 1260, 29);
}

function drawMessageToast(now) {
  if (!state.message || now > state.messageUntil || state.overlay) return;
  ctx.font = '700 17px Georgia, serif';
  const tw = Math.min(980, ctx.measureText(state.message).width + 44);
  const x = 640 - tw / 2, y = 564;
  ctx.fillStyle = 'rgba(12,18,28,0.92)';
  roundedRect(ctx, x, y, tw, 42, 21); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 640, y + 22, tw - 30);
}

// ---- Screenshot staging (?shot=1..4) ------------------------------------
// Stages real game states through the same state the player reaches, so the
// entry screenshots are honest renders of play, mid-chain and escaped.

function stageScreenshotScene(n) {
  state = freshState();
  state.screen = 'play';
  state.frozenClock = true;
  const f = state.flags;
  if (n === 1) {
    // Cover: mid-chain, three items in hand, every lock on show.
    state.items = ['can', 'lens', 'fuse'];
    state.selected = 'fuse';
    f.posterRead = true; f.drawerOpen = true; f.watered = true;
    state.dials = [4, 7, 2];
    state.moonPhase = 2;
    state.elapsed = 277;
    say('Fuse in hand — seat it in the box beside the vault.', 9999);
  } else if (n === 2) {
    state.items = ['can', 'lens'];
    f.posterRead = true; f.drawerOpen = true; f.fuseIn = true; f.plaqueRead = true;
    state.keypadEntry = '189';
    state.moonPhase = 2;
    state.elapsed = 342;
    state.overlay = 'keypad';
  } else if (n === 3) {
    state.items = ['can', 'lens', 'key'];
    state.selected = 'key';
    f.posterRead = true; f.drawerOpen = true; f.fuseIn = true;
    f.plaqueRead = true; f.vaultOpen = true; f.watered = true;
    state.moonPhase = 3;
    state.elapsed = 431;
    state.overlay = 'gate';
  } else if (n === 4) {
    state.items = ['can', 'lens', 'key'];
    f.posterRead = true; f.drawerOpen = true; f.fuseIn = true;
    f.plaqueRead = true; f.vaultOpen = true; f.watered = true; f.gateOpen = true;
    state.moonPhase = 3;
    state.elapsed = 468;
    state.hintsUsed = 1;
    state.screen = 'escaped';
    state.score = computeEscapeScore(state.elapsed, state.hintsUsed, true);
    state.stars = starsForScore(state.score);
  }
  state.objective = nextObjective(state.flags, state.items);
}

// ---- Frame loop ----------------------------------------------------------

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) stageScreenshotScene(Number(shotParam));

function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state.screen === 'play' && !state.frozenClock) state.elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);
  state.objective = nextObjective(state.flags, state.items);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const shakeX = state.shake > 0 ? Math.sin(nowMs * 0.09) * 4 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  drawGlasshouseRoom(ctx, state, nowMs / 1000);
  ctx.restore();
  drawInventoryBar(ctx, state);
  drawTopBar();
  drawActiveOverlay(ctx, state, nowMs / 1000);
  drawMessageToast(nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
