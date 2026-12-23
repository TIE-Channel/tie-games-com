// Финал - заставка наоборот: камера приближается, ящерица становится рыбой и уходит под воду.
// t - прогресс 0..1:
//   0.00-0.10 ящерица в обычном масштабе     0.60-0.72 рыба прыгает в воду
//   0.10-0.40 камера приближается            0.72-0.85 рыба ныряет
//   0.36-0.60 ящерица превращается в рыбу    0.85-1.00 рыба плавает, появляется надпись
import { tickOutroMusic } from '../audio/outro-music.js';
import { OUTRO_LEN, STATE, dino, game } from '../core/state.js';
import { DINO_X, GROUND_Y, H, W, ctx } from '../core/view.js';
import { drawLizard } from '../render/heroes.js';
import { drawBubbles, spawnBubble, updateBubbles } from './bubbles.js';
import { drawCornerCloud, drawCornerSun } from './corner-sky.js';
import { drawFish, drawFishToLizard } from './fish.js';
import { SUBTITLE, TITLE, drawSeaText } from './title-text.js';
import { WATER_ZOOM, drawSplash, drawWaterScene, easeInOut, lerp, smoothstep, withCamera } from './water-scene.js';

// Прогресс финала 0..1, вне финала - 0
export const getOutroProgress = () => (game.state === STATE.OUTRO ? 1 - game.outroTimer / OUTRO_LEN : 0);

// outroTimer останавливается на 0 - финальный экран виден до нажатия
export function updateOutro() {
  game.frameCount++;
  if (game.outroTimer > 0) game.outroTimer--;
  tickOutroMusic();
  if (getOutroProgress() > 0.4 && game.outroTimer % 4 === 0) spawnBubble();
  updateBubbles(game.outroTimer);
}

export function drawOutro() {
  const t = getOutroProgress();
  const waterY = GROUND_Y - 7;
  const { focusX, focusY, zoom } = camera(t, waterY);

  withCamera(focusX, focusY, zoom, () => {
    drawWaterScene({
      focusX,
      focusY,
      waterY,
      land: t < 0.40 ? 1 : t < 0.60 ? 1 - easeInOut((t - 0.40) / 0.20) : 0,
      clock: game.frameCount,
      cloudY: () => waterY - 95
    });
    if (t > 0.55) drawBubbles(focusX, waterY, Math.min(1, (t - 0.55) / 0.10));
    drawCreature(t, focusX, waterY);
  });
  if (t > 0.85) drawCongratulations(Math.min(1, (t - 0.85) / 0.10));
}

// Сначала наезжаем на ящерицу, затем опускаемся к линии воды
function camera(t, waterY) {
  const heroX = DINO_X + 22;
  const heroY = GROUND_Y - 22;
  if (t < 0.40) {
    const cam = t < 0.10 ? 0 : smoothstep((t - 0.10) / 0.30);
    return {
      focusX: lerp(W / 2, heroX, cam),
      focusY: lerp(H / 2, heroY, cam),
      zoom: 1 + cam * (WATER_ZOOM - 1)
    };
  }
  const descent = t < 0.65 ? smoothstep((t - 0.40) / 0.25) : 1;
  return { focusX: heroX, focusY: lerp(heroY, waterY, descent), zoom: WATER_ZOOM };
}

function drawCreature(t, focusX, waterY) {
  const land = { x: dino.x + dino.w / 2, y: GROUND_Y - 12 };
  const surface = { x: focusX - 12, y: waterY + 8 };
  const deep = { x: focusX - 32, y: waterY + 30 };

  if (t < 0.36) {
    drawLizard();
  } else if (t < 0.44) {
    // Игровой спрайт плавно сменяется анимационным
    const fade = smoothstep((t - 0.36) / 0.08);
    ctx.save();
    ctx.globalAlpha = 1 - fade;
    drawLizard();
    ctx.globalAlpha = fade;
    drawFishToLizard(land.x, land.y, 1);
    ctx.restore();
  } else if (t < 0.60) {
    drawFishToLizard(land.x, land.y, 1 - easeInOut((t - 0.44) / 0.16));
  } else if (t < 0.72) {
    const jump = easeInOut((t - 0.60) / 0.12);
    const arc = -Math.sin(jump * Math.PI) * 35;
    drawFish(lerp(land.x, surface.x, jump), lerp(land.y, surface.y, jump) + arc, true, (1 - jump) * Math.PI * 0.35);
    if (jump > 0.75) {
      const splash = (jump - 0.75) / 0.25;
      drawSplash(surface.x, waterY, splash * 50, 1 - splash);
    }
  } else {
    // Ныряет, затем покачивается на месте; амплитуда нарастает плавно, чтобы не было рывка
    const dive = t < 0.85 ? easeInOut((t - 0.72) / 0.13) : 1;
    const sway = t < 0.85 ? 0 : smoothstep(Math.min(1, (t - 0.85) / 0.07));
    const clock = game.frameCount;
    drawFish(
      lerp(surface.x, deep.x, dive) + Math.sin(clock * 0.02) * 12 * sway,
      lerp(surface.y, deep.y, dive) + Math.sin(clock * 0.04) * 5 * sway,
      false,
      Math.sin(clock * 0.12) * 0.15 * (1 - sway) + Math.sin(clock * 0.08) * 0.08 * sway
    );
  }
}

function drawCongratulations(alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  drawCornerSun();
  drawCornerCloud();
  ctx.restore();
  drawSeaText('Congratulations!', 80, TITLE, alpha);
  drawSeaText('After all your struggles,', 150, SUBTITLE, alpha);
  drawSeaText('you ended up right where you started.', 195, SUBTITLE, alpha);
}
