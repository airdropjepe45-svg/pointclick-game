// config.js — every tuning number, colour and hotspot in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

export const PALETTE = {
  wallTop: '#4a1010',
  wallBottom: '#200606',
  floor: '#1a0a08',
  wainscot: '#33100c',
  bench: '#6b3a1e',
  benchTop: '#8a4f28',
  benchEdge: '#a8663a',
  safelight: '#ff2e2e',
  safelightSoft: '#ff6b5e',
  safelightGlow: 'rgba(255,46,46,0.28)',
  amber: '#ffb347',
  amberDim: '#c98a2e',
  cream: '#f2e3c6',
  paper: '#efe0bd',
  ink: '#2b1410',
  inkSoft: '#5a3a28',
  panel: '#160404',
  panelEdge: '#7a2a1e',
  trayDev: '#d8c9a8',
  trayStop: '#c96a4a',
  trayFix: '#b8a98a',
  green: '#7fd08a',
  red: '#ff5a4e',
  grey: '#8a7a6a',
};

// Hotspots: what the cursor can answer back to. Rects are in logical coordinates.
// `label` is the short name shown in the always-on pill; `verb` is the default action.
export const HOTSPOTS = [
  { id: 'window', verb: 'LOOK', label: 'Window', x: 52, y: 66, w: 216, h: 150 },
  { id: 'enlarger', verb: 'USE', label: 'Enlarger', x: 96, y: 268, w: 250, h: 210 },
  { id: 'trays', verb: 'USE', label: 'Chemical Trays', x: 400, y: 452, w: 380, h: 108 },
  { id: 'drawer', verb: 'OPEN', label: 'Bench Drawer', x: 424, y: 566, w: 176, h: 74 },
  { id: 'drying', verb: 'LOOK', label: 'Drying Line', x: 812, y: 84, w: 420, h: 120 },
  { id: 'cabinet', verb: 'OPEN', label: 'Wall Cabinet', x: 872, y: 196, w: 188, h: 224 },
  { id: 'ledger', verb: 'READ', label: 'Shop Ledger', x: 902, y: 470, w: 300, h: 82 },
  { id: 'anselm', verb: 'TALK', label: 'Mrs. Anselm', x: 1072, y: 210, w: 150, h: 400 },
];

// Inventory strip geometry (logical coordinates).
export const INVENTORY = { x: 300, y: 664, slotW: 104, slotH: 48, gap: 8 };

// Top bar geometry.
export const TOPBAR = { h: 46 };

// Dialogue box geometry.
export const DIALOGUE = { x: 60, y: 496, w: 1160, h: 156 };

// Chemical timing puzzle: needle sweep speed per roll, green-zone window per step.
export const DEVELOP = {
  steps: ['Developer', 'Stop Bath', 'Fixer'],
  // green zone [from, to] for each step, as a fraction of the gauge.
  zones: [[0.45, 0.65], [0.18, 0.38], [0.62, 0.82]],
  speed: { 1: 0.85, 2: 1.25, 3: 1.6 },
};

// The combination the first photograph hides.
export const DRAWER_CODE = [1, 4];
