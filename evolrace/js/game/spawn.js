// Появление новых объектов за правым краем экрана
import { audioCtx } from '../audio/engine.js';
import { musicStartTime } from '../audio/sequencer.js';
import { STEP_SEC } from '../audio/song.js';
import { srand } from '../core/rng.js';
import { clouds, crowds, dino, game, hearts, obstacles, pits, platforms, unicorns } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { DINO_X, GROUND_Y, W } from '../core/view.js';

const STEP_FRAMES = STEP_SEC * 60; // длина шага музыки в кадрах
const APEX_FRAMES = 18.6;          // за столько кадров прыжок достигает вершины

// Где поставить объект, чтобы прыжок через него пришёлся на шаг музыки jumpStep.
// Если объект не успевает появиться за краем экрана - сдвигаем на целое число циклов по cycleSteps шагов
function spawnXForStep(jumpStep, { cycleSteps, margin, shift = 0 }) {
  const triggerX = DINO_X + dino.w * 0.5 + APEX_FRAMES * game.speed - shift;
  let framesToJump = cycleSteps * STEP_FRAMES;
  if (audioCtx && musicStartTime) {
    const elapsedSteps = (audioCtx.currentTime - musicStartTime) / STEP_SEC;
    framesToJump = (jumpStep - elapsedSteps) * STEP_FRAMES;
  }
  const minPathFrames = (W + margin - triggerX) / game.speed;
  while (framesToJump < minPathFrames) framesToJump += cycleSteps * STEP_FRAMES;
  return triggerX + framesToJump * game.speed;
}

const obstacleSpawnX = (jumpStep) => spawnXForStep(jumpStep, { cycleSteps: 32, margin: 10 });

const CACTUS_SIZES = [
  { w: 16, h: 32 }, { w: 22, h: 44 }, { w: 34, h: 32 },
  { w: 50, h: 32 }, { w: 30, h: 44 }
];

export function spawnObstacle(jumpStep) {
  const size = CACTUS_SIZES[Math.floor(srand() * CACTUS_SIZES.length)];
  const x = obstacleSpawnX(jumpStep);
  const ground = terrainHeight(x);
  if (ground === null) return;
  obstacles.push({ kind: 'cactus', x: x, y: ground - size.h, w: size.w, h: size.h });
}

// Птеродактиль летит на высоте низкого кактуса - его тоже надо перепрыгнуть
export function spawnBird(jumpStep) {
  obstacles.push({ kind: 'bird', x: obstacleSpawnX(jumpStep), y: GROUND_Y - 42, w: 40, h: 24, wing: 0 });
}

const randomPitWidth = () => 55 + Math.floor(srand() * 35);

export function spawnPitAt(jumpStep) {
  const w = randomPitWidth();
  pits.push({ x: spawnXForStep(jumpStep, { cycleSteps: 64, margin: 30, shift: w / 2 }), w: w });
}

// Яма без привязки к музыке - для запасного режима без аудио
export function spawnPit() {
  const w = randomPitWidth();
  if (obstacles.some((o) => o.x > W - 60)) return;
  if (pits.some((pit) => pit.x + pit.w > W - 80)) return;
  pits.push({ x: W + 30, w: w });
}

export function spawnPlatform() {
  if (game.score < 80) {
    game.nextPlatformIn = 150;
    return;
  }
  const heights = [GROUND_Y - 70, GROUND_Y - 100, GROUND_Y - 85];
  const y = heights[Math.floor(srand() * heights.length)];
  platforms.push({ x: W + 20, y: y, w: 70 + Math.floor(srand() * 60), h: 10 });
  game.nextPlatformIn = 350 + Math.floor(srand() * 400);
}

export function spawnCloud() {
  clouds.push({
    x: W + 20, y: 20 + Math.random() * 70,
    w: 40 + Math.random() * 20
  });
}

export function spawnUnicorn() {
  // Высота, на которой герой может приземлиться сверху прыжком
  const minY = GROUND_Y - 130;
  const maxY = GROUND_Y - 70;
  unicorns.push({
    x: W + 20, y: minY + srand() * (maxY - minY),
    w: 50, h: 30, wing: 0,
    vx: -(game.speed * 0.7 + srand() * 1.5),
    bobPhase: srand() * Math.PI * 2,
    bobY: 0,
    rainbowIdx: 0,
    ridden: false
  });
  game.nextUnicornIn = 250 + Math.floor(srand() * 400);
}

export function spawnCrowd() {
  crowds.push({ x: W + 20, cheerFrame: 0 });
  game.nextCrowdIn = 700 + Math.floor(srand() * 600);
}

export function spawnHeart() {
  if (hearts.some((h) => h.x > 0)) return; // одно уже на экране
  hearts.push({
    x: W + 20,
    y: GROUND_Y - 70 - Math.floor(srand() * 40),
    bobPhase: 0,
    collected: false
  });
}
