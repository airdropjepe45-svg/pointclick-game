// main.js — boot, game loop, pointer input. The playfield is a fixed 1280x720
// logical area; the canvas scales to the window and clicks map back to it.

import { FIELD, HOTSPOTS } from './config.js';
import { createState, openDialogue } from './state.js';
import { OPENING } from './dialogue.js';
import { handleClick, hoverLabel } from './input.js';
import { render } from './render.js';
import { developUpdate } from './puzzles.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = shotName !== null;

let state = createState();
let wasWin = false;

function startGame() {
  state.screen = 'play';
  state.startedAt = performance.now();
  openDialogue(state, OPENING.speaker, OPENING.text, OPENING.choices);
  sound.click();
}

function restart() {
  state = createState();
  expose();
  startGame();
}

function expose() {
  window.__gameState = state;
}

if (shotMode) {
  stageShot(shotName, state);
} else {
  state.screen = 'title';
}
expose();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  state.mouse = p;
  state.hover = null;
  if (state.screen === 'play' && !state.overlay && !state.dialogue) {
    for (const h of HOTSPOTS) {
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
        state.hover = h.id;
        break;
      }
    }
  }
  state._cursorLabel = hoverLabel(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  state.mouse = p;
  sound.click();
  handleClick(state, p.x, p.y, { startGame, restart });
  expose();
});

let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!shotMode && state.screen === 'play' && state.overlay === 'develop') {
    developUpdate(state, dt);
  }
  if (state.screen === 'win' && !wasWin) {
    sound.win();
  }
  wasWin = state.screen === 'win';
  render(ctx, state);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
