// Точка входа: подключает управление, запускает звук и игровой цикл
import './ui/debug-api.js';
import './ui/lifecycle.js';
import './ui/input.js';
import { initAudio } from './audio/sequencer.js';
import { game } from './core/state.js';
import { stepGame } from './game/step.js';
import { render } from './render/render.js';
import { prewarm } from './ui/prewarm.js';
import { splash } from './ui/splash.js';

// Игра рассчитана на 60 кадров в секунду. На экранах 90/120/144 Гц лишние кадры пропускаются.
// Остаток времени переносится на следующий кадр, иначе на 90 Гц получалось бы 45 кадров вместо 60
const TARGET_FRAME_TIME = 1000 / 60;
let lastFrameTimestamp = 0;

function loop(timestamp = 0) {
  requestAnimationFrame(loop);
  if (splash.visible || game.paused) return;
  if (timestamp - lastFrameTimestamp < TARGET_FRAME_TIME - 1) return;
  lastFrameTimestamp = Math.max(lastFrameTimestamp + TARGET_FRAME_TIME, timestamp - TARGET_FRAME_TIME);
  stepGame();
  render();
}

// В Android WebView звук включается сразу, в браузере - после первого нажатия
initAudio();
setTimeout(prewarm, 200);
loop();
