// Солнце и облака в углах титульного и финального экранов
import { W, ctx } from '../core/view.js';
import { drawCloud } from '../render/sky.js';

// Декоративное солнце в левом верхнем углу - сбалансированный размер с мягким halo
export function drawCornerSun() {
  // Позиция по правилу третей - не в самом углу, а с дыханием
  const sx = 70;
  const sy = 70;
  const r = 32; // средне-крупный диск

  // Внешнее мягкое гало (сильно прозрачное)
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#ffea70';
  ctx.beginPath();
  ctx.arc(sx, sy, r + 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Среднее гало
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#fff8b0';
  ctx.beginPath();
  ctx.arc(sx, sy, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Основной диск (стиль из drawSunMoon - дневной)
  ctx.fillStyle = '#ffea70';
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();
  // Блик внутри (как в drawSunMoon)
  ctx.fillStyle = '#fff8b0';
  ctx.beginPath();
  ctx.arc(sx - 6, sy - 8, 11, 0, Math.PI * 2);
  ctx.fill();
  // Самый яркий пиксель блика
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx - 9, sy - 11, 4, 0, Math.PI * 2);
  ctx.fill();
}

// Декоративные облака в правом верхнем углу - 2 облака для баланса с солнцем
export function drawCornerCloud() {
  // Главное облако - чуть ниже от верхнего края для "дыхания"
  drawCloud({ x: W - 140, y: 45, w: 110 });
  // Маленькое акцентное облако ниже-левее (правило третей, создаёт диагональный поток)
  drawCloud({ x: W - 60, y: 95, w: 50 });
}
