// Turkey Run: every tuning number and colour in one place. The playfield is
// a fixed 1280x720 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

// The simulation's fixed step, in seconds: 60 updates a second whatever the
// display's rate.
export const STEP = 1 / 60;

// How far, in metres, the turkey must run to escape Thanksgiving dinner.
export const ESCAPE_METRES = 1000;
// Pixels per metre of run.
export const PX_PER_METRE = 50;

export const PLAYER = {
  x: 220,
  width: 64,
  height: 56,
  slideHeight: 30,
  jumpVelocity: -950,
  gravity: 2600,
  coyote: 0.09,
  buffer: 0.12,
  invulnerable: 1.6,
};

export const RUN = {
  baseSpeed: 420,
  speedPerLevel: 34,
  maxSpeed: 760,
  // Metres of run per level: speed and spawn rates grow each level.
  levelMetres: 150,
  maxLevel: 10,
};

export const LIVES = 3;

// The farmer starts this far behind the turkey, in pixels. A hit closes the
// gap by HIT_GAP; when it reaches 0 the turkey is caught.
export const FARMER = { startGap: 170, hitGap: 70, recoverGap: 6 };

export const OBSTACLE = {
  // px before the next obstacle, scaled by level.
  interval: 1.15,
  intervalJitter: 0.7,
  minInterval: 0.55,
  intervalScale: 0.93,
};

export const CORN = { points: 10, goldenPoints: 25, goldenChance: 0.12 };

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#7a3b5e',
  skyLow: '#e0784a',
  sun: '#ffd166',
  cloud: '#f4e3d3',
  hillFar: '#5c2f52',
  hillNear: '#3d2340',
  barn: '#4a2430',
  barnRoof: '#33202c',
  ground: '#3a2b22',
  grass: '#5a7a3a',
  grassDry: '#b09a4e',
  fence: '#8a6a44',
  player: '#8a5230',
  tail: ['#a0522d', '#d2691e', '#e8a33c'],
  head: '#e8e2d5',
  wattle: '#e5534b',
  beak: '#f2a93b',
  farmerHat: '#c9a227',
  farmerShirt: '#4a7a3a',
  farmerPants: '#3a4a6a',
  oven: '#4a4a52',
  ovenGlow: '#ff6b35',
  knife: '#d7dce3',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  cornHusk: '#7a9a3a',
  panel: '#1d1420',
  text: '#f7f1e5',
  muted: '#c9a89a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
