// puzzles.js — the two puzzles: the chemical-timing develop, and the drawer's
// two-number combination lock. Both are pure state transitions; render.js draws
// them, input.js routes clicks into them.

import { DEVELOP, DRAWER_CODE } from './config.js';
import { addItem, hasItem, openDialogue, removeItem, setObjective, showToast } from './state.js';
import { DEVELOP_LINES } from './dialogue.js';

// ---- developing -------------------------------------------------------------

// Begin developing a roll on the enlarger. Returns false when nothing can start.
export function startDevelop(state, roll) {
  const filmId = roll === 1 ? 'film1' : roll === 2 ? 'film2' : 'film3';
  if (!hasItem(state, filmId)) return false;
  state.overlay = 'develop';
  state.develop = { roll, step: 0, needle: 0, dir: 1, fogged: false };
  return true;
}

// Advance the needle. Called every frame while the develop overlay is open.
export function developUpdate(state, dt) {
  const d = state.develop;
  if (!d) return;
  const speed = DEVELOP.speed[d.roll];
  d.needle += d.dir * speed * dt;
  if (d.needle >= 1) { d.needle = 1; d.dir = -1; }
  if (d.needle <= 0) { d.needle = 0; d.dir = 1; }
  d.fogged = false;
}

// Geometry of the develop overlay, shared with render.js and input.js.
export function developLayout() {
  return {
    panel: { x: 240, y: 70, w: 800, h: 580 },
    gauge: { x: 340, y: 190, w: 600, h: 34 },
    photo: { x: 480, y: 260, w: 320, h: 240 },
    trays: [
      { x: 340, y: 540, w: 180, h: 64 },
      { x: 550, y: 540, w: 180, h: 64 },
      { x: 760, y: 540, w: 180, h: 64 },
    ],
  };
}

// A click inside the develop overlay. Returns true when the click was consumed.
export function developClick(state, x, y) {
  const d = state.develop;
  if (!d) return false;
  const L = developLayout();
  const [from, to] = DEVELOP.zones[d.step];
  for (let i = 0; i < 3; i++) {
    const t = L.trays[i];
    if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) {
      if (i !== d.step) {
        d.fogged = true;
        showToast(state, `Not yet — ${DEVELOP.steps[d.step]} first. Order matters in the dark.`);
        return true;
      }
      if (d.needle >= from && d.needle <= to) {
        d.step += 1;
        if (d.step >= 3) finishDevelop(state);
      } else {
        d.fogged = true;
        showToast(state, 'Too soon — the edges fog. Wait for the green, then dunk.');
      }
      return true;
    }
  }
  return true; // clicks anywhere else in the overlay do nothing
}

function finishDevelop(state) {
  const roll = state.develop.roll;
  const filmId = roll === 1 ? 'film1' : roll === 2 ? 'film2' : 'film3';
  const photoId = roll === 1 ? 'photo1' : roll === 2 ? 'photo2' : 'photo3';
  removeItem(state, filmId);
  addItem(state, photoId);
  state.developed[roll] = true;
  state.photosOnLine.push(roll);
  state.overlay = null;
  state.develop = null;
  openDialogue(state, 'Sana', DEVELOP_LINES[roll], []);
  if (roll === 1) setObjective(state, 'inspect1');
  if (roll === 2) setObjective(state, 'showAnselm');
  if (roll === 3) setObjective(state, 'locket');
}

// ---- the combination lock -----------------------------------------------------

export function lockLayout() {
  return {
    panel: { x: 440, y: 170, w: 400, h: 380 },
    dials: [
      { x: 500, y: 260, w: 80, h: 120 },
      { x: 660, y: 260, w: 80, h: 120 },
    ],
    open: { x: 520, y: 440, w: 240, h: 56 },
  };
}

// A click inside the lock overlay. Returns true when consumed.
export function lockClick(state, x, y) {
  const L = lockLayout();
  for (let i = 0; i < 2; i++) {
    const d = L.dials[i];
    if (x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h) {
      const key = i === 0 ? 'd1' : 'd2';
      if (y < d.y + d.h / 2) state.lock[key] = (state.lock[key] + 1) % 10;
      else state.lock[key] = (state.lock[key] + 9) % 10;
      state.lock.wrong = false;
      return true;
    }
  }
  const o = L.open;
  if (x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h) {
    if (state.lock.d1 === DRAWER_CODE[0] && state.lock.d2 === DRAWER_CODE[1]) {
      state.flags.drawerOpen = true;
      state.overlay = null;
      addItem(state, 'brasskey');
      setObjective(state, 'cabinet');
      openDialogue(state, 'Sana',
        'Fourteen. It opens. Inside: a brass key — and a note in a stranger’s hand: “The boy always pockets what shines.”',
        []);
    } else {
      state.lock.wrong = true;
      showToast(state, 'Nothing. The number is in the photograph — look at it again.');
    }
    return true;
  }
  return true;
}
