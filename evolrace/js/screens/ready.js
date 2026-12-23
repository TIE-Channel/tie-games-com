// Титульный экран: рыба плавает под водой, над ней - название игры и крайние формы эволюции
import { tickReadyMusic } from '../audio/ready-music.js';
import { dino, game } from '../core/state.js';
import { DINO_X, GROUND_Y, H, W, ctx, drawOffscreen } from '../core/view.js';
import { drawCyborg, drawLizard } from '../render/heroes.js';
import { drawBubbles, spawnBubble, updateBubbles } from './bubbles.js';
import { drawCornerCloud, drawCornerSun } from './corner-sky.js';
import { drawFish } from './fish.js';
import { TITLE, drawSeaText } from './title-text.js';
import { WATER_ZOOM, drawWaterScene, withCamera } from './water-scene.js';

// Где сейчас рыба - с этого места начнётся заставка
export const readyFish = { x: 0, y: 0 };

export function updateReady() {
  game.frameCount++;
  tickReadyMusic();
  if (game.frameCount % 3 === 0) spawnBubble();
  updateBubbles(game.frameCount);
}

export function drawReady() {
  const clock = game.frameCount;
  const focusX = DINO_X + 22;
  const waterY = GROUND_Y - 4; // линия воды по центру экрана
  readyFish.x = focusX - 32 + Math.sin(clock * 0.02) * 12;
  readyFish.y = waterY + 30 + Math.sin(clock * 0.04) * 5;

  withCamera(focusX, waterY, WATER_ZOOM, () => {
    drawWaterScene({ focusX, focusY: waterY, waterY, clock, cloudY: () => waterY - 95 });
    drawBubbles(focusX, waterY, 1);
    drawFish(readyFish.x, readyFish.y, false, Math.sin(clock * 0.08) * 0.08);
  });

  // Название - посередине между верхом экрана и поверхностью воды
  const titleY = Math.max(40, H / 4);
  const titleW = drawSeaText('EVOLRACE', titleY, TITLE);
  // Ящерица слева, киборг справа: эволюция идёт слева направо
  const sprites = titleSprites();
  drawTitleSprite(sprites.lizard, W / 2 - titleW / 2 - 70, titleY - 12, -40);
  drawTitleSprite(sprites.cyborg, W / 2 + titleW / 2 + 55, titleY - 12, -30);
  drawCornerSun();
  drawCornerCloud();
}

function drawTitleSprite(sprite, x, y, offsetY) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  ctx.drawImage(sprite, -30, offsetY);
  ctx.restore();
}

// ctx.filter слишком дорог для каждого кадра, поэтому фигуры рисуются один раз и кешируются
let cachedSprites = null;

export function titleSprites() {
  if (!cachedSprites) {
    cachedSprites = {
      lizard: createTintedSprite(drawLizard, 15, 10),
      cyborg: createTintedSprite(drawCyborg, 10, 8)
    };
  }
  return cachedSprites;
}

// Рисует стоящего героя с голубоватым фильтром в отдельный canvas; x, y - место героя в нём
function createTintedSprite(drawHero, x, y) {
  const { x: oldX, y: oldY, legFrame, onGround, ducking } = dino;
  Object.assign(dino, { x, y, legFrame: 0, onGround: true, ducking: false });
  const sprite = drawOffscreen(60, 60, () => {
    ctx.filter = 'hue-rotate(-30deg) saturate(0.7) brightness(1.05)';
    drawHero();
  });
  Object.assign(dino, { x: oldX, y: oldY, legFrame, onGround, ducking });
  return sprite;
}
