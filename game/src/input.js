// Input: keyboard, mouse and touch, all feeding one shape: { jump, slide }.
// Jump is edge-triggered through the world's buffer; holding Down slides.
export function makeInput(canvas, hooks) {
  const keys = new Set();
  const state = { jump: false, slide: false };

  function recompute() {
    state.jump = keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');
    state.slide = keys.has('ArrowDown') || keys.has('KeyS');
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    recompute();
    if (e.code === 'KeyP') hooks.onPause();
    if (e.code === 'KeyR') hooks.onRestart();
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') hooks.onAction();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    recompute();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    recompute();
  });

  // Pointer: tap the upper half to jump, hold the lower half to slide.
  function pointerJump(e) {
    e.preventDefault();
    hooks.onAction();
    state.jump = true;
    setTimeout(() => { state.jump = false; }, 120);
  }
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const y = (e.clientY - rect.top) / rect.height;
    if (y > 0.72) {
      state.slide = true;
    } else {
      pointerJump(e);
    }
  });
  window.addEventListener('pointerup', () => { state.slide = false; });
  return state;
}
