// Управление: клавиатура, мышь, касания и чит-код
import { audioCtx } from '../audio/engine.js';
import { initAudio } from '../audio/sequencer.js';
import { STATE, dino, game, keys } from '../core/state.js';
import { canvas } from '../core/view.js';
import { LAST_LEVEL, resetGame, returnToTitle, startAtLevel, startGame } from '../game/flow.js';
import { doJump, jumpOrDismount } from '../game/hero.js';
import { applySoundState } from './sound-button.js';
import { splash } from './splash.js';

const GAME_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyR'];

// "Старт" / "ещё раз" на экранах без геймплея. Возвращает true, если нажатие использовано
function handleMenuPress() {
  if (game.menuLocked) return true;
  if (game.state === STATE.READY) {
    startGame();
    return true;
  }
  if (game.state === STATE.OVER) {
    resetGame();
    startGame();
    return true;
  }
  if (game.state === STATE.OUTRO) {
    if (game.outroTimer <= 0) returnToTitle();
    return true;
  }
  return false;
}

function resumeSuspendedAudio() {
  if (audioCtx && audioCtx.state === 'suspended' && !game.paused) {
    audioCtx.resume().catch(() => {});
    return true;
  }
  return false;
}

// Чит-код "ittedNN" на титульном экране или после конца игры - старт с уровня NN (01..19)
let typedText = '';

function handleCheatCode(key) {
  if (game.state !== STATE.READY && game.state !== STATE.OVER) return false;
  if (!key || key.length !== 1) return false;
  typedText = (typedText + key.toLowerCase()).slice(-12);
  const match = typedText.match(/itted(\d{2})$/);
  const level = match ? parseInt(match[1], 10) : 0;
  if (level < 1 || level > LAST_LEVEL) return false;
  typedText = '';
  startAtLevel(level);
  return true;
}

document.addEventListener('keydown', (e) => {
  if (GAME_KEYS.includes(e.code)) e.preventDefault();
  if (splash.visible || game.menuLocked) return;
  keys[e.code] = true;
  resumeSuspendedAudio();
  if (handleCheatCode(e.key)) return;

  if (game.state !== STATE.RUN) {
    // R - только "ещё раз", игру с титульного экрана не начинает
    const isStartKey = e.code === 'Space' || e.code === 'ArrowUp' ||
      (e.code === 'KeyR' && game.state !== STATE.READY);
    if (isStartKey) handleMenuPress();
    return;
  }
  if (e.code === 'Space') jumpOrDismount();
  // Верхом стрелки управляют высотой полёта, см. updateRiding()
  if (e.code === 'ArrowUp' && !dino.riding) doJump();
  if (e.code === 'ArrowDown' && dino.onGround && !dino.riding) dino.ducking = true;
});

document.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'ArrowDown') dino.ducking = false;
});

canvas.addEventListener('mousedown', () => {
  resumeSuspendedAudio();
  if (!handleMenuPress() && game.state === STATE.RUN) jumpOrDismount();
});

// touchstart вместо click - мгновенный отклик на мобильных, без эмуляции mousedown
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  // Браузеры разрешают звук только после жеста пользователя
  if (!audioCtx) initAudio();
  if (resumeSuspendedAudio()) setTimeout(applySoundState, 50);
  if (!handleMenuPress() && game.state === STATE.RUN) jumpOrDismount();
}, { passive: false });

// Фиксируем горизонтальную ориентацию - браузер разрешает это только после касания
function lockOrientation() {
  if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
}
document.addEventListener('touchstart', lockOrientation, { once: true });
document.addEventListener('click', lockOrientation, { once: true });
