// Переходы между экранами: заставка -> забег -> конец игры / финал -> титульный экран
import { playIntroMelody } from '../audio/intro-sounds.js';
import { stopOutroMusic } from '../audio/outro-music.js';
import { stopReadyMusic } from '../audio/ready-music.js';
import { initAudio, restartMusicClock } from '../audio/sequencer.js';
import { resetSong } from '../audio/song.js';
import { resetRng } from '../core/rng.js';
import { INTRO_LEN, STATE, clearScene, dino, game, resetChasers, resetHero, resetRunState } from '../core/state.js';
import { DINO_X, GROUND_Y } from '../core/view.js';
import { beatBones } from '../render/ground.js';
import { beatStars } from '../render/sky.js';
import { resetTutorial } from '../render/tutorial.js';
import { evoStageForBoss } from './bosses.js';
import { spawnMonolith } from './scenery.js';
import { resetWeather } from './weather.js';

export const LAST_LEVEL = 19;

export function startGame() {
  game.state = STATE.INTRO;
  stopReadyMusic();
  // Запускаем со второй фазы (всплытие) - первая фаза (плавание) уже была на READY-экране
  game.introTimer = Math.floor(INTRO_LEN * 0.70);
  dino.evolution = 0;
  // Явно ставим dino в стандартную позицию (фикс для мобильных где DINO_X мог поменяться)
  dino.x = DINO_X;
  dino.y = GROUND_Y - dino.h;
  dino.vy = 0;
  dino.onGround = true;
  dino.riding = null;
  dino.onPlatform = null;
  initAudio();
  playIntroMelody();
}

export function startRun() {
  game.state = STATE.RUN;
  initAudio();
  restartMusicClock(0.15);
  game.flatGroundTimer = 300; // 5 секунд ровной поверхности без препятствий
  spawnMonolith();
}

// Старт сразу с уровня level (1..19) - для чит-кода и отладки
export function startAtLevel(level) {
  if (game.state === STATE.OVER) resetGame();
  startGame();
  game.bossDefeated = level - 1;
  dino.evolution = evoStageForBoss(game.bossDefeated);
  game.score = game.bossDefeated * 100;
  // На последнем уровне босса нет - ящерица бежит до финала; на остальных босс выходит через 5 секунд
  if (level === LAST_LEVEL) game.outroPendingTimer = 300;
  else game.cheatBossTimer = 300;
}

export function resetGame() {
  clearScene();
  beatStars.length = 0;
  beatBones.length = 0;
  resetRunState();
  resetHero();
  resetChasers();
  resetTutorial();
  resetWeather();
  resetSong();
  resetRng();
  restartMusicClock(0.15);
}

export function returnToTitle() {
  stopOutroMusic();
  resetGame();
  game.state = STATE.READY;
}
