// render.js — one frame, in order: the painted room, hotspot labels, HUD
// (top bar, objective, inventory strip), overlays, dialogue, toast, cursor label.
// Everything is drawn from state; nothing here mutates it.

import { DIALOGUE, FIELD, HOTSPOTS, INVENTORY, PALETTE, TOPBAR } from './config.js';
import { ITEMS } from './state.js';
import { drawItemIcon, drawPhotoMini, drawRoom } from './art.js';
import { developLayout, lockLayout } from './puzzles.js';
import { DEVELOP } from './config.js';
import { PHOTO_MAGNIFY, PHOTO_RECT, TITLE_BUTTON, WIN_BUTTON, HINT_BUTTON, dialogueChoiceRects } from './input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (state.screen === 'title') {
    drawTitle(ctx);
    return;
  }
  if (state.screen === 'win') {
    drawRoom(ctx, state);
    drawWin(ctx, state);
    return;
  }
  drawRoom(ctx, state);
  drawHotspotLabels(ctx, state);
  if (state.overlay === 'develop') drawDevelop(ctx, state);
  if (state.overlay === 'lock') drawLock(ctx, state);
  if (state.overlay === 'photo') drawPhotoView(ctx, state);
  drawTopBar(ctx, state);
  drawInventory(ctx, state);
  if (state.dialogue) drawDialogue(ctx, state);
  drawToast(ctx, state);
  drawCursorLabel(ctx, state);
}

// ---- title --------------------------------------------------------------------

function drawTitle(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#4a1010');
  g.addColorStop(0.6, '#200606');
  g.addColorStop(1, '#120404');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  // Safelight bulb.
  const glow = ctx.createRadialGradient(640, 130, 10, 640, 130, 320);
  glow.addColorStop(0, 'rgba(255,70,55,0.7)');
  glow.addColorStop(1, 'rgba(255,70,55,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(640, 130, 320, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a4a';
  ctx.beginPath();
  ctx.arc(640, 130, 16, 0, Math.PI * 2);
  ctx.fill();
  // A drying line of blank prints, for atmosphere.
  ctx.strokeStyle = '#1c0705';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(340, 230);
  ctx.lineTo(940, 230);
  ctx.stroke();
  for (const x of [400, 560, 720]) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(x, 232, 92, 68);
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(x + 40, 224, 10, 14);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('DEVELOPED IN THE DARK', 640, 380);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('A darkroom mystery on Alder Lane', 640, 424);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#d9b8a8';
  ctx.fillText('Click what looks usable. The photographs are lying — develop them and see.', 640, 452);
  // Begin button.
  ctx.fillStyle = '#7a1f14';
  roundRect(ctx, TITLE_BUTTON.x, TITLE_BUTTON.y, TITLE_BUTTON.w, TITLE_BUTTON.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  roundRect(ctx, TITLE_BUTTON.x, TITLE_BUTTON.y, TITLE_BUTTON.w, TITLE_BUTTON.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('BEGIN', 640, TITLE_BUTTON.y + 42);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#a88878';
  ctx.fillText('A point-and-click mystery · three photographs · one liar', 640, 600);
  ctx.textAlign = 'left';
}

// ---- win ----------------------------------------------------------------------

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,2,2,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('CASE CLOSED', 640, 240);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The locket is home. The photographs told the truth, in the end.', 640, 292);
  ctx.fillStyle = '#d9b8a8';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('The darkroom keeps its secrets — tonight, it gave one back.', 640, 322);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#d9b8a8';
  const photos = state.winStats ? state.winStats.photos : 3;
  const secs = state.winStats ? state.winStats.time : 0;
  const mins = Math.floor(secs / 60);
  const sec = secs % 60;
  ctx.fillText(`Photographs developed: ${photos} of 3   ·   Time: ${mins}:${String(sec).padStart(2, '0')}`, 640, 356);
  ctx.fillText('Mrs. Anselm remembers who told her true.', 640, 388);
  ctx.fillStyle = '#7a1f14';
  roundRect(ctx, WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  roundRect(ctx, WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('PLAY AGAIN', 640, WIN_BUTTON.y + 40);
  ctx.textAlign = 'left';
}

// ---- scene chrome --------------------------------------------------------------

function drawHotspotLabels(ctx, state) {
  if (state.overlay) return;
  ctx.font = 'bold 13px Georgia, serif';
  for (const h of HOTSPOTS) {
    const label = `${h.verb} ${h.label}`;
    const w = ctx.measureText(label).width + 18;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    // Small diamond marker at the hotspot centre.
    ctx.fillStyle = state.hover === h.id ? PALETTE.amber : 'rgba(255,179,71,0.75)';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    // Pill label above the marker.
    ctx.fillStyle = 'rgba(12,2,2,0.82)';
    roundRect(ctx, cx - w / 2, cy - 34, w, 22, 11);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,179,71,0.5)';
    ctx.lineWidth = 1;
    roundRect(ctx, cx - w / 2, cy - 34, w, 22, 11);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy - 19);
    ctx.textAlign = 'left';
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(12,2,2,0.85)';
  ctx.fillRect(0, 0, 1280, TOPBAR.h);
  ctx.fillStyle = '#7a2a1e';
  ctx.fillRect(0, TOPBAR.h, 1280, 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('The Darkroom — Alder Lane', 16, 29);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('11:47 PM · red light only', 300, 29);
  // Objective, right-aligned — ending before the HINT button.
  ctx.fillStyle = '#d9b8a8';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Objective: ${state.objective}`, 1128, 29);
  ctx.textAlign = 'left';
  // HINT button.
  ctx.fillStyle = '#33100c';
  roundRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amberDim;
  ctx.lineWidth = 1;
  roundRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HINT', HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 20);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(12,2,2,0.88)';
  ctx.fillRect(0, INVENTORY.y - 4, 1280, INVENTORY.slotH + 8);
  ctx.fillStyle = '#7a2a1e';
  ctx.fillRect(0, INVENTORY.y - 4, 1280, 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('POCKETS', 16, INVENTORY.y + 22);
  ctx.fillStyle = '#a88878';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click an item, then click where to use it', 16, INVENTORY.y + 40);
  // At least four slots: filled ones first, then dashed Empty placeholders,
  // so the strip always reads as a strip even half-full.
  const slots = Math.max(4, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = state.inventory[i];
    const x = INVENTORY.x + i * (INVENTORY.slotW + INVENTORY.gap);
    const y = INVENTORY.y;
    if (!id) {
      ctx.fillStyle = '#160a08';
      roundRect(ctx, x, y, INVENTORY.slotW, INVENTORY.slotH, 8);
      ctx.fill();
      ctx.strokeStyle = '#4a2418';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      roundRect(ctx, x, y, INVENTORY.slotW, INVENTORY.slotH, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#6a5a4a';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillText('Empty', x + 40, y + 28);
      continue;
    }
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#4a1a10' : '#241016';
    roundRect(ctx, x, y, INVENTORY.slotW, INVENTORY.slotH, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.amber : '#5a2a1e';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, x, y, INVENTORY.slotW, INVENTORY.slotH, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 6, y + 4, 40);
    ctx.fillStyle = selected ? PALETTE.amber : PALETTE.cream;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[id].short, x + 50, y + 21);
    ctx.fillStyle = '#a88878';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(selected ? 'selected' : '', x + 50, y + 37);
  }
  // Print count, right side.
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Prints on the line: ${state.photosOnLine.length} / 3`, 1264, INVENTORY.y + 22);
  ctx.textAlign = 'left';
}

// ---- dialogue -------------------------------------------------------------------

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  ctx.fillStyle = 'rgba(8,1,1,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
  ctx.stroke();
  // Speaker portrait dot + name.
  ctx.fillStyle = d.speaker === 'Sana' ? '#d9a06a' : d.speaker === 'Ledger' ? '#c9a227' : '#c98a5a';
  ctx.beginPath();
  ctx.arc(DIALOGUE.x + 30, DIALOGUE.y + 30, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(d.speaker, DIALOGUE.x + 52, DIALOGUE.y + 35);
  // Text.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, d.text, DIALOGUE.w - 80);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, DIALOGUE.x + 28, DIALOGUE.y + 62 + i * 22);
  });
  // Choices, or a continue hint.
  const rects = dialogueChoiceRects(state);
  rects.forEach((r, i) => {
    const hovered = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w
      && state.mouse.y >= r.y && state.mouse.y <= r.y + r.h;
    ctx.fillStyle = hovered ? '#5a1f14' : '#33100c';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.amberDim;
    ctx.lineWidth = 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(d.choices[i].label, r.x + 14, r.y + 22);
  });
  if (d.choices.length === 0) {
    ctx.fillStyle = '#a88878';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', DIALOGUE.x + DIALOGUE.w - 20, DIALOGUE.y + DIALOGUE.h - 14);
    ctx.textAlign = 'left';
  }
}

// ---- overlays ---------------------------------------------------------------------

function drawDevelop(ctx, state) {
  const d = state.develop;
  const L = developLayout();
  ctx.fillStyle = 'rgba(8,1,1,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, L.panel.x, L.panel.y, L.panel.w, L.panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, L.panel.x, L.panel.y, L.panel.w, L.panel.h, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`DEVELOP — ROLL ${d.roll}`, 640, L.panel.y + 44);
  ctx.fillStyle = '#d9b8a8';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Click the glowing tray when the needle is in the green.', 640, L.panel.y + 70);
  ctx.textAlign = 'left';

  // Gauge.
  const g = L.gauge;
  ctx.fillStyle = '#241016';
  roundRect(ctx, g.x, g.y, g.w, g.h, 8);
  ctx.fill();
  const [from, to] = DEVELOP.zones[d.step];
  ctx.fillStyle = PALETTE.green;
  ctx.fillRect(g.x + from * g.w, g.y + 4, (to - from) * g.w, g.h - 8);
  const nx = g.x + d.needle * g.w;
  ctx.fillStyle = d.fogged ? PALETTE.red : PALETTE.cream;
  ctx.fillRect(nx - 2, g.y - 6, 4, g.h + 12);
  ctx.fillStyle = '#a88878';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('too soon', g.x + from * g.w * 0.5, g.y + g.h + 20);
  ctx.fillText('too late', g.x + g.w - (1 - to) * g.w * 0.5, g.y + g.h + 20);
  ctx.textAlign = 'left';

  // The print, appearing as the steps complete.
  const p = L.photo;
  const progress = d.step / 3;
  ctx.save();
  ctx.beginPath();
  ctx.rect(p.x, p.y, p.w, p.h);
  ctx.clip();
  // Fogged paper first, then the image fades in.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  if (progress > 0) {
    ctx.globalAlpha = progress;
    drawPhotoMini(ctx, d.roll, p.x, p.y, p.w, p.h, false);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.strokeStyle = '#8a7a5a';
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#d9b8a8';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`step ${d.step} of 3 — the image is ${progress === 0 ? 'blank paper' : progress < 1 ? 'half-awake' : 'clear'}`, 640, p.y + p.h + 20);
  ctx.textAlign = 'left';

  // Tray buttons.
  L.trays.forEach((t, i) => {
    const active = i === d.step;
    const done = i < d.step;
    ctx.fillStyle = active ? '#7a1f14' : done ? '#2a4a2a' : '#241016';
    roundRect(ctx, t.x, t.y, t.w, t.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.amber : done ? PALETTE.green : '#5a2a1e';
    ctx.lineWidth = active ? 2 : 1;
    roundRect(ctx, t.x, t.y, t.w, t.h, 10);
    ctx.stroke();
    ctx.fillStyle = active ? PALETTE.amber : PALETTE.cream;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(DEVELOP.steps[i], t.x + t.w / 2, t.y + 28);
    ctx.fillStyle = '#a88878';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(done ? 'done ✓' : active ? '◀ dunk now' : 'waiting', t.x + t.w / 2, t.y + 48);
    ctx.textAlign = 'left';
  });
}

function drawLock(ctx, state) {
  const L = lockLayout();
  ctx.fillStyle = 'rgba(8,1,1,0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, L.panel.x, L.panel.y, L.panel.w, L.panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, L.panel.x, L.panel.y, L.panel.w, L.panel.h, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('BENCH DRAWER', 640, L.panel.y + 42);
  ctx.fillStyle = '#d9b8a8';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Two numbers. The photograph knows them.', 640, L.panel.y + 68);
  ctx.textAlign = 'left';
  L.dials.forEach((d, i) => {
    const value = i === 0 ? state.lock.d1 : state.lock.d2;
    ctx.fillStyle = '#241016';
    roundRect(ctx, d.x, d.y, d.w, d.h, 10);
    ctx.fill();
    ctx.strokeStyle = state.lock.wrong ? PALETTE.red : '#5a2a1e';
    ctx.lineWidth = 1;
    roundRect(ctx, d.x, d.y, d.w, d.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#a88878';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('▲', d.x + d.w / 2, d.y + 24);
    ctx.fillText('▼', d.x + d.w / 2, d.y + d.h - 10);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(String(value), d.x + d.w / 2, d.y + 76);
    ctx.textAlign = 'left';
  });
  const o = L.open;
  ctx.fillStyle = '#7a1f14';
  roundRect(ctx, o.x, o.y, o.w, o.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  roundRect(ctx, o.x, o.y, o.w, o.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OPEN', 640, o.y + 36);
  ctx.textAlign = 'left';
  if (state.lock.wrong) {
    ctx.fillStyle = PALETTE.red;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('That is not the number.', 640, L.panel.y + L.panel.h - 18);
    ctx.textAlign = 'left';
  }
}

function drawPhotoView(ctx, state) {
  const pv = state.photoView;
  ctx.fillStyle = 'rgba(8,1,1,0.8)';
  ctx.fillRect(0, 0, 1280, 720);
  drawPhotoMini(ctx, pv.photo, PHOTO_RECT.x, PHOTO_RECT.y, PHOTO_RECT.w, PHOTO_RECT.h, pv.magnified);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.strokeRect(PHOTO_RECT.x, PHOTO_RECT.y, PHOTO_RECT.w, PHOTO_RECT.h);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  const name = pv.photo === 1 ? 'Print — House 14' : pv.photo === 2 ? 'Print — The Boy' : 'Print — Under the Counter';
  ctx.fillText(name, 640, PHOTO_RECT.y - 14);
  // Magnify button.
  ctx.fillStyle = pv.magnified ? '#7a1f14' : '#33100c';
  roundRect(ctx, PHOTO_MAGNIFY.x, PHOTO_MAGNIFY.y, PHOTO_MAGNIFY.w, PHOTO_MAGNIFY.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1;
  roundRect(ctx, PHOTO_MAGNIFY.x, PHOTO_MAGNIFY.y, PHOTO_MAGNIFY.w, PHOTO_MAGNIFY.h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(pv.magnified ? 'MAGNIFIED ✓' : 'MAGNIFY', 640, PHOTO_MAGNIFY.y + 31);
  ctx.fillStyle = '#a88878';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click outside the print to put it down', 640, PHOTO_MAGNIFY.y + 72);
  ctx.textAlign = 'left';
}

// ---- toast + cursor -------------------------------------------------------------

function drawToast(ctx, state) {
  if (!state.toast) return;
  if (performance.now() > state.toast.until) {
    state.toast = null;
    return;
  }
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 32;
  const x = (1280 - w) / 2;
  ctx.fillStyle = 'rgba(12,2,2,0.9)';
  roundRect(ctx, x, 58, w, 34, 17);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amberDim;
  ctx.lineWidth = 1;
  roundRect(ctx, x, 58, w, 34, 17);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.fillText(state.toast.text, 640, 80);
  ctx.textAlign = 'left';
}

function drawCursorLabel(ctx, state) {
  const label = state._cursorLabel;
  if (!label) return;
  const { x, y } = state.mouse;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(x + 18, 1280 - w - 8);
  const ly = Math.max(y - 34, 52);
  ctx.fillStyle = 'rgba(12,2,2,0.92)';
  roundRect(ctx, lx, ly, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1;
  roundRect(ctx, lx, ly, w, 26, 13);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 10, ly + 18);
}
