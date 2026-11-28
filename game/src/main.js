// Turkey Run: the game loop. Fixed-step simulation, requestAnimationFrame
// rendering, best score in localStorage. ?shot=start|play|end stages a
// screenshot scene instead of the title screen.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { makeInput } from './input.js';
import { drawEscaped, drawHud, drawOver, drawPause, drawTitle, drawWorld, SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { EVENT_CAUGHT, EVENT_ESCAPED, World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  canvas.width = FIELD.width * dpr;
  canvas.height = FIELD.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let best = 0;
try {
  best = Number(localStorage.getItem(BEST_KEY) || 0) || 0;
} catch {
  best = 0;
}

const world = new World();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let screen = SCREEN_TITLE;
let paused = false;
let shotBest = 0;

if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  shotBest = staged.best;
  best = Math.max(best, shotBest);
}

const input = makeInput(canvas, {
  onPause: () => {
    if (screen === SCREEN_PLAY) {
      paused = !paused;
      screen = paused ? SCREEN_PAUSE : SCREEN_PLAY;
    }
  },
  onRestart: () => {
    if (screen === SCREEN_OVER || screen === SCREEN_ESCAPED) restart();
  },
  onAction: () => {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_OVER || screen === SCREEN_ESCAPED) {
      restart();
    } else if (screen === SCREEN_PAUSE) {
      paused = false;
      screen = SCREEN_PLAY;
    }
  },
});

function restart() {
  world.reset();
  screen = SCREEN_PLAY;
  paused = false;
}

function saveBest() {
  const s = Math.floor(world.state.score);
  if (s > best) {
    best = s;
    try {
      localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // Private mode: the score just lives for this visit.
    }
  }
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (screen === SCREEN_PLAY && !paused) {
    acc += dt;
    while (acc >= STEP) {
      const events = world.step(STEP, input);
      acc -= STEP;
      if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) {
        saveBest();
        screen = world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER;
        break;
      }
    }
  }

  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWorld(ctx, world.state, screen);
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSE) drawHud(ctx, world.state, best);
  if (screen === SCREEN_TITLE) drawTitle(ctx, best);
  if (screen === SCREEN_PAUSE) drawPause(ctx);
  if (screen === SCREEN_OVER) drawOver(ctx, world.state, best);
  if (screen === SCREEN_ESCAPED) drawEscaped(ctx, world.state, best);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
