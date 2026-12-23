// Надписи "морской волной": тень, градиент и тёмный контур
import { W, ctx } from '../core/view.js';

export const TITLE = { size: 56, gradientH: 30, outline: 2 };
export const SUBTITLE = { size: 28, gradientH: 16, outline: 1.5 };

// Рисует строку по центру экрана и возвращает её ширину
export function drawSeaText(str, y, { size, gradientH, outline }, alpha = 1) {
  ctx.save();
  ctx.font = 'bold ' + size + 'px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(0,40,80,0.5)';
  ctx.fillText(str, W / 2 + 2, y + 2);
  const gradient = ctx.createLinearGradient(0, y - gradientH, 0, y + gradientH);
  gradient.addColorStop(0, '#a8e8ff');
  gradient.addColorStop(0.5, '#40c0e0');
  gradient.addColorStop(1, '#1060a0');
  ctx.fillStyle = gradient;
  ctx.fillText(str, W / 2, y);
  ctx.strokeStyle = '#0a2040';
  ctx.lineWidth = outline;
  ctx.strokeText(str, W / 2, y);
  const width = ctx.measureText(str).width;
  ctx.restore();
  return width;
}
