// Один игровой кадр во время забега
import { audioCtx } from '../audio/engine.js';
import { playOutroMelody } from '../audio/outro-music.js';
import { nightFactor } from '../core/day-cycle.js';
import { OUTRO_LEN, STATE, clearSignals, dino, game, signals } from '../core/state.js';
import { GROUND_Y } from '../core/view.js';
import { tickBeatBones } from '../render/ground.js';
import { STAGE_LANDMARKS } from '../render/landmarks.js';
import { tickBeatStars } from '../render/sky.js';
import { FINAL_BOSS_COUNT, spawnBoss, updateBoss } from './bosses.js';
import { fadeStains, updateChasers, updateRainbows } from './chasers.js';
import { updateComets } from './comets.js';
import { updateDestruction, updateDust } from './destruction.js';
import { animateHeroLegs, checkObstacleHits, saveHighScore, updateHeroPhysics } from './hero.js';
import { updateNewspapers } from './newspapers.js';
import {
  scrollGroundDetails, scrollLandmarks, scrollTerrain, updateClouds, updateCrowds, updateHearts, updateMonolith,
  updateObstacles, updatePlatforms, updatePoops
} from './scenery.js';
import { updateTrain } from './train.js';
import { tryMountUnicorn, updateRiding, updateUnicorns } from './unicorns.js';
import { updateWeather } from './weather.js';

const START_SPEED = 4;
const ACCELERATION = 0.0003;

// Порядок шагов важен: например, сигналы ритма взводятся до кадра и гаснут в самом конце
export function update() {
  if (game.state !== STATE.RUN) return;
  game.frameCount++;
  updateSpeed();
  game.score += 0.15;

  updateWeather();
  updateTrain();
  if (updateFinalRun()) return;
  if (game.flatGroundTimer > 0) game.flatGroundTimer--;

  if (!audioCtx) emulateBeat();
  tickBeatStars();
  tickBeatBones();
  updateDayPhase();
  summonBoss();
  if (game.activeBoss) updateBoss();
  updateMonolith();

  scrollTerrain();
  updateHeroPhysics();
  animateHeroLegs();
  updateClouds();
  scrollGroundDetails();
  updateObstacles();
  updatePlatforms();
  updatePoops();
  updateUnicorns();
  updateRiding();
  tryMountUnicorn();
  updateRainbows();
  fadeStains();
  scrollLandmarks();
  updateCrowds();
  updateHearts();
  updateChasers();
  updateDestruction();
  updateDust();
  checkObstacleHits();
  updateComets();
  updateNewspapers();

  clearSignals();
}

// До 10-го босса скорость растёт, на обратном пути возвращается к стартовой
function updateSpeed() {
  if (game.bossDefeated < 10) game.speed += ACCELERATION;
  else game.speed = Math.max(START_SPEED, game.speed - ACCELERATION);
}

// Последний уровень - бег без босса до финальной сцены. Возвращает true, когда она началась
function updateFinalRun() {
  if (game.outroPendingTimer <= 0) return false;
  game.outroPendingTimer--;
  // За 6 сек до outro: 1 сек плавный переход к ровной поверхности + 5 сек без препятствий
  if (game.outroPendingTimer === 360) game.flatGroundTimer = 360;
  if (game.outroPendingTimer > 0) return false;

  game.state = STATE.OUTRO;
  saveHighScore();
  game.outroTimer = OUTRO_LEN;
  game.activeBoss = null;
  // Ставим героя на землю - он мог быть в прыжке или на единороге
  dino.y = GROUND_Y - 44;
  dino.vy = 0;
  dino.onGround = true;
  dino.ducking = false;
  dino.riding = null;
  dino.onPlatform = null;
  playOutroMelody();
  return true;
}

// Без аудио ритма нет - сами взводим сигналы с той же частотой (140 BPM, шаг 16-й = 6.4 кадра)
function emulateBeat() {
  if (game.frameCount % 13 === 0) signals.unicornPoop = true; // ~ 8-я нота
  if (game.frameCount % 26 === 0) signals.star = true;        // ~ 4-я доля
  if (game.frameCount % 52 === 0) signals.bones = true;       // ~ половина такта
}

// Полный круг дня и ночи - за 1400 очков. Фаза плавно догоняет цель, чтобы после +200 очков
// за босса солнце не прыгало
function updateDayPhase() {
  const target = ((game.score / 1400) + 0.15) % 1;
  // Кратчайшее расстояние по кругу (например 0.95 -> 0.05 = +0.1, а не -0.9)
  let diff = target - game.dayPhase;
  if (diff > 0.5) diff -= 1;
  else if (diff < -0.5) diff += 1;
  game.dayPhase = (game.dayPhase + diff * 0.05 + 1) % 1;
  game.night = nightFactor() > 0.5;
}

// Босс выходит на закате солнца и на заходе луны. На заходе луны сменяется и эпоха
function summonBoss() {
  const canSpawn = !game.activeBoss && game.score > 80 &&
    game.outroPendingTimer === 0 && game.bossDefeated < FINAL_BOSS_COUNT;
  if (canSpawn && game.cheatBossTimer > 0) {
    game.cheatBossTimer--;
    if (game.cheatBossTimer === 0) spawnBoss();
  } else if (canSpawn) {
    const sunset = game.prevDayPhase < 0.55 && game.dayPhase >= 0.55 && game.dayPhase < 0.58;
    const moonset = game.prevDayPhase > 0.95 && game.dayPhase < 0.1;
    if (sunset || moonset) spawnBoss();
    if (moonset) game.bgStage = (game.bgStage + 1) % STAGE_LANDMARKS.length;
  }
  game.prevDayPhase = game.dayPhase;
}
