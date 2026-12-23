// Связь музыки с игрой: на каждом шаге решает, что появится на сцене
import { BIRD_SPAWN_STEPS, PATTERN, PATTERN_LEN, POWER_PATTERN } from '../audio/song.js';
import { speakHook } from '../audio/voice.js';
import { srand } from '../core/rng.js';
import { game, pendingJumps, signals } from '../core/state.js';
import { spawnCrowd, spawnHeart, spawnUnicorn } from './spawn.js';
import { spawnTrain } from './train.js';

const CYCLE = PATTERN_LEN * 4; // музыкальный цикл - 4 такта

// absStep - шаг от начала забега, p - позиция в такте (0..15)
export function onBeat(absStep, p) {
  if (p % 4 === 0) signals.star = true;
  if (p === 0 || p === 8) signals.bones = true;
  // Единорог и кометы реагируют на каждый ритмический звук
  if (PATTERN.hh[p]) {
    signals.unicornPoop = true;
    signals.cometHH = true;
  }
  if (PATTERN.kick[p]) signals.cometKick = true;
  if (PATTERN.snare[p]) signals.cometSnare = true;

  // Прыжок через кактус приходится на power chord
  if (POWER_PATTERN[absStep % CYCLE]) {
    pendingJumps.push({ step: absStep, type: 'cactus' });
    signals.cometPower = true;
  }
  // Птеродактили появляются после 5-го побеждённого босса
  if (BIRD_SPAWN_STEPS.includes(absStep % (CYCLE * 2)) && game.bossDefeated >= 5) {
    pendingJumps.push({ step: absStep, type: 'bird' });
  }

  // Начало цикла, кроме самого первого: крэш
  if (absStep > 0 && absStep % CYCLE === 0) {
    signals.cometCrash = true;
    signals.dinoPoop = true;
    // Ямы появляются после 1-го побеждённого босса
    if (game.score > 120 && game.bossDefeated >= 1) pendingJumps.push({ step: absStep, type: 'pit' });
    // На каждый второй крэш - вокальный хук и поезд на заднем плане
    if ((absStep / CYCLE) % 2 === 1) {
      speakHook();
      spawnTrain();
    }
    if (srand() < 0.5) spawnUnicorn();
  }
  // Сердце-бонус - примерно раз между боссами
  if (absStep % 1024 === 512) spawnHeart();
  // Группа поддержки - раз в 8 тактов, за 8 шагов до первого кактуса, чтобы стоять ПЕРЕД препятствием
  if (absStep % (CYCLE * 2) === 8) spawnCrowd();
}
