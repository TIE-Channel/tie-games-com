import { STATE, dino, game, obstacles } from '../core/state.js';
import { W, ctx } from '../core/view.js';

const ACCENT = '#b50026';

// Подсказки показываются в каждом забеге над двумя первыми кактусами:
// над первым - прыжок, над вторым - двойной прыжок
const hinted = [];

export function resetTutorial() {
  hinted.length = 0;
}

export function drawTutorialHints() {
  if (game.state !== STATE.RUN || dino.riding) return;
  // Второй кактус отмечаем заранее, ещё за краем экрана
  if (hinted.length === 0) hintNextCactus(W);
  if (hinted.length === 1) hintNextCactus(W + 200);

  hinted.forEach((cactus, i) => {
    if (cactus.x <= dino.x - 10 || cactus.x >= W) return;
    const x = cactus.x + (cactus.w >> 1);
    drawTutorialArrow(x, cactus.y - 18, 'TAP to JUMP', ACCENT);
    if (i === 1) drawTutorialArrow(x, cactus.y - 92, 'DOUBLE JUMP', ACCENT);
  });
}

// Заранее измеряет ширину текстов подсказок
export function warmUpTutorial() {
  ctx.save();
  drawTutorialArrow(-1000, -1000, 'TAP to JUMP', ACCENT);
  drawTutorialArrow(-1000, -1000, 'DOUBLE JUMP', ACCENT);
  ctx.restore();
}

function hintNextCactus(maxX) {
  const next = obstacles.find((o) => o.kind === 'cactus' && !hinted.includes(o) &&
    o.x >= dino.x + 20 && o.x <= maxX);
  if (next) hinted.push(next);
}

// Ширина текста каждой подсказки
const labelWidths = {};

// Рисует стрелку с текстом - КРУПНЕЕ + оптимизировано
function drawTutorialArrow(cx, baseY, label, color) {
  cx = cx | 0;
  baseY = baseY | 0;

  // Стрелка - КРУПНАЯ версия (4px шириной палка, 30px высотой)
  ctx.fillStyle = color;
  // Палка стрелки 4px wide, 24px tall
  ctx.fillRect(cx - 2, baseY - 36, 4, 26);
  // Наконечник (треугольник вниз) - 7 рядов
  ctx.fillRect(cx - 8, baseY - 10, 17, 1);
  ctx.fillRect(cx - 7, baseY - 9, 15, 1);
  ctx.fillRect(cx - 6, baseY - 8, 13, 1);
  ctx.fillRect(cx - 5, baseY - 7, 11, 1);
  ctx.fillRect(cx - 4, baseY - 6, 9, 1);
  ctx.fillRect(cx - 3, baseY - 5, 7, 1);
  ctx.fillRect(cx - 2, baseY - 4, 5, 1);
  ctx.fillRect(cx - 1, baseY - 3, 3, 1);
  ctx.fillRect(cx, baseY - 2, 1, 1);

  // Подпись над стрелкой - КРУПНЕЕ (14px вместо 10)
  if (!labelWidths[label]) {
    ctx.font = 'bold 14px "Courier New", monospace';
    labelWidths[label] = ctx.measureText(label).width | 0;
  }
  const tw = labelWidths[label];
  const labelY = baseY - 56;

  // Чёрный фон с красной рамкой
  ctx.fillStyle = '#000';
  ctx.fillRect(cx - (tw >> 1) - 6, labelY, tw + 12, 18);
  ctx.fillStyle = color;
  ctx.fillRect(cx - (tw >> 1) - 6, labelY, tw + 12, 2);
  ctx.fillRect(cx - (tw >> 1) - 6, labelY + 16, tw + 12, 2);

  // Текст
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#fff';
  ctx.fillText(label, cx, labelY + 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}
