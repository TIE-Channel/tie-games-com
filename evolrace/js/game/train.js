import { audioCtx } from '../audio/engine.js';
import { playTrainHorn } from '../audio/instruments.js';
import { game } from '../core/state.js';
import { HORIZON_Y, W, ctx } from '../core/view.js';

// Поезд на заднем плане - проезжает справа налево навстречу
// Запускается при вокальном хуке. Длится ~6 секунд - проходит через весь экран
export function spawnTrain() {
  if (game.train) return;
  // ДЛИННЫЙ поезд - локомотив + ~50 вагонов (раньше было 4-5, теперь в 10 раз больше)
  const carCount = 50 + Math.floor(Math.random() * 10);
  const cars = [{ kind: 'loco', w: 14 }];  // в 5 раз меньше
  for (let i = 0; i < carCount; i++) {
    cars.push({ kind: 'car', w: 12 + Math.floor(Math.random() * 4) });
  }
  let totalLen = 0;
  for (const c of cars) totalLen += c.w + 1;
  game.train = {
    x: W + 50,
    vx: -17.5,  // в 5 раз быстрее (было -3.5)
    cars: cars,
    totalLen: totalLen,
    smokeTimer: 0,
    smokes: []
  };
  if (audioCtx) playTrainHorn(audioCtx.currentTime + 0.1);
}

export function updateTrain() {
  if (!game.train) return;
  game.train.x += game.train.vx;
  // Дым реже - локомотив маленький и быстрый
  game.train.smokeTimer--;
  if (game.train.smokeTimer <= 0) {
    game.train.smokeTimer = 6;
    const locoX = game.train.x + game.train.cars[0].w * 0.65;
    game.train.smokes.push({
      x: locoX,
      y: HORIZON_Y - 22,  // прямо над поездом на горизонте
      vy: -0.4,
      size: 1.5,
      life: 60,
      wobble: Math.random() * Math.PI * 2
    });
  }
  for (const s of game.train.smokes) {
    s.y += s.vy;
    s.x += Math.sin(game.frameCount * 0.05 + s.wobble) * 0.3;
    s.size += 0.04;
    s.life--;
  }
  game.train.smokes = game.train.smokes.filter(s => s.life > 0);
  if (game.train.x + game.train.totalLen < -50) {
    game.train = null;
  }
}

export function drawTrain() {
  if (!game.train) return;
  // Поезд едет ЧЁТКО ПО ГОРИЗОНТУ - на линии земли вдалеке
  const trainGroundY = HORIZON_Y - 1; // прямо на горизонте
  // Дым
  for (const s of game.train.smokes) {
    const alpha = Math.min(1, s.life / 50) * 0.5;
    ctx.fillStyle = 'rgba(180,180,190,' + alpha + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  // Тонкие рельсы (1 пиксель)
  ctx.fillStyle = 'rgba(80,80,90,0.5)';
  ctx.fillRect(game.train.x - 20, trainGroundY + 1, game.train.totalLen + 40, 1);
  // Вагоны - маленькие, размер в 5 раз меньше
  let cx = game.train.x;
  const carH = 5;  // в 5 раз меньше (было 22)
  const carY = trainGroundY - carH;
  for (let i = 0; i < game.train.cars.length; i++) {
    const c = game.train.cars[i];
    if (c.kind === 'loco') {
      // Локомотив - тёмно-красный
      ctx.fillStyle = '#7a2020';
      ctx.fillRect(cx, carY, c.w, carH);
      // Маленькая труба (1 пиксель)
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(cx + 2, carY - 2, 2, 2);
      // Передний фонарь (точка)
      ctx.fillStyle = '#ffd840';
      ctx.fillRect(cx + 1, carY + 2, 1, 1);
    } else {
      // Вагон
      ctx.fillStyle = '#3060a0';
      ctx.fillRect(cx, carY, c.w, carH);
      // Тонкая полоса под окнами
      ctx.fillStyle = '#204878';
      ctx.fillRect(cx, carY + carH - 1, c.w, 1);
      // Окна (точки)
      ctx.fillStyle = '#ffd860';
      const winCount = Math.floor(c.w / 4);
      for (let w = 0; w < winCount; w++) {
        ctx.fillRect(cx + 1 + w * 4, carY + 1, 2, 2);
      }
    }
    cx += c.w + 1;
  }
}
