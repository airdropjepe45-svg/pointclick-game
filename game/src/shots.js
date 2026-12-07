// shots.js — the staged states behind ?shot=cover|develop|reveal|win.
// Each one is a real game state, reached by setting the same fields a player
// would reach by playing: the frame is what a short game really looks like,
// and the same shot always gives the same frame.

import { addItem, openDialogue, setObjective } from './state.js';
import { OPENING } from './dialogue.js';

/**
 * Set `state` to the named scene and return the screen to draw.
 * Unknown names fall back to the cover.
 */
export function stageShot(name, state) {
  if (name === 'develop') return stageDevelop(state);
  if (name === 'reveal') return stageReveal(state);
  if (name === 'win') return stageWin(state);
  return stageCover(state);
}

// Opening scene: the darkroom, Mrs. Anselm's first line on screen, the film
// and the magnifier in the pockets, hotspots labelled.
function stageCover(state) {
  state.screen = 'play';
  state.startedAt = 0;
  openDialogue(state, OPENING.speaker, OPENING.text, OPENING.choices);
  return state;
}

// Mid-puzzle: the first roll half-developed, the needle sitting in the green
// of the stop-bath step, the print half-awake in its tray.
function stageDevelop(state) {
  state.screen = 'play';
  state.startedAt = 0;
  state.overlay = 'develop';
  state.develop = { roll: 1, step: 1, needle: 0.28, dir: 1, fogged: false };
  return state;
}

// The reveal: the first print magnified, the hidden 14 circled in red pencil,
// Sana's line about it on screen.
function stageReveal(state) {
  state.screen = 'play';
  state.startedAt = 0;
  state.developed[1] = true;
  state.photosOnLine = [1];
  state.inventory = ['magnifier', 'photo1'];
  state.flags.sawNumber = true;
  setObjective(state, 'drawer');
  state.overlay = 'photo';
  state.photoView = { photo: 1, magnified: true };
  openDialogue(state, 'Sana',
    'There — in the window of the house. A number, painted on the door: 14. The drawer under the bench has a two-number lock.',
    []);
  return state;
}

// The ending: all three prints on the line, the case closed.
function stageWin(state) {
  state.screen = 'win';
  state.startedAt = 0;
  state.developed[1] = true;
  state.developed[2] = true;
  state.developed[3] = true;
  state.photosOnLine = [1, 2, 3];
  state.inventory = ['magnifier', 'photo1', 'photo2', 'photo3', 'brasskey'];
  state.flags.toldAnselm = true;
  state.flags.drawerOpen = true;
  state.flags.cabinetOpen = true;
  state.winStats = { photos: 3, time: 214 };
  setObjective(state, 'done');
  return state;
}
