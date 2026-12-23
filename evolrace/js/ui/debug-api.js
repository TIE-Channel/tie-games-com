// window._evolrace - доступ к игре из консоли и автотестов (скриншоты, запись видео)
import { STATE, game } from '../core/state.js';
import { startAtLevel, startRun } from '../game/flow.js';
import { gameOver } from '../game/hero.js';
import { stepGame } from '../game/step.js';
import { render } from '../render/render.js';
import { getOutroProgress } from '../screens/outro.js';

const MAX_TICK_MS = 2000;

window._evolrace = {
  STATE,
  getState: () => game.state,
  getOutroProgress,
  getFrameCount: () => game.frameCount,

  // То же, что чит-код "ittedNN". skipIntro - сразу начать забег
  applyCheat(level, skipIntro) {
    startAtLevel(level);
    if (skipIntro) {
      game.introTimer = 0;
      startRun();
    }
    return true;
  },

  forceGameOver() {
    if (game.state !== STATE.RUN && game.state !== STATE.INTRO) return false;
    gameOver();
    return true;
  },

  // Прогоняет до count кадров подряд, когда requestAnimationFrame замедлен. Возвращает, сколько успел
  tickFrames(count) {
    const startedAt = Date.now();
    let done = 0;
    while (done < count && game.state !== STATE.OVER && Date.now() - startedAt <= MAX_TICK_MS) {
      stepGame();
      render();
      done++;
    }
    return done;
  }
};
