// Заставка: рыба выпрыгивает из воды и превращается в ящерицу, пока камера отъезжает.
// t - прогресс 0..1. Заставка начинается с t = 0.3: плавание под водой уже показал титульный экран
import { INTRO_LEN, dino, game } from '../core/state.js';
import { DINO_X, GROUND_Y, H, W, ctx } from '../core/view.js';
import { startRun } from '../game/flow.js';
import { drawLizard } from '../render/heroes.js';
import { clearBubbles, drawBubbles, spawnBubble, updateBubbles } from './bubbles.js';
import { drawFish, drawFishToLizard } from './fish.js';
import { readyFish } from './ready.js';
import { WATER_ZOOM, drawSplash, drawWaterScene, easeInOut, lerp, smoothstep, withCamera } from './water-scene.js';

const progress = () => 1 - game.introTimer / INTRO_LEN;

export function updateIntro() {
  game.introTimer--;
  // Пузырьки: часто в начале, реже к концу
  if (game.introTimer % (progress() < 0.5 ? 3 : 8) === 0) spawnBubble();
  updateBubbles(game.introTimer);
  if (game.introTimer <= 0) {
    clearBubbles();
    startRun();
  }
}

export function drawIntro() {
  const t = progress();
  const waterY = GROUND_Y - 4;
  const heroX = DINO_X + 22;
  // Камера одновременно отъезжает и переходит с линии воды в центр экрана
  const cam = t < 0.55 ? 0 : t < 0.95 ? smoothstep((t - 0.55) / 0.40) : 1;
  const focusX = lerp(heroX, W / 2, cam);
  const focusY = lerp(waterY, H / 2, cam);
  const zoom = WATER_ZOOM - cam * (WATER_ZOOM - 1);

  withCamera(focusX, focusY, zoom, () => {
    drawWaterScene({
      focusX,
      focusY,
      waterY,
      landY: GROUND_Y - 2,
      land: t < 0.40 ? 0 : t < 0.55 ? easeInOut((t - 0.40) / 0.15) : 1,
      clock: game.introTimer,
      cloudY: (i) => waterY - 80 - (i % 2) * 30
    });
    // Слева ещё видна вода после выхода
    if (t > 0.55 && t < 0.85) {
      ctx.fillStyle = 'rgba(40,90,180,' + (0.4 * (1 - (t - 0.55) / 0.30)) + ')';
      ctx.fillRect(heroX - W, waterY + 4, W - 60, 100);
    }
    if (t < 0.60) drawBubbles(heroX, waterY, t < 0.55 ? 1 : 1 - (t - 0.55) / 0.05);
    drawCreature(t, heroX, waterY);
  });
}

function drawCreature(t, heroX, waterY) {
  const surface = { x: heroX - 12, y: waterY + 8 };
  if (t < 0.42) {
    // Всплытие - от места, где рыба была на титульном экране
    const rise = easeInOut((t - 0.30) / 0.12);
    const wobble = 0.3 * (1 - rise);
    const x = lerp(readyFish.x || heroX - 18, surface.x, rise) + Math.sin(game.introTimer * 0.10) * 6 * wobble;
    const y = lerp(readyFish.y || waterY + 30, surface.y, rise) + Math.sin(game.introTimer * 0.08) * 3 * wobble;
    drawFish(x, y, false, Math.sin(game.introTimer * 0.12) * 0.10);
  } else if (t < 0.55) {
    // Прыжок по дуге: рыба приземляется низом тела на землю
    const jump = easeInOut((t - 0.42) / 0.13);
    const arc = -Math.sin(jump * Math.PI) * 35;
    drawFish(lerp(surface.x, heroX, jump), lerp(surface.y, GROUND_Y - 6, jump) + arc, true, jump * Math.PI * 0.35);
    if (jump < 0.25) drawSplash(surface.x, waterY, jump * 50, 1 - jump * 4);
  } else if (t < 0.95) {
    // Превращение: существо растёт вверх, ноги остаются на земле. Потом ждёт, пока камера отъедет
    const morph = t < 0.80 ? easeInOut((t - 0.55) / 0.25) : 1;
    drawFishToLizard(lerp(heroX, dino.x + dino.w / 2, morph), GROUND_Y - 6 - 6 * morph, morph);
  } else {
    drawLizard(); // обычный спрайт - игра начнётся без скачка
  }
}
