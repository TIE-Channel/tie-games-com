// Море крупным планом: общая декорация титульного экрана, заставки и финала
import { GROUND_Y, H, W, ctx } from '../core/view.js';

export const WATER_ZOOM = 4.5;

export const easeInOut = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
export const smoothstep = (x) => x * x * (3 - 2 * x);
export const lerp = (a, b, t) => a + (b - a) * t;

// Рисует сцену через камеру: точка (focusX, focusY) в центре экрана
export function withCamera(focusX, focusY, zoom, draw) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);
  draw();
  ctx.restore();
}

// Небо, облака, солнце, вода и - по мере выхода на сушу - земля.
//   focusX, focusY - куда смотрит камера
//   waterY - уровень воды, landY - уровень земли
//   land   - 0 только море, 1 только суша
//   clock  - счётчик кадров для анимации
//   cloudY - функция высоты i-го облака
export function drawWaterScene({ focusX, focusY, waterY, landY = GROUND_Y, land = 0, clock, cloudY }) {
  const left = focusX - W * 2;
  const top = focusY - H * 2;
  const sea = 1 - land;

  ctx.fillStyle = '#b8e0ff';
  ctx.fillRect(left, top, W * 4, waterY - top);
  if (land < 1) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * sea) + ')';
    const cloudShift = (clock * 0.1) % 180;
    for (let i = -3; i < 4; i++) {
      const x = focusX + i * 180 + cloudShift;
      ctx.fillRect(x, cloudY(i), 30, 8);
      ctx.fillRect(x + 6, cloudY(i) - 4, 18, 4);
    }
    // Солнце
    ctx.fillStyle = 'rgba(255,240,180,' + (0.6 * sea) + ')';
    ctx.beginPath();
    ctx.arc(focusX + 60, waterY - 110, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Вода и тонкая линия поверхности
  ctx.fillStyle = '#0a2040';
  ctx.fillRect(left, waterY, W * 4, H * 4);
  ctx.fillStyle = '#4080c0';
  ctx.fillRect(left, waterY, W * 4, 3);
  if (land < 1) {
    // Лучи света под водой
    ctx.fillStyle = 'rgba(180,220,255,' + (0.20 * sea) + ')';
    const rayShift = (clock * 0.2) % 30;
    for (let i = -10; i < 10; i++) ctx.fillRect(focusX + i * 30 + rayShift, waterY + 4, 2, 200);
    // Рябь
    ctx.fillStyle = 'rgba(180,220,255,' + (0.7 * sea) + ')';
    for (let x = -W; x < W; x += 8) {
      ctx.fillRect(focusX + x, waterY + Math.sin((x + clock * 0.5) * 0.1), 4, 1);
    }
  }

  if (land > 0) {
    ctx.fillStyle = 'rgba(184,224,255,' + land + ')';
    ctx.fillRect(left, top, W * 4, landY - top);
    ctx.fillStyle = 'rgba(230,201,138,' + land + ')';
    ctx.fillRect(left, landY, W * 4, H * 2);
    ctx.fillStyle = 'rgba(138,100,54,' + land + ')';
    ctx.fillRect(left, landY, W * 4, 2);
  }
}

// Брызги веером на расстоянии dist от точки входа в воду
export function drawSplash(x, waterY, dist, alpha) {
  ctx.fillStyle = 'rgba(180,220,255,' + (0.9 * alpha) + ')';
  for (let i = 0; i < 8; i++) {
    const angle = -Math.PI / 2 - 0.7 + (i / 8) * 1.4;
    ctx.fillRect(x + Math.cos(angle) * dist, waterY + Math.sin(angle) * dist - 5, 2, 2);
  }
}
