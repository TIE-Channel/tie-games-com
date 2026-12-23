import { terrainHeight } from '../core/terrain.js';
import { ctx } from '../core/view.js';

// --- Группа поддержки ---
function drawPerson(x, y, pose, frame) {
  // голова
  ctx.fillStyle = '#f0c088';
  ctx.fillRect(x, y, 4, 4);
  // волосы
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(x, y, 4, 1);
  // тело (вышиванка - желто-голубая)
  ctx.fillStyle = '#4080d0';
  ctx.fillRect(x, y + 4, 4, 4);
  ctx.fillStyle = '#ffd83c';
  ctx.fillRect(x, y + 8, 4, 3);
  // ноги
  ctx.fillStyle = '#2a2a4a';
  ctx.fillRect(x, y + 11, 2, 5);
  ctx.fillRect(x + 2, y + 11, 2, 5);
  // руки в зависимости от позы
  ctx.fillStyle = '#f0c088';
  if (pose === 'cheer') {
    // руки подняты вверх (анимация)
    const up = (frame % 20 < 10) ? 0 : 1;
    ctx.fillRect(x - 2, y + 2 - up, 2, 5);
    ctx.fillRect(x + 4, y + 2 - up, 2, 5);
    ctx.fillRect(x - 3, y - up, 2, 2);
    ctx.fillRect(x + 5, y - up, 2, 2);
  } else if (pose === 'hold-right') {
    ctx.fillRect(x + 4, y + 3, 3, 2);
  } else if (pose === 'hold-left') {
    ctx.fillRect(x - 3, y + 3, 3, 2);
  }
}

export function drawCrowd(cr) {
  const x = cr.x;
  const baseGround = terrainHeight(x + 50);
  if (baseGround === null) return; // над ямой - не рисуем
  const y = baseGround - 16;
  // Левый держит шест
  drawPerson(x, y, 'hold-right', 0);
  // Шест слева
  ctx.fillStyle = '#7a5030';
  ctx.fillRect(x + 6, y - 14, 1, 20);
  // Правый держит шест
  drawPerson(x + 94, y, 'hold-left', 0);
  // Шест справа
  ctx.fillRect(x + 93, y - 14, 1, 20);
  // Плакат
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 7, y - 14, 87, 14);
  ctx.strokeStyle = '#d02050';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 7, y - 14, 87, 14);
  // Украинские акценты на плакате
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(x + 8, y - 13, 3, 3);
  ctx.fillRect(x + 90, y - 13, 3, 3);
  ctx.fillStyle = '#4080d0';
  ctx.fillRect(x + 8, y - 4, 3, 3);
  ctx.fillRect(x + 90, y - 4, 3, 3);
  // Текст
  ctx.fillStyle = '#d02050';
  ctx.textAlign = 'center';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.fillText('GO!', x + 50, y - 4);
  ctx.textAlign = 'left';
  // Прыгающие болельщики в центре
  const jump1 = (cr.cheerFrame % 24 < 12) ? 0 : -4;
  const jump2 = (cr.cheerFrame % 24 < 12) ? -4 : 0;
  drawPerson(x + 30, y + jump1, 'cheer', cr.cheerFrame);
  drawPerson(x + 55, y + jump2, 'cheer', cr.cheerFrame + 10);
  drawPerson(x + 75, y + jump1, 'cheer', cr.cheerFrame + 5);
  // сердечки летают
  if (cr.cheerFrame % 30 < 15) {
    ctx.fillStyle = '#ff4488';
    ctx.fillRect(x + 20, y - 20, 3, 2);
    ctx.fillRect(x + 19, y - 19, 5, 2);
    ctx.fillRect(x + 20, y - 17, 3, 1);
    ctx.fillRect(x + 21, y - 16, 1, 1);
    ctx.fillRect(x + 80, y - 22, 3, 2);
    ctx.fillRect(x + 79, y - 21, 5, 2);
    ctx.fillRect(x + 80, y - 19, 3, 1);
    ctx.fillRect(x + 81, y - 18, 1, 1);
  }
}
