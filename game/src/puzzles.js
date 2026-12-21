// puzzles.js — the lock chain of The Glasshouse at Midnight: codes, clues,
// objectives, tiered hints and scoring. Pure logic, no DOM, so it can be
// unit-tested in Node exactly as the browser runs it.

// Lock 1: the desk drawer's three-dial padlock. The numbers are the heights
// of the three prize blooms on the wall chart, left to right.
export const DRAWER_CODE = [4, 7, 2];
export const PRIZE_BLOOMS = [
  { name: 'FERN', height: 4, colour: '#5fae6e' },
  { name: 'ORCHID', height: 7, colour: '#c97bb8' },
  { name: 'PALM', height: 2, colour: '#3f8f7a' },
];

// Lock 2: the seed vault's four-digit keypad. The code is the year on the
// brass plaque, readable only through the desk lens, and the keypad is dead
// until the drawer's fuse is seated in the fuse box.
export const VAULT_CODE = '1893';
export const PLAQUE_TEXT = 'ASHWORTH GLASSHOUSE · EST. 1893';

// Lock 3: the iron gate. Its moon dial must wear tonight's phase — the one
// circled in red on the chart — before the brass key will turn.
export const MOON_PHASES = [
  'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
  'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent',
];
export const GATE_PHASE = 3; // Waxing Gibbous

export const ITEM_DEFS = {
  can:  { name: 'Watering can', blurb: 'Still half full. Something in here is thirsty.' },
  lens: { name: 'Brass lens',   blurb: 'For reading what the house whispers small.' },
  fuse: { name: 'Ceramic fuse', blurb: 'Heavy, warm from the drawer. The vault is hungry.' },
  key:  { name: 'Brass key',    blurb: 'Moon-stamped bow. It wants the iron gate.' },
};

export function checkDrawerDials(dials) {
  return dials.length === 3 && dials.every((d, i) => d === DRAWER_CODE[i]);
}

export function checkVaultKeypad(entry) {
  return entry === VAULT_CODE;
}

export function checkGateMoonDial(phaseIndex, hasBrassKey) {
  return hasBrassKey && phaseIndex === GATE_PHASE;
}

// The objective line: always the next honest step, so nobody is ever stuck
// wondering what the room wants.
export function nextObjective(flags, items) {
  if (flags.gateOpen) return 'You are out. The garden keeps your secret.';
  if (items.includes('key')) return 'Set the gate dial to tonight\u2019s moon, then turn the brass key.';
  if (flags.vaultOpen) return 'Take what the seed vault was guarding.';
  if (flags.fuseIn && flags.plaqueRead) return 'The keypad glows. Enter the year the house was born.';
  if (flags.fuseIn) return 'The keypad glows. Somewhere, a year is written small.';
  if (items.includes('fuse')) return 'Seat the fuse in the box beside the seed vault.';
  if (flags.drawerOpen) return 'Take the fuse from the drawer.';
  if (flags.posterRead) return 'The drawer remembers the garden. Set its three dials.';
  return 'Read the room: the chart on the wall is hiding in plain sight.';
}

// Tiered hints: gentle nudge first, plain answer last. `stage` is how many
// hints the player has already spent on the current lock.
export function hintForLock(flags, items, stage) {
  let tiers;
  if (!flags.drawerOpen) {
    tiers = [
      'The chart is not decoration. The drawer remembers the garden.',
      'Three prize blooms, three dials. Heights, left to right.',
      'Fern, orchid, palm: set the drawer dials to 4 – 7 – 2.',
    ];
  } else if (!flags.fuseIn) {
    tiers = [
      'The vault keypad is dark. Dark things here want feeding.',
      'Select the fuse, then click the little box beside the vault.',
      'Click the fuse in your inventory, then the fuse box on the wall.',
    ];
  } else if (!flags.vaultOpen) {
    tiers = [
      'A note said the code is the year this house was born.',
      'The brass plaque by the shelf is written very small. The lens helps.',
      'Read the plaque through the lens: EST. 1893. Type 1893 on the keypad.',
    ];
  } else if (!flags.gateOpen) {
    tiers = [
      'The gate dial is a moon. Tonight\u2019s moon is circled on the chart.',
      'Turn the dial until the lit face matches the red circle, then use the key.',
      'Set the dial to Waxing Gibbous, then turn the brass key.',
    ];
  } else {
    tiers = ['Breathe. You did it.'];
  }
  return tiers[Math.min(stage, tiers.length - 1)];
}

export function computeEscapeScore(elapsedSeconds, hintsUsed, wateredMoonflower) {
  let score = 1000;
  score -= Math.min(500, Math.floor(elapsedSeconds / 6)); // gentle time pressure
  score -= hintsUsed * 60;
  if (wateredMoonflower) score += 150; // kindness to the garden pays
  return Math.max(100, score);
}

export function starsForScore(score) {
  if (score >= 850) return 3;
  if (score >= 600) return 2;
  return 1;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
