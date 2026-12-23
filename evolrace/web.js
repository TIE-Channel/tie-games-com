// What the game needs in a browser and not in the app. The app has js/services (ads, purchase) in its place
import { audioCtx } from './js/audio/engine.js';
import { STATE, game, isMenuScreen } from './js/core/state.js';
import { stepGame } from './js/game/step.js';
import { render } from './js/render/render.js';
import { getOutroProgress } from './js/screens/outro.js';
import { splash } from './js/ui/splash.js';

// === Sound ===
// Phones allow sound only once a finger is lifted, but the game reacts when it touches the screen.
// Without sound there is no music clock either, and obstacles come with the music
function unlockSound() {
  if (audioCtx && audioCtx.state !== 'running' && !game.paused) audioCtx.resume().catch(() => {});
}
for (const type of ['touchend', 'click', 'keydown']) {
  document.addEventListener(type, unlockSound, { capture: true });
}

// === Keyboard ===
const soundButton = document.getElementById('sound-btn');

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) {
    e.stopPropagation(); // Ctrl+R and Alt+Left belong to the browser
  } else if (e.repeat && (e.code === 'Space' || e.code === 'ArrowUp')) {
    // A held key would jump again in the air and skip the Game Over screen
    e.preventDefault();
    e.stopPropagation();
  } else if (e.code === 'Enter' && !e.repeat && e.target === soundButton) {
    e.preventDefault();
    soundButton.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  }
}, { capture: true });

// === Speed ===
// The game loop in js/main.js makes one step per picture and drops the time it cannot catch up with.
// Browsers that save battery draw only 30 pictures per second, so the dropped steps are made here
const STEP_MS = 1000 / 60;
const MAX_EXTRA_STEPS = 2;
const LONG_GAP_MS = 250; // after a pause there is nothing to catch up with
let lastStepAt = 0;
let droppedMs = 0;

function catchUp(timestamp) {
  requestAnimationFrame(catchUp);
  // The same arithmetic as in js/main.js
  if (splash.visible || game.paused) return;
  const elapsed = timestamp - lastStepAt;
  if (elapsed < STEP_MS - 1) return;
  lastStepAt = Math.max(lastStepAt + STEP_MS, timestamp - STEP_MS);

  if (elapsed > LONG_GAP_MS) droppedMs = 0;
  else droppedMs = Math.min(droppedMs + Math.max(0, elapsed - 2 * STEP_MS), MAX_EXTRA_STEPS * STEP_MS);
  while (droppedMs >= STEP_MS - 1) {
    droppedMs = Math.max(0, droppedMs - STEP_MS);
    stepGame();
  }
}
requestAnimationFrame(catchUp);

// === Phone held upright ===
// "Rotate your device" covers the game then, so it must wait. The game pauses on blur and goes on on focus
const upright = window.matchMedia('(orientation: portrait) and (pointer: coarse)');

function pauseWhenUpright() {
  if (upright.matches) window.dispatchEvent(new Event('blur'));
}
upright.addListener(() => {
  if (upright.matches) pauseWhenUpright();
  else if (!document.hidden) window.dispatchEvent(new Event('focus'));
});
window.addEventListener('focus', pauseWhenUpright);
window.addEventListener('pageshow', pauseWhenUpright);
document.addEventListener('visibilitychange', pauseWhenUpright);
pauseWhenUpright();

// A new size clears the picture, and a paused game does not draw it again
window.addEventListener('resize', () => {
  if (game.paused && !splash.visible) render();
});

// === Links ===
// Shown between runs only, so nobody leaves the page by accident while playing
const homeLink = document.getElementById('tie-corner-link');
const playLink = document.getElementById('google-play-link');

setInterval(() => {
  const isMenu = isMenuScreen();
  // At the end of the game the logo belongs to "Congratulations!"
  const isFinale = game.state === STATE.OUTRO && getOutroProgress() > 0.85;
  homeLink.style.display = isMenu || isFinale ? 'flex' : 'none';
  playLink.style.display = isMenu ? 'block' : 'none';
}, 200);
