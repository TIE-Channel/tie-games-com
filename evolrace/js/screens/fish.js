import { ctx } from '../core/view.js';

// Рыба - простой пиксельный спрайт
export function drawFish(cx, cy, jumping, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  // Тело
  ctx.fillStyle = '#4080a0';
  ctx.fillRect(-12, -6, 20, 12);
  // Светлое брюшко
  ctx.fillStyle = '#80b0c8';
  ctx.fillRect(-10, 0, 16, 5);
  // Хвост
  ctx.fillStyle = '#3070a0';
  ctx.fillRect(-18, -5, 6, 4);
  ctx.fillRect(-18, 1, 6, 4);
  ctx.fillRect(-15, -2, 3, 4);
  // Плавник верхний
  ctx.fillRect(-4, -10, 8, 4);
  // Плавник боковой (когда не прыгает)
  if (!jumping) {
    ctx.fillRect(-2, 4, 5, 3);
  }
  // Глаз
  ctx.fillStyle = '#fff';
  ctx.fillRect(2, -3, 3, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(3, -2, 2, 2);
  // Жабры/линия
  ctx.fillStyle = '#3070a0';
  ctx.fillRect(-2, -5, 1, 9);
  ctx.restore();
}

// Промежуточная стадия - рыба превращается в ящерицу
export function drawFishToLizard(cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  // Тело - меняется от рыбы (синяя) к ящерице (зелёная)
  const r = Math.floor(0x40 + (0x7d - 0x40) * t);
  const g = Math.floor(0x80 + (0x9b - 0x80) * t);
  const b = Math.floor(0xa0 + (0x3a - 0xa0) * t);
  const bodyColor = 'rgb(' + r + ',' + g + ',' + b + ')';
  const lightColor = 'rgb(' + Math.min(255, r + 40) + ',' + Math.min(255, g + 40) + ',' + Math.min(255, b + 40) + ')';
  // Удлиняемое тело
  const bodyW = 20 + t * 8;
  const bodyH = 12;
  ctx.fillStyle = bodyColor;
  ctx.fillRect(-bodyW / 2, -bodyH / 2, bodyW, bodyH);
  ctx.fillStyle = lightColor;
  ctx.fillRect(-bodyW / 2 + 2, 0, bodyW - 4, 4);
  // Хвост укорачивается
  const tailW = 6 - t * 3;
  ctx.fillStyle = bodyColor;
  if (tailW > 0) {
    ctx.fillRect(-bodyW / 2 - tailW, -3, tailW, 6);
  }
  // Появляются лапки (чем больше t, тем длиннее)
  const legLen = t * 6;
  if (legLen > 1) {
    ctx.fillStyle = '#5a7220';
    ctx.fillRect(-bodyW / 2 + 5, bodyH / 2, 3, legLen);
    ctx.fillRect(bodyW / 2 - 8, bodyH / 2, 3, legLen);
  }
  // Голова - постепенно появляется
  if (t > 0.3) {
    ctx.fillStyle = bodyColor;
    ctx.fillRect(bodyW / 2 - 4, -7, 8, 10);
    // Глаз
    ctx.fillStyle = '#fff';
    ctx.fillRect(bodyW / 2 - 1, -4, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(bodyW / 2, -3, 2, 2);
  } else {
    // Старый рыбий глаз ещё виден
    ctx.fillStyle = '#fff';
    ctx.fillRect(bodyW / 2 - 6, -3, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(bodyW / 2 - 5, -2, 2, 2);
  }
  // Гребень-шипы появляются
  if (t > 0.5) {
    ctx.fillStyle = '#5a7220';
    ctx.fillRect(-4, -bodyH / 2 - 2, 2, 2);
    ctx.fillRect(2, -bodyH / 2 - 2, 2, 2);
  }
  ctx.restore();
}
