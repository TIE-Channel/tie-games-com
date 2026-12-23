// Пузыри в воде - общие для титульного экрана, заставки и финала
import { removeWhere } from '../core/list.js';
import { H, W, ctx } from '../core/view.js';

const bubbles = [];

export function spawnBubble() {
  bubbles.push({
    x: Math.random() * W,
    y: H - Math.random() * 100,
    vy: -0.5 - Math.random() * 1,
    sz: 1 + Math.random() * 3,
    life: 100 + Math.random() * 60
  });
}

export function updateBubbles(clock) {
  for (const b of bubbles) {
    b.y += b.vy;
    b.x += Math.sin(clock * 0.1 + b.sz) * 0.3;
    b.life--;
  }
  removeWhere(bubbles, (b) => b.life <= 0 || b.y < -10);
}

export function clearBubbles() {
  bubbles.length = 0;
}

export function drawBubbles(focusX, waterY, alpha) {
  ctx.lineWidth = 1;
  for (const b of bubbles) {
    const x = focusX + (b.x - W / 2) * 0.5;
    const y = waterY + 5 + ((b.y % 200) / 200) * 145;
    // Кольцо, заливка, блик
    ctx.strokeStyle = 'rgba(220,240,255,' + (0.7 * alpha) + ')';
    ctx.beginPath();
    ctx.arc(x, y, b.sz, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(180,220,255,' + (0.25 * alpha) + ')';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.5, b.sz - 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * alpha) + ')';
    ctx.fillRect(x - 1, y - 1, 1, 1);
  }
}
