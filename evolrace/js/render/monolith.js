// Чёрный обелиск на среднем плане
import { game } from '../core/state.js';
import { GROUND_Y, ctx } from '../core/view.js';

export function drawMonolith() {
  if (!game.monolith) return;
  const { x, w, h } = game.monolith;
  const baseY = GROUND_Y - 35;
  const topY = baseY - h;
  // Где солнце - от этого зависят тень и блик
  const sunOnRight = game.dayPhase < 0.305 && game.dayPhase > 0.03;
  const sunUp = game.dayPhase > 0.03 && game.dayPhase < 0.58;

  if (sunUp) drawShadow(x + w / 2, baseY, w, h, sunOnRight ? -1 : 1);

  // Тёмная тень-фон и чёрное тело
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x + 2, topY + 2, w, h);
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(x, topY, w, h);
  // Горизонтальные полосы - имитация полированной поверхности
  ctx.fillStyle = '#1a1a22';
  for (let i = 0; i < h; i += 14) ctx.fillRect(x + 2, topY + i, w - 4, 1);
  // Серая боковая грань
  ctx.fillStyle = '#2a2a32';
  ctx.fillRect(sunOnRight ? x + w - 3 : x, topY, 3, h);

  if (sunUp) {
    // Вертикальный блик на стороне, обращённой к солнцу, ярче в верхней части
    const glareX = sunOnRight ? x + w - 5 : x + 2;
    ctx.fillStyle = '#a8a8b8';
    ctx.fillRect(glareX, topY + 8, 2, h - 16);
    ctx.fillStyle = '#e8e8f0';
    ctx.fillRect(glareX, topY + 8, 2, Math.floor(h * 0.35));
    if (game.frameCount % 60 < 30) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(glareX, topY + 12 + Math.floor(h * 0.15), 2, 4);
    }
  }
  // Верхняя грань ловит свет всегда
  ctx.fillStyle = '#3a3a42';
  ctx.fillRect(x, topY, w, 2);
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x, topY + 2, w, 1);
}

// Тень от подножия: чем ниже солнце, тем она длиннее и бледнее
function drawShadow(x, y, w, h, dir) {
  const sunHeight = Math.sin((game.dayPhase - 0.03) / 0.55 * Math.PI);
  const endX = x + dir * (h * (0.75 + (1 - sunHeight) * 2));
  const baseW = w * 0.9;
  const endW = w * 0.4;
  ctx.fillStyle = 'rgba(0,0,10,' + (0.35 + sunHeight * 0.25) + ')';
  ctx.beginPath();
  ctx.moveTo(x - baseW / 2, y);
  ctx.lineTo(x + baseW / 2, y);
  ctx.lineTo(endX + endW / 2, y + 3);
  ctx.lineTo(endX - endW / 2, y + 3);
  ctx.closePath();
  ctx.fill();
}
