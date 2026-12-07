// input.js — every click and hover in the game, routed to the right job.
// Order: title/win buttons, overlays, dialogue, inventory, then hotspots.
// The cursor label ("USE Enlarger", "TALK Mrs. Anselm") is computed here too.

import { DIALOGUE, HOTSPOTS, INVENTORY } from './config.js';
import { addItem, hasItem, openDialogue, setObjective, showToast } from './state.js';
import { HINTS, applyChoice, talkToAnselm } from './dialogue.js';
import { developClick, lockClick, startDevelop } from './puzzles.js';

export const TITLE_BUTTON = { x: 490, y: 470, w: 300, h: 64 };
export const WIN_BUTTON = { x: 490, y: 560, w: 300, h: 64 };
export const HINT_BUTTON = { x: 1144, y: 8, w: 120, h: 30 };
export const PHOTO_MAGNIFY = { x: 540, y: 592, w: 200, h: 48 };
export const PHOTO_RECT = { x: 340, y: 80, w: 600, h: 480 };

// Choice buttons inside the dialogue box: stacked, full-width rows.
export function dialogueChoiceRects(state) {
  const choices = state.dialogue ? state.dialogue.choices : [];
  return choices.map((choice, i) => ({
    id: choice.id,
    x: DIALOGUE.x + 24,
    y: DIALOGUE.y + 92 + i * 40,
    w: DIALOGUE.w - 48,
    h: 34,
  }));
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (inside(x, y, h)) return h;
  }
  return null;
}

function inventorySlotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = {
      x: INVENTORY.x + i * (INVENTORY.slotW + INVENTORY.gap),
      y: INVENTORY.y,
      w: INVENTORY.slotW,
      h: INVENTORY.slotH,
    };
    if (inside(x, y, r)) return state.inventory[i];
  }
  return null;
}

// The one entry point for a click, in logical coordinates.
// `actions` is { startGame, restart } supplied by main.js.
export function handleClick(state, x, y, actions) {
  if (state.screen === 'title') {
    if (inside(x, y, TITLE_BUTTON)) actions.startGame();
    return;
  }
  if (state.screen === 'win') {
    if (inside(x, y, WIN_BUTTON)) actions.restart();
    return;
  }

  // Dialogue eats clicks first: a magnified photograph can open a line while
  // its overlay is still up, and the line must be dismissible.
  if (state.dialogue) {
    for (const r of dialogueChoiceRects(state)) {
      if (inside(x, y, r)) { applyChoice(state, r.id); return; }
    }
    if (state.dialogue.choices.length === 0) {
      state.dialogue = null;
    }
    return;
  }

  // Overlays eat clicks next.
  if (state.overlay === 'develop') { developClick(state, x, y); return; }
  if (state.overlay === 'lock') { lockClick(state, x, y); return; }
  if (state.overlay === 'photo') {
    if (inside(x, y, PHOTO_MAGNIFY)) {
      state.photoView.magnified = !state.photoView.magnified;
      if (state.photoView.magnified) applyMagnifyReveal(state);
    } else if (!inside(x, y, PHOTO_RECT)) {
      state.overlay = null;
      state.photoView = null;
    }
    return;
  }

  // Hint button in the top bar (only when nothing else eats the click).
  if (inside(x, y, HINT_BUTTON)) {
    showToast(state, HINTS[state.objectiveKey] || state.objective, 4200);
    return;
  }

  // Inventory: select or deselect an item.
  const item = inventorySlotAt(state, x, y);
  if (item) {
    state.selected = state.selected === item ? null : item;
    return;
  }

  // Hotspots.
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    actOnHotspot(state, hotspot.id);
    return;
  }

  // Clicked empty space: deselect.
  state.selected = null;
}

// What the magnifier reveals in each photograph, the first time it is used.
function applyMagnifyReveal(state) {
  const photo = state.photoView.photo;
  if (photo === 1 && !state.flags.sawNumber) {
    state.flags.sawNumber = true;
    setObjective(state, 'drawer');
    openDialogue(state, 'Sana',
      'There — in the window of the house. A number, painted on the door: 14. The drawer under the bench has a two-number lock.',
      []);
  } else if (photo === 2) {
    openDialogue(state, 'Sana',
      'A silver locket, glinting in the boy’s coat pocket. He is no jeweller. Mrs. Anselm should see this.',
      []);
  } else if (photo === 3 && !state.flags.locketRevealed) {
    state.flags.locketRevealed = true;
    openDialogue(state, 'Sana',
      'Under the counter — behind the jar. The locket is here, in this very room. He hid it where he works.',
      []);
  }
}

// Open a photograph full-screen. `magnified` starts the magnifier on.
function openPhoto(state, photo, magnified) {
  state.overlay = 'photo';
  state.photoView = { photo, magnified };
  if (magnified) applyMagnifyReveal(state);
}

function nextFilm(state) {
  if (hasItem(state, 'film1')) return 1;
  if (hasItem(state, 'film2')) return 2;
  if (hasItem(state, 'film3')) return 3;
  return 0;
}

function actOnHotspot(state, id) {
  const sel = state.selected;
  switch (id) {
    case 'window':
      openDialogue(state, 'Sana',
        'Rooftops, wet with evening rain, all painted red by the safelight. Somewhere out there, the stranger is waiting for an answer.',
        []);
      break;

    case 'enlarger': {
      // Any film in the pockets goes in the enlarger; another selected item is
      // simply not what the enlarger wants, so it is ignored, not a dead end.
      const roll = nextFilm(state);
      if (roll === 0) {
        showToast(state, 'Nothing to print. The enlarger hums, empty.');
      } else {
        startDevelop(state, roll);
      }
      break;
    }

    case 'trays':
      showToast(state, 'Developer, stop bath, fixer — in that order. Rush it and the print fogs.');
      break;

    case 'drying': {
      const latest = state.photosOnLine[state.photosOnLine.length - 1];
      if (!latest) {
        showToast(state, 'The line is empty, waiting.');
        break;
      }
      if (sel === 'magnifier') {
        openPhoto(state, latest, true);
      } else if (sel === 'photo1' || sel === 'photo2' || sel === 'photo3') {
        openPhoto(state, Number(sel.slice(-1)), false);
      } else {
        openPhoto(state, latest, false);
      }
      break;
    }

    case 'drawer':
      if (state.flags.drawerOpen) {
        showToast(state, 'Empty now, but for a brass key and a note.');
      } else if (state.flags.sawNumber) {
        state.overlay = 'lock';
        state.lock = { d1: 0, d2: 0, wrong: false };
      } else {
        showToast(state, 'Locked. A two-number combination — and no keyhole. The answer is in a photograph, somewhere.');
      }
      break;

    case 'cabinet':
      if (state.flags.cabinetOpen) {
        showToast(state, 'Empty shelves. The rolls are already out.');
      } else if (hasItem(state, 'brasskey')) {
        state.flags.cabinetOpen = true;
        addItem(state, 'film2');
        setObjective(state, 'develop2');
        openDialogue(state, 'Sana',
          'A second roll — and a third slot, empty. Someone left three rolls, and three is a pattern.',
          []);
      } else {
        showToast(state, 'Locked. The key is brass, small, and somewhere in this room.');
      }
      break;

    case 'ledger':
      // After the third print, the locket itself is here, under the counter.
      if (state.flags.locketRevealed && !state.flags.locketFound) {
        state.flags.locketFound = true;
        addItem(state, 'locket');
        setObjective(state, 'returnLocket');
        openDialogue(state, 'Sana',
          'There it is — behind the jar, exactly where the photograph said. The silver locket, home at last.',
          []);
        break;
      }
      if (!state.flags.knowsJoss) {
        state.flags.knowsJoss = true;
        openDialogue(state, 'Ledger',
          'Deliveries, Tuesdays, Joss. The boy’s name is Joss — he carries the bakery’s bread and, it seems, other things.',
          []);
      } else {
        showToast(state, 'The ledger only knows one new name: Joss.');
      }
      break;

    case 'anselm':
      talkToAnselm(state);
      break;

    default:
      break;
  }
  // Using an item consumes the selection (except the magnifier, which stays ready).
  if (sel && sel !== 'magnifier') state.selected = null;
}

// Hover: what the cursor should say. Returns a label string or null.
export function hoverLabel(state, x, y) {
  if (state.screen !== 'play') return null;
  if (state.overlay || state.dialogue) return null;
  if (inside(x, y, HINT_BUTTON)) return 'HINT — what should I do next?';
  const item = inventorySlotAt(state, x, y);
  if (item) {
    const name = item === 'film1' ? "Stranger's Film" : item === 'film2' ? 'Second Roll'
      : item === 'film3' ? 'Third Roll' : item === 'photo1' ? 'Print — House 14'
      : item === 'photo2' ? 'Print — The Boy' : item === 'photo3' ? 'Print — Under the Counter'
      : item === 'brasskey' ? 'Brass Key' : item === 'locket' ? 'Silver Locket' : 'Magnifier';
    return state.selected === item ? `PUT AWAY ${name}` : `TAKE ${name}`;
  }
  const hotspot = hotspotAt(x, y);
  if (!hotspot) return null;
  if (state.selected) return `USE ${selectedName(state.selected)} ON ${hotspot.label}`;
  return `${hotspot.verb} ${hotspot.label}`;
}

function selectedName(id) {
  return id === 'magnifier' ? 'Magnifier' : id === 'brasskey' ? 'Brass Key'
    : id === 'locket' ? 'Locket' : id.startsWith('photo') ? 'Print' : 'Film Roll';
}
