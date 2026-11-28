// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (jump when an obstacle is close and low, slide under a
// branch, chase the nearest corn), so the frame is what a short game really
// looks like and the same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED, EVENT_NONE } from './world.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;

/** The autopilot's input for this step: jump, slide, or run. `late` plays
 * like a hurried player: it jumps into branches instead of sliding under
 * them, so it is caught once the run speeds up. */
function autopilot(world, late = false) {
  const s = world.state;
  const p = s.player;
  const px = 220; // PLAYER.x
  let jump = false;
  let slide = false;
  // Nearest obstacle ahead of the turkey's beak.
  let near = null;
  for (const o of s.obstacles) {
    if (o.x + o.w < px) continue;
    if (near === null || o.x < near.x) near = o;
  }
  if (near !== null) {
    const gap = near.x - (px + 64);
    if (near.slide) {
      if (late) {
        // A hurried player jumps at the hanging knife instead of sliding.
        if (p.grounded && gap < 160 && gap > -10) jump = true;
      } else if (gap < 220 && gap > -20) {
        slide = true;
      }
    } else if (p.grounded && gap < 75 && gap > -10) {
      // Jump in a narrow window: the jump's feet-clear span (rise above the
      // obstacle top) is ~0.4s, and the widest oven needs the jump to start
      // with the gap between ~57 and ~79px — 75px lands the turkey past it
      // before its feet drop back to the oven's top edge.
      jump = true;
    }
  }
  // Chase corn that floats above the ground — but never when an obstacle is
  // close enough that the hop would leave the turkey airborne at the wrong
  // moment: a corn hop that ends inside an oven is how runs end.
  if (!jump && !slide && p.grounded && (near === null || near.x - (px + 64) > 520)) {
    for (const c of s.corns) {
      const gap = c.x - (px + 64);
      if (!c.taken && gap > 0 && gap < 130 && c.y < FIELD.groundY - 130) {
        jump = true;
        break;
      }
    }
  }
  return { jump, slide };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 * The play pilot jumps in time and keeps all its lives; the end pilot jumps
 * late on purpose, so it is caught once the run speeds up, as a hurried
 * player is.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // The title scene plays behind the title panel, steered by the same
    // autopilot, so the bird is mid-run instead of mid-collision.
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, autopilot(world, false));
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const late = name === 'end';
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = world.step(STEP, autopilot(world, late));
    if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) break;
  }
  const s = world.state;
  if (s.escaped) return { screen: SCREEN_ESCAPED, best: Math.floor(s.score) };
  if (s.over) return { screen: SCREEN_OVER, best: Math.floor(s.score) };
  return { screen: SCREEN_PLAY, best: Math.floor(s.score) };
}
