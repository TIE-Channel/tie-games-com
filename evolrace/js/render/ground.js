import { ground, groundLine } from '../core/day-cycle.js';
import { removeWhere } from '../core/list.js';
import { C } from '../core/palette.js';
import { STATE, game, pits, signals } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { GROUND_Y, H, W, ctx } from '../core/view.js';

export const groundDashes = [];
for (let i = 0; i < 60; i++) {
  groundDashes.push({
    x: Math.random() * W,
    y: GROUND_Y + 4 + Math.random() * 12,
    w: 2 + Math.random() * 6
  });
}

export const grass = [];
for (let i = 0; i < 30; i++) {
  grass.push({ x: Math.random() * W, h: 3 + Math.random() * 4 });
}

// Подземные кости/камни - спавнятся под бит, скроллятся с миром
export const beatBones = [];

export function tickBeatBones() {
  if (signals.bones && game.state === STATE.RUN) {
    const startY = GROUND_Y + 10;
    const fadeH = H - startY;
    if (fadeH > 50) {
      const r = Math.random();
      let kind = 'boulder';
      if (r > 0.4 && r <= 0.75) kind = 'bones';
      else if (r > 0.75) kind = 'skull';
      beatBones.push({
        x: W + Math.random() * 60,
        y: startY + 20 + Math.random() * (fadeH - 50),
        kind: kind,
        size: 0.8 + Math.random() * 0.6,
        flip: Math.random() < 0.5,
        seed: Math.floor(Math.random() * 1000)
      });
    }
  }
  for (const b of beatBones) b.x -= game.speed;
  removeWhere(beatBones, (b) => b.x < -120);
}

export function drawUnderworld() {
  if (H - (GROUND_Y + 10) < 50) return;
  for (const o of beatBones) {
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.flip) ctx.scale(-1, 1);
    ctx.scale(o.size, o.size);
    if (o.kind === 'boulder') drawBuriedBoulder(o.seed);
    else if (o.kind === 'bones') drawBuriedBones(o.seed);
    else drawBuriedSkull();
    ctx.restore();
  }
}

// Окатанный камень-валун (не квадрат, форма из нескольких слоёв)
function drawBuriedBoulder(seed) {
  const c = '#7a7068';
  const cl = '#a89c90';
  const cd = '#3a3028';
  ctx.fillStyle = c;
  // Разные слои овальной формы
  ctx.fillRect(-14, -2, 28, 6);
  ctx.fillRect(-18, 2, 36, 8);
  ctx.fillRect(-16, 8, 32, 6);
  ctx.fillRect(-10, 12, 20, 4);
  // Тень снизу
  ctx.fillStyle = cd;
  ctx.fillRect(-16, 10, 32, 4);
  ctx.fillRect(-10, 14, 20, 2);
  // Светлый блик сверху
  ctx.fillStyle = cl;
  ctx.fillRect(-12, -1, 14, 3);
  ctx.fillRect(-14, 3, 8, 2);
  // Текстура
  ctx.fillStyle = cd;
  if (seed > 0.3) ctx.fillRect(-6, 4, 3, 2);
  if (seed > 0.5) ctx.fillRect(4, 8, 3, 2);
}

// Серо-белые кости
function drawBuriedBones(seed) {
  const c = '#d8d0c0';
  const cl = '#f0e8d8';
  const cd = '#807868';
  // Длинная кость - стержень с эпифизами
  ctx.fillStyle = c;
  ctx.fillRect(-22, -1, 44, 4);
  // Эпифизы (утолщения на концах)
  ctx.fillRect(-26, -3, 6, 8);
  ctx.fillRect(20, -3, 6, 8);
  // Светлый блик
  ctx.fillStyle = cl;
  ctx.fillRect(-20, -1, 38, 1);
  ctx.fillRect(-25, -3, 4, 2);
  ctx.fillRect(21, -3, 4, 2);
  // Тень
  ctx.fillStyle = cd;
  ctx.fillRect(-20, 2, 38, 1);
  ctx.fillRect(-25, 4, 4, 1);
  ctx.fillRect(21, 4, 4, 1);
  // Вторая кость поменьше под углом
  if (seed > 0.4) {
    ctx.fillStyle = c;
    ctx.fillRect(-12, 8, 24, 3);
    ctx.fillRect(-15, 6, 4, 6);
    ctx.fillRect(11, 6, 4, 6);
    ctx.fillStyle = cl;
    ctx.fillRect(-10, 8, 20, 1);
  }
}

// Череп динозавра серо-белый
function drawBuriedSkull() {
  const c = '#d8d0c0';
  const cl = '#f0e8d8';
  const cd = '#807868';
  // Череп с длинной мордой
  ctx.fillStyle = c;
  ctx.fillRect(-22, 4, 28, 7);
  ctx.fillRect(-2, -2, 22, 13);
  ctx.fillRect(0, -5, 18, 5);
  // Светлая верхняя часть
  ctx.fillStyle = cl;
  ctx.fillRect(0, -4, 16, 2);
  ctx.fillRect(-20, 5, 22, 1);
  // Глазница
  ctx.fillStyle = '#1a1a18';
  ctx.fillRect(4, 0, 6, 5);
  // Ноздря
  ctx.fillRect(16, 2, 3, 3);
  // Зубы - мелкие
  ctx.fillStyle = c;
  for (let i = 0; i < 7; i++) ctx.fillRect(-20 + i * 3, 11, 2, 3);
  // Тень снизу
  ctx.fillStyle = cd;
  ctx.fillRect(-22, 10, 28, 1);
  ctx.fillRect(-2, 9, 22, 1);
}

export function drawGround() {
  // Земляная заливка от рельефа до низа
  ctx.fillStyle = ground();
  ctx.beginPath();
  ctx.moveTo(0, H);
  let inPit = false;
  for (let x = 0; x <= W; x += 3) {
    const h = terrainHeight(x);
    if (h === null) {
      if (!inPit) ctx.lineTo(x, H);
      inPit = true;
    } else {
      if (inPit) ctx.lineTo(x, H);
      ctx.lineTo(x, h);
      inPit = false;
    }
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Верхняя линия рельефа
  ctx.strokeStyle = groundLine();
  ctx.lineWidth = 2;
  let firstInSeg = true;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 3) {
    const h = terrainHeight(x);
    if (h === null) {
      firstInSeg = true;
    } else {
      if (firstInSeg) { ctx.moveTo(x, h); firstInSeg = false; }
      else ctx.lineTo(x, h);
    }
  }
  ctx.stroke();

  // Ямы - камни-силуэты на краях (без чёрных стен внутрь ямы)
  for (const pit of pits) {
    const lh = terrainHeight(pit.x - 1);
    const rh = terrainHeight(pit.x + pit.w + 1);
    ctx.fillStyle = groundLine();
    // Камни у левого края
    if (lh !== null) {
      ctx.fillRect(pit.x - 4, lh - 3, 6, 5);
      ctx.fillRect(pit.x - 8, lh, 4, 4);
      ctx.fillRect(pit.x - 2, lh - 6, 4, 3);
      ctx.fillRect(pit.x - 6, lh + 3, 3, 3);
    }
    // Камни у правого края
    if (rh !== null) {
      ctx.fillRect(pit.x + pit.w - 2, rh - 3, 6, 5);
      ctx.fillRect(pit.x + pit.w + 4, rh, 4, 4);
      ctx.fillRect(pit.x + pit.w - 2, rh - 6, 4, 3);
      ctx.fillRect(pit.x + pit.w + 3, rh + 3, 3, 3);
    }
  }

  // Подповерхностные черточки
  ctx.fillStyle = groundLine();
  for (const d of groundDashes) {
    const h = terrainHeight(d.x);
    if (h === null) continue;
    const delta = d.y - GROUND_Y;
    ctx.fillRect(d.x, h + delta, d.w, 2);
  }

  // Травка на рельефе
  ctx.fillStyle = game.night ? '#2f5a22' : C.grass;
  for (const g of grass) {
    const h = terrainHeight(g.x);
    if (h === null) continue;
    ctx.fillRect(g.x, h - g.h, 1, g.h);
    ctx.fillRect(g.x + 2, h - g.h + 1, 1, g.h - 1);
    ctx.fillRect(g.x - 2, h - g.h + 1, 1, g.h - 1);
  }
}
