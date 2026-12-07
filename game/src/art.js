// art.js — every painted thing in the game, drawn with canvas paths only.
// Original art, no images, no external assets. Deterministic: no Math.random
// anywhere, so the same state always paints the same frame.

import { PALETTE } from './config.js';

// Tiny deterministic pseudo-random from a fixed seed (dust motes, grain).
function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ---- the room ---------------------------------------------------------------

export function drawRoom(ctx, state) {
  const W = 1280;
  const H = 720;

  // Walls: deep red plaster, darker toward the floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#571818');
  wall.addColorStop(1, '#2a0909');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);

  // Wainscot line + floor.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 500, W, 60);
  ctx.fillStyle = '#5a1a10';
  ctx.fillRect(0, 500, W, 4);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, W, 160);

  // Floor boards.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 60, 720);
    ctx.stroke();
  }

  drawWindow(ctx);
  drawWallProps(ctx);
  drawDryingLine(ctx, state);
  drawCabinet(ctx, state);
  drawDoor(ctx);
  drawBench(ctx, state);
  drawEnlarger(ctx, state);
  drawTrays(ctx);
  drawLedger(ctx);
  drawAnselm(ctx);
  drawSana(ctx);

  // Safelight wash: a warm red glow over everything, strongest top-left.
  const glow = ctx.createRadialGradient(200, 120, 40, 200, 120, 900);
  glow.addColorStop(0, 'rgba(255,60,50,0.16)');
  glow.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // A second, warmer pool of light over the bench, so the work area reads.
  const benchGlow = ctx.createRadialGradient(420, 400, 40, 420, 400, 620);
  benchGlow.addColorStop(0, 'rgba(255,120,70,0.14)');
  benchGlow.addColorStop(1, 'rgba(255,120,70,0)');
  ctx.fillStyle = benchGlow;
  ctx.fillRect(0, 0, W, H);

  // Dust motes drifting in the safelight (fixed positions, deterministic).
  ctx.fillStyle = 'rgba(255,200,180,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = seeded(i) * W;
    const y = 60 + seeded(i + 100) * 420;
    const r = 1 + seeded(i + 200) * 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWindow(ctx) {
  // Red-lit window, top left: wet rooftops outside, safelight bulb glow.
  ctx.save();
  ctx.fillStyle = '#120404';
  ctx.fillRect(52, 66, 216, 150);
  const sky = ctx.createLinearGradient(0, 66, 0, 216);
  sky.addColorStop(0, '#7a1a12');
  sky.addColorStop(1, '#3a0a08');
  ctx.fillStyle = sky;
  ctx.fillRect(60, 74, 200, 134);
  // Rooftop silhouettes.
  ctx.fillStyle = '#180404';
  ctx.beginPath();
  ctx.moveTo(60, 208);
  ctx.lineTo(60, 170);
  ctx.lineTo(110, 150);
  ctx.lineTo(150, 172);
  ctx.lineTo(190, 148);
  ctx.lineTo(230, 168);
  ctx.lineTo(260, 156);
  ctx.lineTo(260, 208);
  ctx.closePath();
  ctx.fill();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(255,180,160,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const x = 70 + seeded(i + 50) * 180;
    const y = 80 + seeded(i + 60) * 100;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 16);
    ctx.stroke();
  }
  // Frame + mullions.
  ctx.strokeStyle = '#2a0d08';
  ctx.lineWidth = 8;
  ctx.strokeRect(52, 66, 216, 150);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(160, 66);
  ctx.lineTo(160, 216);
  ctx.moveTo(52, 141);
  ctx.lineTo(268, 141);
  ctx.stroke();
  // Safelight bulb hanging beside the window.
  ctx.strokeStyle = '#1a0505';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 40);
  ctx.lineTo(300, 66);
  ctx.stroke();
  const bulbGlow = ctx.createRadialGradient(300, 78, 2, 300, 78, 46);
  bulbGlow.addColorStop(0, 'rgba(255,80,60,0.9)');
  bulbGlow.addColorStop(1, 'rgba(255,80,60,0)');
  ctx.fillStyle = bulbGlow;
  ctx.beginPath();
  ctx.arc(300, 78, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a4a';
  ctx.beginPath();
  ctx.arc(300, 78, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWallProps(ctx) {
  // A shelf of chemical bottles fills the middle wall, a pinned notice and a
  // second safelight lamp give the room a focal point above the bench.
  // Shelf plank + bottles.
  ctx.fillStyle = '#4a2412';
  ctx.fillRect(560, 262, 280, 10);
  ctx.fillStyle = '#2a1206';
  ctx.fillRect(560, 272, 280, 4);
  const bottles = [
    { x: 580, h: 52, color: '#b8722e' },
    { x: 632, h: 66, color: '#7a5a20' },
    { x: 690, h: 44, color: '#8a3a22' },
    { x: 744, h: 60, color: '#b8722e' },
    { x: 796, h: 48, color: '#6a6a3a' },
  ];
  for (const b of bottles) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, 262 - b.h, 30, b.h);
    ctx.fillStyle = 'rgba(255,220,180,0.35)';
    ctx.fillRect(b.x + 4, 262 - b.h + 6, 5, b.h - 12);
    ctx.fillStyle = '#1c0d08';
    ctx.fillRect(b.x + 8, 262 - b.h - 8, 14, 8);
  }
  // Pinned notice: the shop's developing chart.
  ctx.save();
  ctx.translate(640, 150);
  ctx.rotate(-0.03);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, 96, 84);
  ctx.strokeStyle = '#8a2a1e';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 94, 82);
  ctx.fillStyle = '#2b1410';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEV CHART', 48, 18);
  ctx.font = '10px Georgia, serif';
  ctx.fillText('dev 2 min', 48, 38);
  ctx.fillText('stop 30 sec', 48, 54);
  ctx.fillText('fix 4 min', 48, 70);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c81e1e';
  ctx.beginPath();
  ctx.arc(48, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Second safelight lamp, hanging centre.
  ctx.strokeStyle = '#1a0505';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(760, 46);
  ctx.lineTo(760, 84);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(760, 96, 2, 760, 96, 60);
  lampGlow.addColorStop(0, 'rgba(255,80,60,0.85)');
  lampGlow.addColorStop(1, 'rgba(255,80,60,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(760, 96, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a4a';
  ctx.beginPath();
  ctx.arc(760, 96, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawDryingLine(ctx, state) {
  // A line strung across the top right, with prints clipped to it.
  ctx.strokeStyle = '#1c0705';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(812, 96);
  ctx.lineTo(1236, 96);
  ctx.stroke();
  ctx.fillStyle = '#3a1510';
  ctx.beginPath();
  ctx.arc(812, 96, 5, 0, Math.PI * 2);
  ctx.arc(1236, 96, 5, 0, Math.PI * 2);
  ctx.fill();
  // Pinned prints (blank sheets until developed, then the real prints).
  const slots = [860, 980, 1100];
  for (let i = 0; i < 3; i++) {
    const x = slots[i];
    const photo = state.photosOnLine[i];
    ctx.save();
    ctx.translate(x, 100);
    ctx.rotate((i - 1) * 0.03);
    if (photo) {
      drawPhotoMini(ctx, photo, 0, 0, 92, 68, false);
    } else {
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(0, 0, 92, 68);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(6, 6, 80, 56);
    }
    // Clothespin.
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(40, -8, 10, 14);
    ctx.restore();
  }
}

function drawCabinet(ctx, state) {
  // Wall cabinet, right wall. Closed: two doors + brass knob. Open: shelves + rolls.
  ctx.fillStyle = '#4a2412';
  ctx.fillRect(872, 196, 188, 224);
  ctx.strokeStyle = '#2a1206';
  ctx.lineWidth = 4;
  ctx.strokeRect(872, 196, 188, 224);
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#1c0a05';
    ctx.fillRect(884, 208, 164, 200);
    ctx.fillStyle = '#5a3016';
    ctx.fillRect(884, 268, 164, 8);
    ctx.fillRect(884, 336, 164, 8);
    // Empty shelves where the rolls were.
    ctx.fillStyle = 'rgba(255,180,120,0.25)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('empty shelves', 920, 250);
  } else {
    ctx.strokeStyle = '#2a1206';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(966, 196);
    ctx.lineTo(966, 420);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(952, 310, 6, 0, Math.PI * 2);
    ctx.arc(980, 310, 6, 0, Math.PI * 2);
    ctx.fill();
    // Small padlock when still locked.
    if (!state.flags.cabinetOpen) {
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(954, 330, 24, 18);
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(966, 330, 8, Math.PI, 0);
      ctx.stroke();
    }
  }
}

function drawDoor(ctx) {
  // The shop door, far right, behind Mrs. Anselm.
  ctx.fillStyle = '#3a1a0c';
  ctx.fillRect(1090, 150, 130, 410);
  ctx.strokeStyle = '#220c05';
  ctx.lineWidth = 4;
  ctx.strokeRect(1090, 150, 130, 410);
  ctx.strokeRect(1102, 164, 106, 180);
  ctx.strokeRect(1102, 360, 106, 180);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(1106, 356, 6, 0, Math.PI * 2);
  ctx.fill();
  // Frosted glass with the shop name.
  ctx.fillStyle = 'rgba(255,200,160,0.16)';
  ctx.fillRect(1102, 164, 106, 180);
  ctx.fillStyle = 'rgba(255,220,190,0.55)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PHOTO', 1155, 250);
  ctx.textAlign = 'left';
}

function drawBench(ctx, state) {
  // Long workbench across the room, with the drawer under it.
  ctx.fillStyle = PALETTE.bench;
  ctx.fillRect(60, 470, 1160, 96);
  ctx.fillStyle = '#9a5a30';
  ctx.fillRect(60, 470, 1160, 14);
  ctx.fillStyle = PALETTE.benchEdge;
  ctx.fillRect(60, 480, 1160, 3);
  // Bench legs.
  ctx.fillStyle = '#3a1c0e';
  ctx.fillRect(80, 566, 18, 96);
  ctx.fillRect(1180, 566, 18, 96);
  // The drawer under the bench.
  ctx.fillStyle = state.flags.drawerOpen ? '#1c0a05' : '#5a3016';
  ctx.fillRect(424, 566, 176, 74);
  ctx.strokeStyle = '#2a1206';
  ctx.lineWidth = 3;
  ctx.strokeRect(424, 566, 176, 74);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(424, 566, 176, 12);
    ctx.fillStyle = 'rgba(255,200,140,0.3)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('emptied', 470, 612);
  } else {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(512, 603, 7, 0, Math.PI * 2);
    ctx.fill();
    // Tiny combination dials on the drawer face.
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(470, 592, 18, 22);
    ctx.fillRect(536, 592, 18, 22);
    ctx.fillStyle = '#1c0a05';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 479, 608);
    ctx.fillText('?', 545, 608);
    ctx.textAlign = 'left';
  }
}

function drawEnlarger(ctx, state) {
  // The enlarger: column, head, and a pool of red light on its baseboard.
  ctx.fillStyle = '#4a2a1a';
  ctx.fillRect(116, 300, 18, 170);
  ctx.fillStyle = '#3a1c12';
  ctx.fillRect(108, 288, 34, 18);
  // Head.
  ctx.fillStyle = '#5a3428';
  ctx.fillRect(150, 268, 110, 74);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 268, 110, 74);
  ctx.fillStyle = '#ff5a4a';
  ctx.beginPath();
  ctx.arc(205, 342, 10, 0, Math.PI * 2);
  ctx.fill();
  // Bellows.
  ctx.strokeStyle = '#120606';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(180, 348 + i * 8);
    ctx.lineTo(230, 348 + i * 8);
    ctx.stroke();
  }
  // Cone of red light from the lens down to the paper.
  const cone = ctx.createLinearGradient(0, 372, 0, 434);
  cone.addColorStop(0, 'rgba(255,70,55,0.45)');
  cone.addColorStop(1, 'rgba(255,70,55,0.08)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(195, 372);
  ctx.lineTo(215, 372);
  ctx.lineTo(262, 434);
  ctx.lineTo(148, 434);
  ctx.closePath();
  ctx.fill();
  // A sheet of photo paper waiting on the baseboard.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(148, 434, 114, 18);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(148, 434, 114, 4);
  // Baseboard + light pool.
  ctx.fillStyle = '#4a2a16';
  ctx.fillRect(96, 452, 250, 18);
  const pool = ctx.createRadialGradient(205, 452, 6, 205, 452, 130);
  pool.addColorStop(0, 'rgba(255,70,55,0.7)');
  pool.addColorStop(1, 'rgba(255,70,55,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(205, 452, 130, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  // Brass job-ticket plaque on the bench under the enlarger: which roll is
  // next, so progress reads in the scene without opening anything.
  const next = !state.developed[1] ? 1 : !state.developed[2] ? 2 : !state.developed[3] ? 3 : 0;
  ctx.fillStyle = '#2a1206';
  ctx.fillRect(130, 474, 150, 20);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1;
  ctx.strokeRect(130, 474, 150, 20);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(next ? `ROLL ${next} OF 3` : 'ALL ROLLS DEVELOPED ✓', 205, 488);
  ctx.textAlign = 'left';
}

function drawTrays(ctx) {
  // Three chemical trays in a row on the bench.
  const trays = [
    { x: 400, color: PALETTE.trayDev, label: 'DEV' },
    { x: 540, color: PALETTE.trayStop, label: 'STOP' },
    { x: 680, color: PALETTE.trayFix, label: 'FIX' },
  ];
  for (const t of trays) {
    ctx.fillStyle = '#2a2a26';
    ctx.fillRect(t.x, 452, 120, 92);
    ctx.fillStyle = t.color;
    ctx.fillRect(t.x + 6, 458, 108, 76);
    // Liquid shimmer.
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(t.x + 10, 462, 100, 8);
    // Label painted on the liquid, so it reads even under the dialogue box.
    ctx.fillStyle = '#1c0d08';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.label, t.x + 60, 528);
    ctx.textAlign = 'left';
  }
  // Tongs resting across the middle tray.
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(560, 440);
  ctx.lineTo(640, 470);
  ctx.stroke();
}

function drawLedger(ctx) {
  // The shop ledger, open on the bench's right end.
  ctx.save();
  ctx.translate(1052, 508);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#7a1f14';
  ctx.fillRect(-78, -22, 156, 52);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(-74, -18, 74, 44);
  ctx.fillRect(2, -18, 74, 44);
  ctx.strokeStyle = 'rgba(60,30,15,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-68, -6 + i * 10);
    ctx.lineTo(-6, -6 + i * 10);
    ctx.moveTo(8, -6 + i * 10);
    ctx.lineTo(70, -6 + i * 10);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- characters: silhouette-readable, painted in the red light ------------

function drawSana(ctx) {
  // Sana, the printer: apron, hair bun, leaning over the enlarger bench.
  ctx.save();
  ctx.translate(352, 470);
  ctx.scale(1.25, 1.25);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 96, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: dark dress + cream apron.
  ctx.fillStyle = '#2a1210';
  ctx.beginPath();
  ctx.moveTo(-26, 92);
  ctx.quadraticCurveTo(-34, 20, -16, 2);
  ctx.lineTo(16, 2);
  ctx.quadraticCurveTo(34, 20, 26, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(14, 10);
  ctx.lineTo(20, 88);
  ctx.lineTo(-20, 88);
  ctx.closePath();
  ctx.fill();
  // Apron strings.
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(-26, 22);
  ctx.moveTo(14, 10);
  ctx.lineTo(26, 22);
  ctx.stroke();
  // Head + bun.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(0, -14, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c0d08';
  ctx.beginPath();
  ctx.arc(0, -18, 15, Math.PI, 0);
  ctx.arc(0, -32, 8, 0, Math.PI * 2);
  ctx.fill();
  // Arm reaching toward the enlarger.
  ctx.strokeStyle = '#d9a06a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 22);
  ctx.lineTo(-52, 6);
  ctx.stroke();
  ctx.restore();
}

function drawAnselm(ctx) {
  // Mrs. Anselm, the shopkeeper: shawl, grey bun, spectacles, hands clasped.
  ctx.save();
  ctx.translate(1147, 560);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long skirt + shawl.
  ctx.fillStyle = '#3a1a2e';
  ctx.beginPath();
  ctx.moveTo(-30, 6);
  ctx.quadraticCurveTo(-36, -120, -16, -138);
  ctx.lineTo(16, -138);
  ctx.quadraticCurveTo(36, -120, 30, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b2a3a';
  ctx.beginPath();
  ctx.moveTo(-24, -134);
  ctx.quadraticCurveTo(0, -150, 24, -134);
  ctx.lineTo(18, -84);
  ctx.quadraticCurveTo(0, -74, -18, -84);
  ctx.closePath();
  ctx.fill();
  // Head + grey bun + spectacles.
  ctx.fillStyle = '#c98a5a';
  ctx.beginPath();
  ctx.arc(0, -158, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc4b8';
  ctx.beginPath();
  ctx.arc(0, -164, 14, Math.PI, 0);
  ctx.arc(0, -176, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, -158, 6, 0, Math.PI * 2);
  ctx.arc(6, -158, 6, 0, Math.PI * 2);
  ctx.moveTo(0, -158);
  ctx.lineTo(0, -156);
  ctx.stroke();
  // Clasped hands.
  ctx.fillStyle = '#c98a5a';
  ctx.beginPath();
  ctx.arc(-4, -96, 7, 0, Math.PI * 2);
  ctx.arc(4, -96, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- the photographs --------------------------------------------------------
// Each print is a small painted scene. `reveal` (0..1) is how developed it is:
// 0 = blank fogged paper, 1 = fully clear. `magnified` adds the hidden detail.

export function drawPhotoMini(ctx, photo, x, y, w, h, magnified) {
  ctx.save();
  ctx.translate(x, y);
  // Paper.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  // Inner image area.
  ctx.save();
  ctx.beginPath();
  ctx.rect(5, 5, w - 10, h - 14);
  ctx.clip();
  if (photo === 1) drawPhotoHouse(ctx, w - 10, h - 14, magnified);
  if (photo === 2) drawPhotoBoy(ctx, w - 10, h - 14, magnified);
  if (photo === 3) drawPhotoCounter(ctx, w - 10, h - 14, magnified);
  ctx.restore();
  ctx.restore();
}

// A street at dusk: a house, a window, and — magnified — the number 14 on its door.
function drawPhotoHouse(ctx, w, h, magnified) {
  ctx.fillStyle = '#8a8a7a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#5a5a4a';
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(w * 0.12, h * 0.2, w * 0.76, h * 0.55);
  ctx.fillStyle = '#2a2422';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.24);
  ctx.lineTo(w * 0.5, h * 0.02);
  ctx.lineTo(w * 0.92, h * 0.24);
  ctx.closePath();
  ctx.fill();
  // Door + window.
  ctx.fillStyle = '#1c1816';
  ctx.fillRect(w * 0.42, h * 0.42, w * 0.16, h * 0.33);
  ctx.fillStyle = '#e8d88a';
  ctx.fillRect(w * 0.62, h * 0.32, w * 0.18, h * 0.18);
  if (magnified) {
    // The hidden number, circled in red pencil.
    ctx.strokeStyle = '#c81e1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.36, w * 0.13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#c81e1e';
    ctx.font = `bold ${Math.round(h * 0.22)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('14', w * 0.5, h * 0.44);
    ctx.textAlign = 'left';
  }
}

// The delivery boy on a bicycle, a silver chain glinting at his pocket.
function drawPhotoBoy(ctx, w, h, magnified) {
  ctx.fillStyle = '#7a7a6a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#4a4a3e';
  ctx.fillRect(0, h * 0.7, w, h * 0.3);
  // Boy: cap, coat, bicycle wheels.
  ctx.strokeStyle = '#1c1816';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.3, h * 0.68, h * 0.2, 0, Math.PI * 2);
  ctx.arc(w * 0.72, h * 0.68, h * 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2a2422';
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.28);
  ctx.lineTo(w * 0.6, h * 0.28);
  ctx.lineTo(w * 0.66, h * 0.68);
  ctx.lineTo(w * 0.36, h * 0.68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.18, h * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1816';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.1, h * 0.11, Math.PI, 0);
  ctx.fill();
  if (magnified) {
    ctx.strokeStyle = '#c81e1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.6, h * 0.52, w * 0.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(w * 0.6, h * 0.52, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c81e1e';
    ctx.font = `bold ${Math.round(h * 0.14)}px Georgia, serif`;
    ctx.fillText('a silver locket', w * 0.08, h * 0.92);
  }
}

// Under the shop counter: the locket, tucked behind a jar.
function drawPhotoCounter(ctx, w, h, magnified) {
  ctx.fillStyle = '#6a5a48';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, h * 0.55, w, h * 0.45);
  ctx.fillStyle = '#4a3a26';
  ctx.fillRect(w * 0.1, h * 0.3, w * 0.3, h * 0.3);
  ctx.fillStyle = '#5a4630';
  ctx.fillRect(w * 0.6, h * 0.22, w * 0.28, h * 0.38);
  if (magnified) {
    ctx.strokeStyle = '#c81e1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.68, w * 0.11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.68, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c81e1e';
    ctx.font = `bold ${Math.round(h * 0.14)}px Georgia, serif`;
    ctx.fillText('the locket — here!', w * 0.08, h * 0.92);
  }
}

// ---- inventory icons ----------------------------------------------------------

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 40; // unit
  ctx.lineWidth = 2 * u;
  if (id === 'film1' || id === 'film2' || id === 'film3') {
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(20 * u, 20 * u, 14 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(20 * u, 20 * u, 5 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9c9c9';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(20 * u + Math.cos(a) * 8 * u, 20 * u + Math.sin(a) * 8 * u);
      ctx.lineTo(20 * u + Math.cos(a) * 12 * u, 20 * u + Math.sin(a) * 12 * u);
      ctx.stroke();
    }
  } else if (id === 'magnifier') {
    ctx.strokeStyle = '#d9c9a8';
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.arc(16 * u, 16 * u, 10 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24 * u, 24 * u);
    ctx.lineTo(34 * u, 34 * u);
    ctx.stroke();
    ctx.fillStyle = 'rgba(180,220,255,0.35)';
    ctx.beginPath();
    ctx.arc(16 * u, 16 * u, 9 * u, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'brasskey') {
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.arc(12 * u, 20 * u, 7 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(19 * u, 20 * u);
    ctx.lineTo(34 * u, 20 * u);
    ctx.moveTo(30 * u, 20 * u);
    ctx.lineTo(30 * u, 26 * u);
    ctx.moveTo(34 * u, 20 * u);
    ctx.lineTo(34 * u, 25 * u);
    ctx.stroke();
  } else if (id === 'locket') {
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(10 * u, 12 * u);
    ctx.quadraticCurveTo(20 * u, 2 * u, 30 * u, 12 * u);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(20 * u, 14 * u);
    ctx.bezierCurveTo(12 * u, 8 * u, 10 * u, 18 * u, 20 * u, 28 * u);
    ctx.bezierCurveTo(30 * u, 18 * u, 28 * u, 8 * u, 20 * u, 14 * u);
    ctx.fill();
    ctx.fillStyle = '#c81e1e';
    ctx.beginPath();
    ctx.arc(20 * u, 19 * u, 2.5 * u, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'photo1' || id === 'photo2' || id === 'photo3') {
    const n = id === 'photo1' ? 1 : id === 'photo2' ? 2 : 3;
    drawPhotoMini(ctx, n, 2 * u, 2 * u, 36 * u, 30 * u, false);
  }
  ctx.restore();
}
