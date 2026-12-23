import { C } from '../core/palette.js';
import { game } from '../core/state.js';
import { ctx } from '../core/view.js';

export function drawHeartBonus(h) {
  const yy = h.y + Math.sin(h.bobPhase) * 3;
  const a = h.collected ? Math.max(0, 1 - h.collectFrame / 30) : 1;
  ctx.save();
  ctx.globalAlpha = a;
  // Сияние-ореол вокруг сердца
  const pulse = 0.6 + Math.sin(h.bobPhase * 2) * 0.2;
  ctx.fillStyle = '#ffd0e0';
  ctx.globalAlpha = a * pulse * 0.5;
  ctx.fillRect(h.x - 4, yy - 2, 24, 20);
  ctx.fillRect(h.x - 2, yy - 4, 20, 24);
  ctx.globalAlpha = a;
  // Само сердце увеличенное (16x14)
  ctx.fillStyle = '#ff3060';
  ctx.fillRect(h.x + 2, yy, 4, 3);
  ctx.fillRect(h.x + 10, yy, 4, 3);
  ctx.fillRect(h.x, yy + 3, 16, 6);
  ctx.fillRect(h.x + 2, yy + 9, 12, 2);
  ctx.fillRect(h.x + 4, yy + 11, 8, 2);
  ctx.fillRect(h.x + 6, yy + 13, 4, 1);
  // Блик
  ctx.fillStyle = '#ffa0c0';
  ctx.fillRect(h.x + 2, yy + 3, 3, 3);
  ctx.fillRect(h.x + 3, yy + 7, 1, 1);
  // Искорки если только что собран
  if (h.collected) {
    ctx.fillStyle = '#ffff80';
    const off = h.collectFrame * 1.5;
    ctx.fillRect(h.x - off, yy + 4, 2, 2);
    ctx.fillRect(h.x + 16 + off, yy + 4, 2, 2);
    ctx.fillRect(h.x + 7, yy - off, 2, 2);
    ctx.fillRect(h.x + 7, yy + 14 + off, 2, 2);
  }
  ctx.restore();
}

export function drawCactus(o) {
  const { x, y, w, h } = o;
  const drawOne = (cx, cy, cw, ch) => {
    ctx.fillStyle = C.cactusLight;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = C.cactusDark;
    ctx.fillRect(cx + cw - 1, cy, 1, ch);
    ctx.fillRect(cx, cy + ch - 1, cw, 1);
    ctx.fillRect(cx - 1, cy + 3, 1, 1);
    ctx.fillRect(cx + cw, cy + 8, 1, 1);
    ctx.fillRect(cx - 1, cy + 14, 1, 1);
  };
  if (w <= 18) {
    drawOne(x + 5, y, 6, h);
    drawOne(x, y + 8, 4, 8);
    drawOne(x + 12, y + 12, 4, 8);
  } else if (w <= 24 && h >= 40) {
    drawOne(x + 8, y, 8, h);
    drawOne(x, y + 10, 6, 14);
    drawOne(x + 18, y + 14, 6, 14);
  } else if (w <= 34) {
    drawOne(x + 4, y, 6, h);
    drawOne(x, y + 8, 4, 8);
    drawOne(x + 20, y + 4, 6, h - 4);
    drawOne(x + 26, y + 12, 4, 8);
  } else if (w <= 32 && h >= 40) {
    drawOne(x + 10, y, 10, h);
    drawOne(x, y + 12, 8, 16);
    drawOne(x + 22, y + 16, 8, 14);
  } else {
    drawOne(x + 2, y + 6, 5, h - 6);
    drawOne(x + 20, y, 6, h);
    drawOne(x + 16, y + 10, 4, 8);
    drawOne(x + 40, y + 4, 5, h - 4);
  }
}

export function drawBird(o) {
  const { x, y, wing } = o;
  ctx.fillStyle = C.bird;
  ctx.fillRect(x + 8, y + 12, 20, 6);
  ctx.fillRect(x + 26, y + 8, 10, 8);
  ctx.fillStyle = C.birdDark;
  ctx.fillRect(x + 34, y + 12, 6, 3);
  ctx.fillRect(x, y + 12, 8, 4);
  ctx.fillStyle = C.white;
  ctx.fillRect(x + 30, y + 10, 2, 2);
  ctx.fillStyle = C.black;
  ctx.fillRect(x + 30, y + 10, 1, 1);
  ctx.fillStyle = C.birdWing;
  if (wing === 0) {
    ctx.fillRect(x + 12, y, 14, 10);
    ctx.fillRect(x + 10, y + 4, 4, 6);
    ctx.fillStyle = C.bird;
    ctx.fillRect(x + 12, y + 8, 14, 2);
  } else {
    ctx.fillRect(x + 12, y + 18, 14, 8);
    ctx.fillRect(x + 10, y + 14, 4, 6);
    ctx.fillStyle = C.bird;
    ctx.fillRect(x + 12, y + 18, 14, 2);
  }
}

export function drawUnicorn(u) {
  const x = u.x;
  const y = u.y + u.bobY;
  const wing = u.wing;
  ctx.fillStyle = C.mane1;
  ctx.fillRect(x, y + 14, 4, 3);
  ctx.fillStyle = C.mane2;
  ctx.fillRect(x, y + 17, 2, 4);
  ctx.fillStyle = C.mane3;
  ctx.fillRect(x + 2, y + 20, 4, 2);
  ctx.fillStyle = C.mane4;
  ctx.fillRect(x - 2, y + 18, 2, 3);
  ctx.fillStyle = C.unicornBody;
  ctx.fillRect(x + 6, y + 14, 28, 10);
  ctx.fillRect(x + 4, y + 16, 4, 6);
  ctx.fillStyle = C.unicornShadow;
  ctx.fillRect(x + 6, y + 22, 28, 2);
  ctx.fillStyle = C.unicornBody;
  ctx.fillRect(x + 30, y + 10, 8, 10);
  ctx.fillRect(x + 36, y + 8, 12, 10);
  ctx.fillRect(x + 44, y + 14, 6, 4);
  ctx.fillRect(x + 38, y + 4, 3, 4);
  ctx.fillStyle = C.horn;
  ctx.fillRect(x + 42, y + 2, 2, 8);
  ctx.fillRect(x + 43, y, 2, 2);
  ctx.fillStyle = C.hornShadow;
  ctx.fillRect(x + 42, y + 4, 2, 1);
  ctx.fillRect(x + 42, y + 7, 2, 1);
  ctx.fillStyle = C.black;
  ctx.fillRect(x + 40, y + 11, 2, 2);
  ctx.fillStyle = C.mane1;
  ctx.fillRect(x + 26, y + 6, 6, 3);
  ctx.fillStyle = C.mane2;
  ctx.fillRect(x + 26, y + 9, 6, 3);
  ctx.fillStyle = C.mane3;
  ctx.fillRect(x + 22, y + 10, 6, 2);
  ctx.fillStyle = C.mane4;
  ctx.fillRect(x + 22, y + 12, 6, 2);
  ctx.fillStyle = C.mane1;
  ctx.fillRect(x + 28, y + 2, 4, 4);
  ctx.fillStyle = C.mane2;
  ctx.fillRect(x + 32, y + 4, 4, 4);
  ctx.fillStyle = C.unicornBody;
  ctx.fillRect(x + 10, y + 24, 3, 4);
  ctx.fillRect(x + 16, y + 24, 3, 4);
  ctx.fillRect(x + 24, y + 24, 3, 4);
  ctx.fillRect(x + 30, y + 24, 3, 4);
  ctx.fillStyle = C.mane2;
  ctx.fillRect(x + 10, y + 28, 3, 2);
  ctx.fillRect(x + 16, y + 28, 3, 2);
  ctx.fillRect(x + 24, y + 28, 3, 2);
  ctx.fillRect(x + 30, y + 28, 3, 2);
  ctx.fillStyle = C.white;
  if (wing === 0) {
    ctx.fillRect(x + 10, y - 2, 18, 4);
    ctx.fillRect(x + 12, y + 2, 16, 4);
    ctx.fillStyle = C.cloudShadow;
    ctx.fillRect(x + 14, y + 6, 12, 3);
  } else {
    ctx.fillRect(x + 10, y + 18, 18, 4);
    ctx.fillRect(x + 12, y + 22, 16, 4);
    ctx.fillStyle = C.cloudShadow;
    ctx.fillRect(x + 14, y + 26, 12, 2);
  }
}

export function drawPoop(p) {
  const light = '#a87048';
  ctx.fillStyle = C.poopLight;
  if (p.onGround) {
    const bx = p.x, by = p.y;
    ctx.fillRect(bx, by - 4, 32, 4);
    ctx.fillRect(bx + 2, by - 8, 28, 4);
    ctx.fillRect(bx + 5, by - 12, 22, 4);
    ctx.fillRect(bx + 8, by - 16, 16, 4);
    ctx.fillRect(bx + 11, by - 20, 10, 4);
    ctx.fillRect(bx + 13, by - 24, 6, 4);
    ctx.fillRect(bx + 14, by - 28, 4, 4);
    ctx.fillRect(bx + 16, by - 30, 2, 2);
    ctx.fillStyle = light;
    ctx.fillRect(bx + 2, by - 8, 10, 1);
    ctx.fillRect(bx + 5, by - 16, 6, 1);
    ctx.fillRect(bx + 11, by - 24, 4, 1);
    ctx.fillStyle = C.poopDark;
    ctx.fillRect(bx, by - 2, 32, 2);
  } else {
    ctx.fillStyle = C.poopLight;
    ctx.fillRect(p.x - 6, p.y, 18, 14);
    ctx.fillRect(p.x - 4, p.y - 4, 14, 4);
    ctx.fillRect(p.x - 2, p.y + 14, 10, 4);
    ctx.fillStyle = light;
    ctx.fillRect(p.x - 4, p.y + 1, 4, 2);
  }
}

export function drawPlatform(p) {
  ctx.fillStyle = C.platform;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = C.platformLight;
  ctx.fillRect(p.x, p.y, p.w, 2);
  ctx.fillStyle = C.platformDark;
  ctx.fillRect(p.x, p.y + p.h - 2, p.w, 2);
  ctx.fillStyle = C.platformDark;
  for (let i = 15; i < p.w; i += 20) {
    ctx.fillRect(p.x + i, p.y + 3, 1, p.h - 5);
  }
  ctx.fillStyle = C.metalLight;
  ctx.fillRect(p.x + 3, p.y + 3, 2, 2);
  ctx.fillRect(p.x + p.w - 5, p.y + 3, 2, 2);
}

export function drawDebris(d) {
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(d.rot);
  ctx.fillStyle = '#5a3820';
  ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size);
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(-d.size / 2 + 1, -d.size / 2 + 1, d.size / 2, d.size / 2);
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(0, 0, d.size / 3, d.size / 3);
  ctx.restore();
}

export function drawSmoke(s) {
  const alpha = Math.min(0.6, s.life / 60);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = game.night ? '#3a3030' : '#a89078';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = game.night ? '#2a2020' : '#8a7060';
  ctx.fillRect(s.x + 2, s.y + 2, s.w - 4, s.h - 4);
  ctx.globalAlpha = 1;
}

export function drawNewspaper(np) {
  if (np.delay > 0) return;
  ctx.save();
  ctx.translate(np.x, np.y);
  ctx.rotate(np.rot);
  // Белый лист
  ctx.fillStyle = '#f8f4e8';
  ctx.fillRect(-7, -10, 14, 20);
  // Чёрный заголовок
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-6, -9, 12, 2);
  ctx.fillRect(-5, -6, 10, 1);
  // Колонки текста - линии-полоски
  ctx.fillRect(-5, -3, 4, 1);
  ctx.fillRect(-5, -1, 4, 1);
  ctx.fillRect(-5, 1, 4, 1);
  ctx.fillRect(-5, 3, 3, 1);
  ctx.fillRect(0, -3, 4, 1);
  ctx.fillRect(0, -1, 4, 1);
  ctx.fillRect(0, 1, 4, 1);
  ctx.fillRect(0, 3, 4, 1);
  // Картинка-блок внизу
  ctx.fillStyle = '#888';
  ctx.fillRect(-4, 5, 8, 4);
  // Тень-кант
  ctx.fillStyle = '#a89878';
  ctx.fillRect(-7, 9, 14, 1);
  ctx.fillRect(6, -10, 1, 20);
  ctx.restore();
}

export function drawDust(d) {
  const a = Math.min(1, d.life / 50);
  ctx.globalAlpha = a;
  const c1 = game.night ? '#4a3220' : '#8a6a3e';
  const c2 = game.night ? '#705236' : '#b89058';
  // Маленькая пирамидка-кучка как у единорога, но цвета земли
  ctx.fillStyle = c1;
  ctx.fillRect(d.x - 3, d.y - 1, 7, 2);
  ctx.fillRect(d.x - 2, d.y - 3, 5, 2);
  ctx.fillRect(d.x - 1, d.y - 5, 3, 2);
  // Подсветка слева
  ctx.fillStyle = c2;
  ctx.fillRect(d.x - 2, d.y - 1, 1, 1);
  ctx.fillRect(d.x - 1, d.y - 3, 1, 1);
  ctx.globalAlpha = 1;
}

export function drawRainbowDrop(r) {
  const a = Math.min(1, r.life / 40);
  ctx.globalAlpha = a;
  ctx.fillStyle = r.color;
  ctx.fillRect(r.x, r.y, r.size, r.size);
  ctx.globalAlpha = 1;
}
