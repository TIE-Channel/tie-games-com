import { skyBottomColor, skyTopColor } from '../core/day-cycle.js';
import { removeWhere } from '../core/list.js';
import { C } from '../core/palette.js';
import { STATE, game, signals } from '../core/state.js';
import { GROUND_Y, H, W, ctx } from '../core/view.js';

export function drawSky() {
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, skyTopColor());
  grd.addColorStop(1, skyBottomColor());
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);
}

// Верхняя градиентная "виньетка" - небо темнее к самому верху
export function drawTopVignette() {
  const fadeH = Math.min(180, Math.floor(H * 0.32));
  if (fadeH < 20) return;
  const grd = ctx.createLinearGradient(0, 0, 0, fadeH);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, fadeH);
}

// Звёзды - спавнятся под бит, скроллятся медленно
export const beatStars = [];

export function tickBeatStars() {
  if (signals.star && game.state === STATE.RUN) {
    const fadeH = Math.min(180, Math.floor(H * 0.32));
    if (fadeH > 30) {
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const yy = 4 + Math.random() * (fadeH - 12);
        const brightness = 1 - yy / fadeH;
        beatStars.push({
          x: W + Math.random() * 30,
          y: yy,
          sz: Math.random() < 0.2 ? 3 : 2,
          brightness: brightness,
          phase: Math.random() * Math.PI * 2,
          life: 1200
        });
      }
    }
  }
  for (const s of beatStars) {
    s.x -= game.speed * 0.15;
    s.life--;
  }
  removeWhere(beatStars, (s) => s.x < -10 || s.life <= 0);
}

export function drawStars() {
  ctx.fillStyle = C.star;
  for (const s of beatStars) {
    if (s.brightness < 0.1) continue;
    const tw = (Math.sin(game.frameCount * 0.05 + s.phase) + 1) / 2;
    ctx.globalAlpha = Math.max(0.15, s.brightness) * (0.5 + tw * 0.5);
    ctx.fillRect(s.x, s.y, s.sz, s.sz);
  }
  ctx.globalAlpha = 1;
}

export function drawSunMoon() {
  const horizonY = GROUND_Y - 4; // чуть выше передней земли чтобы светило частично тонуло
  const peakY = 24;               // высота в зените

  // --- Солнце ---
  // dayPhase 0.03..0.58 - весь световой цикл (восход - зенит - закат)
  if (game.dayPhase >= 0.03 && game.dayPhase <= 0.58) {
    const dt = (game.dayPhase - 0.03) / (0.58 - 0.03);
    const sinT = Math.sin(dt * Math.PI);
    const sx = 60 + dt * (W - 120);
    const sy = horizonY - sinT * (horizonY - peakY);
    const alpha = Math.min(1, sinT * 1.3 + 0.15);
    ctx.globalAlpha = alpha;
    // Гало на закате/восходе (оранжевое)
    const horizonGlow = (dt < 0.15 || dt > 0.85) ? 1 : 0;
    if (horizonGlow > 0) {
      ctx.fillStyle = '#ff8040';
      ctx.globalAlpha = alpha * 0.35;
      ctx.beginPath();
      ctx.arc(sx, sy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
    }
    // Диск солнца
    ctx.fillStyle = dt < 0.15 || dt > 0.85 ? '#ffb060' : '#ffea70';
    ctx.beginPath();
    ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.fill();
    // Блик
    ctx.fillStyle = '#fff8b0';
    ctx.beginPath();
    ctx.arc(sx - 3, sy - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // --- Луна ---
  // dayPhase 0.55..1.05 (то есть до следующего 0.05) - ночной цикл
  let mt = null;
  if (game.dayPhase >= 0.55) mt = (game.dayPhase - 0.55) / 0.5;
  else if (game.dayPhase <= 0.05) mt = (game.dayPhase + 0.45) / 0.5;
  if (mt !== null && mt >= 0 && mt <= 1) {
    const sinT = Math.sin(mt * Math.PI);
    const mx = 60 + mt * (W - 120);
    const my = horizonY - sinT * (horizonY - peakY - 10);
    const alpha = Math.min(1, sinT * 1.3 + 0.2);
    ctx.globalAlpha = alpha;
    // Жёлтое гало на горизонте
    if (mt < 0.15 || mt > 0.85) {
      ctx.fillStyle = '#f0d870';
      ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath();
      ctx.arc(mx, my, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
    }
    // Диск луны
    ctx.fillStyle = '#f5e9a8';
    ctx.beginPath();
    ctx.arc(mx, my, 12, 0, Math.PI * 2);
    ctx.fill();
    // Кратеры
    ctx.fillStyle = '#d4c888';
    ctx.fillRect(mx - 4, my - 3, 2, 2);
    ctx.fillRect(mx + 2, my + 1, 2, 2);
    ctx.fillRect(mx - 1, my + 3, 2, 2);
    ctx.globalAlpha = 1;
  }
}

export function drawCloud(c) {
  ctx.fillStyle = C.cloud;
  const { x, y, w } = c;
  ctx.fillRect(x + 6, y, w - 12, 6);
  ctx.fillRect(x, y + 4, w, 6);
  ctx.fillRect(x + 8, y + 10, w - 16, 4);
  ctx.fillStyle = C.cloudShadow;
  ctx.fillRect(x + 4, y + 10, w - 14, 2);
}

// Палитры для каждого типа кометы: trail (хвост), head (внешний слой), core (ядро), glow (вспышка-крест)
const COMET_STYLES = {
  hh:    { trail: '#aab8c0', head: '#ffffff', core: '#ffffff', glow: '#dde6ec', size: 1, glowSize: 0 },
  kick:  { trail: '#406090', head: '#80a0d0', core: '#cce0ff', glow: '#90b8e0', size: 2, glowSize: 1 },
  snare: { trail: '#80c8ff', head: '#ffd870', core: '#ffffff', glow: '#ffe8a0', size: 3, glowSize: 2 },
  power: { trail: '#ff6020', head: '#ff8040', core: '#ffe080', glow: '#ffa050', size: 4, glowSize: 3 },
  crash: { trail: '#ff0080', head: '#ff4040', core: '#ffff60', glow: '#ff80a0', size: 6, glowSize: 4 }
};

export function drawComet(c) {
  const st = COMET_STYLES[c.kind] || COMET_STYLES.snare;
  const trailLen = c.trail.length;
  // Хвост
  for (let i = 0; i < trailLen; i++) {
    const t = c.trail[i];
    const ratio = i / trailLen;
    ctx.globalAlpha = ratio * 0.7;
    ctx.fillStyle = st.trail;
    const sz = Math.max(1, st.size * 0.5 + ratio * st.size);
    ctx.fillRect(t.x - sz / 2, t.y - sz / 2, sz, sz);
  }
  ctx.globalAlpha = 1;
  const s = st.size;
  // Внешний слой (head)
  ctx.fillStyle = st.head;
  ctx.fillRect(c.x - s, c.y - s, s * 2, s * 2);
  // Ядро (core)
  if (s >= 2) {
    ctx.fillStyle = st.core;
    const cs = Math.max(1, s - 1);
    ctx.fillRect(c.x - cs, c.y - cs, cs * 2, cs * 2);
  }
  // Свечение-крест
  if (st.glowSize > 0) {
    ctx.fillStyle = st.glow;
    const g = st.glowSize;
    ctx.fillRect(c.x - s - g, c.y - 1, s * 2 + g * 2, 2);
    ctx.fillRect(c.x - 1, c.y - s - g, 2, s * 2 + g * 2);
  }
  // Дополнительные искры для крэша - самой агрессивной кометы
  if (c.kind === 'crash') {
    ctx.fillStyle = '#ffff00';
    const sparkOff = (c.life % 8);
    ctx.fillRect(c.x - 10 - sparkOff, c.y - 4, 2, 2);
    ctx.fillRect(c.x + 8 + sparkOff, c.y + 3, 2, 2);
    ctx.fillRect(c.x - 4, c.y - 10 - sparkOff, 2, 2);
    ctx.fillRect(c.x + 3, c.y + 9 + sparkOff, 2, 2);
  }
}
