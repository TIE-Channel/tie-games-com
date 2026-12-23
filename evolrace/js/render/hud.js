// Счёт, жизни, здоровье босса, прогресс игры и надпись конца игры
import { text } from '../core/day-cycle.js';
import { dino, game } from '../core/state.js';
import { H, W, ctx } from '../core/view.js';
import { BOSS_NAMES } from '../game/bosses.js';

const HEART_STEP = 22;
const TOTAL_LEVELS = 19;

export function drawScore() {
  drawPoints();
  drawHearts(15, 15, 2, dino.lives);
  if (game.activeBoss) drawBossHealth(game.activeBoss);
  drawProgress();
}

function drawPoints() {
  ctx.fillStyle = text();
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.textAlign = 'right';
  const score = String(Math.floor(game.score)).padStart(5, '0');
  const best = String(game.highScore).padStart(5, '0');
  ctx.fillText('HI ' + best + '   ' + score, W - 80, 25);
  ctx.textAlign = 'left';
}

function drawHearts(x, y, total, alive) {
  for (let i = 0; i < total; i++) drawHeart(x + i * HEART_STEP, y, i < alive);
}

function drawHeart(x, y, alive) {
  ctx.fillStyle = alive ? '#e63030' : '#555';
  ctx.fillRect(x + 2, y, 3, 2);
  ctx.fillRect(x + 8, y, 3, 2);
  ctx.fillRect(x, y + 2, 13, 4);
  ctx.fillRect(x + 2, y + 6, 9, 2);
  ctx.fillRect(x + 4, y + 8, 5, 2);
  ctx.fillRect(x + 5, y + 10, 3, 1);
  if (alive) {
    ctx.fillStyle = '#ff8080';
    ctx.fillRect(x + 2, y + 2, 2, 2);
  }
}

// Сердца босса по центру под шкалой прогресса, над ними имя
function drawBossHealth(boss) {
  const y = 38;
  const totalW = boss.maxHp * 14 + (boss.maxHp - 1) * 8;
  drawHearts((W - totalW) / 2, y, boss.maxHp, boss.hp);
  ctx.fillStyle = text();
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(BOSS_NAMES[boss.type], W / 2, y - 4);
  ctx.textAlign = 'left';
}

// Шкала от сердец до счёта с бегущим человечком
function drawProgress() {
  const barX = 15 + 2 * HEART_STEP + 8;
  const barW = W - 250 - barX;
  const barY = 18;

  ctx.fillStyle = text();
  ctx.fillRect(barX, barY, barW, 1);
  for (let i = 0; i <= TOTAL_LEVELS; i++) {
    const tickH = (i % 5 === 0) ? 4 : 2;
    ctx.fillRect(barX + (i / TOTAL_LEVELS) * barW, barY - tickH, 1, tickH);
  }

  const fillW = (Math.min(game.bossDefeated, TOTAL_LEVELS) / TOTAL_LEVELS) * barW;
  if (fillW > 0) {
    ctx.fillStyle = '#5a9a30';
    ctx.fillRect(barX, barY - 2, fillW, 3);
  }
  drawRunner(Math.floor(barX + fillW), barY + 4);
}

function drawRunner(x, y) {
  ctx.fillStyle = text();
  ctx.fillRect(x - 2, y, 4, 3);     // голова
  ctx.fillRect(x - 2, y + 3, 4, 4); // тело
  if (Math.floor(game.frameCount / 6) % 2 === 0) {
    // Ноги в шаге
    ctx.fillRect(x - 3, y + 7, 2, 3);
    ctx.fillRect(x + 1, y + 7, 2, 3);
    ctx.fillRect(x - 3, y + 4, 1, 2);
    ctx.fillRect(x + 2, y + 4, 1, 2);
  } else {
    // Ноги вместе
    ctx.fillRect(x - 1, y + 7, 1, 3);
    ctx.fillRect(x, y + 7, 1, 3);
    ctx.fillRect(x - 3, y + 5, 1, 2);
    ctx.fillRect(x + 2, y + 3, 1, 2);
  }
}

export function drawGameOver() {
  ctx.fillStyle = text();
  ctx.font = 'bold 24px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('G A M E   O V E R', W / 2, H / 2 - 10);
  ctx.textAlign = 'left';
}
