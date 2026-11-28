// The world: a side-scrolling runner. The turkey runs right on its own; the
// player jumps (Space / ArrowUp / tap) over fences, ovens and hay bales,
// slides (ArrowDown / S) under low branches, and collects corn. The farmer
// chases from behind: every hit closes the gap, and three hits — or the gap
// reaching zero — means caught. Reach ESCAPE_METRES and the turkey escapes.
//
// Everything is a pure step function of the state and the inputs, so the
// screenshot autopilot and a human play by the same rules.
import { CORN, ESCAPE_METRES, FARMER, FIELD, LIVES, OBSTACLE, PLAYER, PX_PER_METRE, RUN, STEP } from './config.js';
import { makeRandom } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1 << 0;
export const EVENT_CORN = 1 << 1;
export const EVENT_CAUGHT = 1 << 2;
export const EVENT_ESCAPED = 1 << 3;

export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_BALE = 'bale';
export const KIND_BRANCH = 'branch';
export const KIND_CORN = 'corn';

const OBSTACLE_KINDS = [
  { kind: KIND_FENCE, w: 26, h: 74, jump: true },
  { kind: KIND_BALE, w: 58, h: 52, jump: true },
  { kind: KIND_OVEN, w: 78, h: 96, jump: true },
  { kind: KIND_BRANCH, w: 90, h: 30, slide: true },
];

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class World {
  constructor(seed = 20261128) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = makeRandom(this.seed);
    this.state = {
      time: 0,
      distancePx: 0,
      metres: 0,
      score: 0,
      lives: LIVES,
      gap: FARMER.startGap,
      level: 1,
      over: false,
      escaped: false,
      player: {
        y: FIELD.groundY - PLAYER.height,
        vy: 0,
        grounded: true,
        sliding: false,
        slideTimer: 0,
        coyote: 0,
        buffer: 0,
        invuln: 0,
        runPhase: 0,
      },
      obstacles: [],
      corns: [],
      spawnIn: 1.2,
      cornIn: 0.8,
      clouds: [],
      bushes: [],
    };
    for (let i = 0; i < 5; i += 1) {
      this.state.clouds.push({ x: this.rng() * FIELD.width, y: 40 + this.rng() * 140, s: 0.6 + this.rng() * 0.9, v: 8 + this.rng() * 14 });
    }
    for (let i = 0; i < 8; i += 1) {
      this.state.bushes.push({ x: this.rng() * FIELD.width, s: 0.7 + this.rng() * 0.8 });
    }
  }

  get speed() {
    const s = RUN.baseSpeed + (this.state.level - 1) * RUN.speedPerLevel;
    return Math.min(s, RUN.maxSpeed);
  }

  get level() {
    return Math.min(RUN.maxLevel, 1 + Math.floor(this.state.metres / RUN.levelMetres));
  }

  playerBox() {
    const p = this.state.player;
    const h = p.sliding ? PLAYER.slideHeight : PLAYER.height;
    return { x: PLAYER.x, y: p.y + (PLAYER.height - h), w: PLAYER.width, h };
  }

  spawnObstacle() {
    const def = OBSTACLE_KINDS[Math.floor(this.rng() * OBSTACLE_KINDS.length)];
    const y = def.kind === KIND_BRANCH ? FIELD.groundY - 108 : FIELD.groundY - def.h;
    this.state.obstacles.push({ kind: def.kind, x: FIELD.width + 40, y, w: def.w, h: def.h, jump: !!def.jump, slide: !!def.slide, passed: false });
  }

  spawnCornArc() {
    const n = 3 + Math.floor(this.rng() * 3);
    const baseY = FIELD.groundY - 96 - this.rng() * 90;
    const golden = this.rng() < CORN.goldenChance;
    for (let i = 0; i < n; i += 1) {
      const arc = Math.sin((i / (n - 1)) * Math.PI);
      this.state.corns.push({
        x: FIELD.width + 40 + i * 44,
        y: baseY - arc * 56,
        w: 26,
        h: 26,
        golden,
        taken: false,
      });
    }
  }

  /** One fixed step. input: { jump, slide } held this step. Returns events. */
  step(dt, input) {
    const s = this.state;
    if (s.over) return EVENT_NONE;
    let events = EVENT_NONE;
    s.time += dt;
    s.level = this.level;

    // Player vertical motion.
    const p = s.player;
    if (input.jump) p.buffer = PLAYER.buffer;
    else p.buffer = Math.max(0, p.buffer - dt);
    if (p.grounded) p.coyote = PLAYER.coyote;
    else p.coyote = Math.max(0, p.coyote - dt);
    if (p.buffer > 0 && p.coyote > 0) {
      p.vy = PLAYER.jumpVelocity;
      p.grounded = false;
      p.coyote = 0;
      p.buffer = 0;
      p.sliding = false;
    }
    p.sliding = input.slide && p.grounded;
    if (p.sliding) p.slideTimer = 0.45;
    else p.slideTimer = Math.max(0, p.slideTimer - dt);
    p.vy += PLAYER.gravity * dt;
    p.y += p.vy * dt;
    if (p.y >= FIELD.groundY - PLAYER.height) {
      p.y = FIELD.groundY - PLAYER.height;
      p.vy = 0;
      p.grounded = true;
    } else {
      p.grounded = false;
    }
    p.invuln = Math.max(0, p.invuln - dt);
    p.runPhase += dt * (this.speed / 40);

    // The run itself: distance, score, the farmer's slow recovery.
    const dx = this.speed * dt;
    s.distancePx += dx;
    s.metres = s.distancePx / PX_PER_METRE;
    s.score += dx / 10;
    s.gap = Math.min(FARMER.startGap, s.gap + FARMER.recoverGap * dt);

    // Spawning.
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) {
      this.spawnObstacle();
      const scale = Math.pow(OBSTACLE.intervalScale, s.level - 1);
      const base = OBSTACLE.interval * scale;
      s.spawnIn = Math.max(OBSTACLE.minInterval, base + (this.rng() * 2 - 1) * OBSTACLE.intervalJitter);
    }
    s.cornIn -= dt;
    if (s.cornIn <= 0) {
      this.spawnCornArc();
      s.cornIn = 1.6 + this.rng() * 1.8;
    }

    // Move the world left; scenery drifts with parallax.
    for (const c of s.clouds) {
      c.x -= c.v * dt;
      if (c.x < -160) { c.x = FIELD.width + 40; c.y = 40 + this.rng() * 140; }
    }
    for (const b of s.bushes) {
      b.x -= dx * 0.35;
      if (b.x < -80) b.x = FIELD.width + this.rng() * 120;
    }
    for (const o of s.obstacles) o.x -= dx;
    for (const c of s.corns) c.x -= dx;
    s.obstacles = s.obstacles.filter((o) => o.x + o.w > -80);
    s.corns = s.corns.filter((c) => c.x + c.w > -80 && !c.taken);

    // Corn pickup.
    const box = this.playerBox();
    for (const c of s.corns) {
      if (!c.taken && overlap(box, c)) {
        c.taken = true;
        s.score += c.golden ? CORN.goldenPoints : CORN.points;
        events |= EVENT_CORN;
      }
    }

    // Obstacle hits and clean passes.
    for (const o of s.obstacles) {
      if (!o.passed && o.x + o.w < PLAYER.x) {
        o.passed = true;
        s.score += 5;
      }
      if (p.invuln <= 0 && overlap(box, o)) {
        s.lives -= 1;
        s.gap -= FARMER.hitGap;
        p.invuln = PLAYER.invulnerable;
        events |= EVENT_HIT;
        // Knock the turkey back onto its feet: a small hop so the hit reads.
        if (p.grounded) p.vy = -320;
        if (s.lives <= 0 || s.gap <= 0) {
          s.over = true;
          events |= EVENT_CAUGHT;
          return events;
        }
      }
    }

    // Escape!
    if (s.metres >= ESCAPE_METRES) {
      s.over = true;
      s.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }
}
