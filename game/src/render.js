// Rendering: everything is drawn with canvas shapes — no image files, no
// network. Dusk over the farmyard: the turkey runs right, the farmer chases
// from the left, fences, ovens and branches come at the bird.
import { ESCAPE_METRES, FIELD, FONT, PALETTE, PLAYER, PX_PER_METRE } from './config.js';
import { KIND_BALE, KIND_BRANCH, KIND_FENCE, KIND_OVEN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWorld(ctx, state, screen) {
  const W = FIELD.width;
  const H = FIELD.height;
  const t = state.time;

  // Sky: dusk gradient, low sun, drifting clouds.
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, FIELD.groundY + 2);
  ctx.fillStyle = PALETTE.sun;
  ellipse(ctx, 1020, 150, 46, 46);
  ctx.fillStyle = PALETTE.sun;
  ctx.globalAlpha = 0.25;
  ellipse(ctx, 1020, 150, 70, 70);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.cloud;
  for (const c of state.clouds) {
    ctx.globalAlpha = 0.75;
    ellipse(ctx, c.x, c.y, 52 * c.s, 15 * c.s);
    ellipse(ctx, c.x + 34 * c.s, c.y + 6, 36 * c.s, 12 * c.s);
    ellipse(ctx, c.x - 34 * c.s, c.y + 7, 30 * c.s, 11 * c.s);
  }
  ctx.globalAlpha = 1;

  // Far hills, barn silhouette, near hill.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  ctx.quadraticCurveTo(320, 480, 640, FIELD.groundY);
  ctx.quadraticCurveTo(980, 500, 1280, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  // Barn.
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(880, 512, 150, 108);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(870, 514);
  ctx.lineTo(955, 462);
  ctx.lineTo(1040, 514);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.skyLow;
  ctx.fillRect(940, 560, 30, 60);
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  ctx.quadraticCurveTo(420, 560, 900, FIELD.groundY);
  ctx.quadraticCurveTo(1120, 580, 1280, FIELD.groundY);
  ctx.closePath();
  ctx.fill();

  // Ground: dirt with a grass strip, fence posts scrolling past.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, FIELD.groundY, W, H - FIELD.groundY);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, FIELD.groundY, W, 10);
  ctx.fillStyle = PALETTE.grassDry;
  for (const b of state.bushes) {
    const x = b.x;
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x + 8 * b.s, FIELD.groundY - 18 * b.s);
    ctx.lineTo(x + 16 * b.s, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Corn on the ground line, then obstacles.
  for (const c of state.corns) {
    drawCorn(ctx, c.x + 13, c.y + 13, c.golden);
  }
  for (const o of state.obstacles) {
    if (o.kind === KIND_FENCE) drawFence(ctx, o);
    else if (o.kind === KIND_OVEN) drawOven(ctx, o, t);
    else if (o.kind === KIND_BALE) drawBale(ctx, o);
    else if (o.kind === KIND_BRANCH) drawBranch(ctx, o);
  }

  // The farmer, chasing from the left, gap pixels behind the turkey.
  drawFarmer(ctx, PLAYER.x - state.gap - 46, FIELD.groundY, t, state);

  // The turkey.
  drawTurkey(ctx, state.player, t, screen);

  // Progress: the road to 1000m.
  const progress = Math.min(1, state.metres / ESCAPE_METRES);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, 24, 24, 300, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  rr(ctx, 24, 24, 300 * progress, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`ESCAPE ${Math.floor(state.metres)}m / ${ESCAPE_METRES}m`, 24, 52);
}

function drawCorn(ctx, x, y, golden) {
  ctx.fillStyle = golden ? '#ffd166' : PALETTE.corn;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  rr(ctx, -6, -12, 12, 24, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-6, -4, 12, 2);
  ctx.fillRect(-6, 4, 12, 2);
  ctx.restore();
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 10);
  ctx.lineTo(x - 12, y + 20);
  ctx.lineTo(x, y + 14);
  ctx.closePath();
  ctx.fill();
}

function drawFence(ctx, o) {
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(o.x, o.y + 8, 8, o.h - 8);
  ctx.fillRect(o.x + o.w - 8, o.y + 8, 8, o.h - 8);
  ctx.fillRect(o.x - 6, o.y + 12, o.w + 12, 8);
  ctx.fillRect(o.x - 6, o.y + 40, o.w + 12, 8);
  ctx.fillStyle = '#a87f52';
  ctx.fillRect(o.x - 6, o.y, o.w + 12, 10);
}

function drawOven(ctx, o, t) {
  // A brick oven: domed top, chimney, and a fire mouth glowing inside.
  ctx.fillStyle = PALETTE.oven;
  rr(ctx, o.x, o.y + 14, o.w, o.h - 14, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + 16, o.w / 2, 16, 0, Math.PI, 0);
  ctx.fill();
  // Chimney.
  ctx.fillStyle = '#33333a';
  ctx.fillRect(o.x + o.w - 22, o.y - 12, 14, 26);
  ctx.fillRect(o.x + o.w - 25, o.y - 16, 20, 6);
  // Fire mouth: an arched opening with a flickering glow.
  const flick = 0.7 + 0.3 * Math.sin(t * 9 + o.x);
  ctx.fillStyle = '#1d1d22';
  ctx.beginPath();
  ctx.moveTo(o.x + 16, o.y + o.h - 6);
  ctx.lineTo(o.x + 16, o.y + 56);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 34, o.x + o.w - 16, o.y + 56);
  ctx.lineTo(o.x + o.w - 16, o.y + o.h - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenGlow;
  ctx.globalAlpha = flick;
  ctx.beginPath();
  ctx.moveTo(o.x + 22, o.y + o.h - 6);
  ctx.lineTo(o.x + 22, o.y + 62);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 46, o.x + o.w - 22, o.y + 62);
  ctx.lineTo(o.x + o.w - 22, o.y + o.h - 6);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Brick lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(o.x + 4, o.y + 34);
  ctx.lineTo(o.x + o.w - 4, o.y + 34);
  ctx.stroke();
}

function drawBale(ctx, o) {
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
  ctx.fillStyle = '#a8841c';
  ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 10, o.h / 2 - 10);
  ctx.strokeStyle = '#8a6d15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 10, o.h / 2 - 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBranch(ctx, o) {
  ctx.fillStyle = '#5a3a22';
  rr(ctx, o.x, o.y, o.w, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#6a7a2a';
  ellipse(ctx, o.x + 16, o.y + 4, 22, 10);
  ellipse(ctx, o.x + o.w - 20, o.y + 8, 24, 10);
  ctx.fillStyle = PALETTE.knife;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2 - 4, o.y + 12);
  ctx.lineTo(o.x + o.w / 2 + 4, o.y + 12);
  ctx.lineTo(o.x + o.w / 2, o.y + o.h);
  ctx.closePath();
  ctx.fill();
}

function drawFarmer(ctx, x, groundY, t, state) {
  if (x < -90) return;
  const bob = Math.sin(t * 11) * 3;
  const run = Math.sin(t * 11);
  ctx.save();
  ctx.translate(x, groundY + bob);
  // Legs.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-8 + run * 8, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(8 - run * 8, 0);
  ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, -16, -72, 32, 40, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerPants;
  ctx.fillRect(-14, -46, 28, 14);
  // Arm reaching forward with a pitchfork.
  ctx.strokeStyle = '#d8b48a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -62);
  ctx.lineTo(30, -48);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, -52);
  ctx.lineTo(52, -86);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(52 + dx, -86);
    ctx.lineTo(54 + dx, -98);
    ctx.stroke();
  }
  // Head + hat.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 0, -82, 13, 13);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -90, 17, 5);
  rr(ctx, -9, -104, 18, 14, 4);
  ctx.fill();
  ctx.restore();
  // "Catch him!" bubble when close.
  if (state.gap < 90) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    rr(ctx, x - 10, groundY - 150, 92, 28, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('Come back!', x - 2, groundY - 131);
  }
}

function drawTurkey(ctx, p, t, screen) {
  const x = PLAYER.x;
  const y = p.y;
  const legSwing = p.grounded ? Math.sin(p.runPhase) * 10 : 0;
  const blink = p.invuln > 0 && Math.floor(t * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.45;
  // Legs: short when grounded, tucked when airborne.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legTop = y + PLAYER.height - 8;
  if (p.grounded) {
    const legLen = Math.max(4, FIELD.groundY - legTop);
    ctx.beginPath();
    ctx.moveTo(x + 18, legTop);
    ctx.lineTo(x + 18 + legSwing, legTop + legLen);
    ctx.moveTo(x + 38, legTop);
    ctx.lineTo(x + 38 - legSwing, legTop + legLen);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 18, legTop);
    ctx.lineTo(x + 12, legTop + 14);
    ctx.moveTo(x + 38, legTop);
    ctx.lineTo(x + 44, legTop + 12);
    ctx.stroke();
  }
  // Tail feathers, fanned.
  for (let i = 0; i < 5; i += 1) {
    const ang = -0.9 + i * 0.45;
    ctx.fillStyle = PALETTE.tail[i % 3];
    ctx.save();
    ctx.translate(x + 10, y + 22);
    ctx.rotate(ang);
    ellipse(ctx, -16, 0, 20, 8);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.player;
  ellipse(ctx, x + 32, y + 30, 32, 24);
  ctx.fillStyle = '#a86a42';
  ellipse(ctx, x + 32, y + 38, 26, 14);
  // Wing.
  ctx.fillStyle = '#6a3a20';
  ctx.save();
  ctx.translate(x + 30, y + 30);
  ctx.rotate(p.grounded ? -0.2 + Math.sin(p.runPhase) * 0.15 : -0.9);
  ellipse(ctx, 0, 0, 18, 10);
  ctx.restore();
  // Head, beak, wattle, eye.
  ctx.fillStyle = PALETTE.head;
  ellipse(ctx, x + 56, y + 12, 13, 13);
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 8);
  ctx.lineTo(x + 80, y + 13);
  ctx.lineTo(x + 66, y + 17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, x + 60, y + 24, 5, 8);
  ctx.fillStyle = '#1d1d22';
  ellipse(ctx, x + 58, y + 9, 2.5, 2.5);
  ctx.restore();
}

// ---- HUD and screens ----

export function drawHud(ctx, state, best) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, FIELD.width - 320, 16, 296, 44, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, FIELD.width - 306, 34);
  ctx.font = `600 12px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`BEST ${Math.floor(best)}`, FIELD.width - 306, 52);
  // Lives as hearts (turkey drumsticks, drawn as hearts for readability).
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? '#e5534b' : 'rgba(255,255,255,0.2)';
    const hx = FIELD.width - 92 + i * 26;
    const hy = 34;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 9, hy - 4, hx - 4, hy - 11, hx, hy - 4);
    ctx.bezierCurveTo(hx + 4, hy - 11, hx + 9, hy - 4, hx, hy + 6);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('SPACE jump · DOWN slide · P pause', FIELD.width / 2, FIELD.height - 16);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,6,14,0.82)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(10,6,14,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 340, 150, 600, 380);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `800 54px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', FIELD.width / 2, 230);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText('Escape Thanksgiving dinner.', FIELD.width / 2, 268);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('The farmer is right behind you. Run 1000 metres,', FIELD.width / 2, 310);
  ctx.fillText('jump the fences and ovens, slide under the branches,', FIELD.width / 2, 332);
  ctx.fillText('and grab every corn on the way.', FIELD.width / 2, 354);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 18px ${FONT}`;
  ctx.fillText('SPACE / ↑ jump      ↓ slide      CLICK or TAP too', FIELD.width / 2, 408);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `800 22px ${FONT}`;
  ctx.fillText('▶  PRESS SPACE TO RUN', FIELD.width / 2, 462);
  if (best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 14px ${FONT}`;
    ctx.fillText(`Best score so far: ${Math.floor(best)}`, FIELD.width / 2, 500);
  }
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(10,6,14,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 440, 260, 400, 160);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', FIELD.width / 2, 322);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('Press P or Space to keep running.', FIELD.width / 2, 362);
}

export function drawOver(ctx, state, best) {
  ctx.fillStyle = 'rgba(10,6,14,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 340, 170, 600, 340);
  ctx.fillStyle = '#e5534b';
  ctx.font = `800 44px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('CAUGHT!', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText('The farmer got you at ' + Math.floor(state.metres) + 'm.', FIELD.width / 2, 280);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText(`Score ${Math.floor(state.score)} · Best ${Math.floor(Math.max(best, state.score))}`, FIELD.width / 2, 314);
  ctx.fillText('The oven was already warm. Next time, jump earlier.', FIELD.width / 2, 344);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `800 20px ${FONT}`;
  ctx.fillText('Press R or click to run again', FIELD.width / 2, 412);
}

export function drawEscaped(ctx, state, best) {
  ctx.fillStyle = 'rgba(10,6,14,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 340, 170, 600, 340);
  ctx.fillStyle = '#4ade80';
  ctx.font = `800 44px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('ESCAPED!', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText('1000 metres — Thanksgiving is cancelled.', FIELD.width / 2, 280);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText(`Score ${Math.floor(state.score)} · Best ${Math.floor(Math.max(best, state.score))}`, FIELD.width / 2, 314);
  ctx.fillText('The turkey lives to gobble another day.', FIELD.width / 2, 344);
  ctx.fillStyle = PALETTE.corn;
  ctx.font = `800 20px ${FONT}`;
  ctx.fillText('Press R or click to run again', FIELD.width / 2, 412);
}
