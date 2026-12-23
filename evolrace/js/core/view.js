// Экран: canvas, контекст рисования и логические размеры игрового поля.
//
// Игра рисуется в логических координатах с фиксированной высотой LOGICAL_H, а реальный canvas
// масштабируется через ctx.setTransform. Поэтому все размеры объектов абсолютные, но на любом экране
// занимают одинаковый процент высоты. Ширина W подстраивается под соотношение сторон: на широких
// экранах видно больше игрового мира.

const LOGICAL_H = 450; // ящерица 36px = 8% высоты экрана

export const canvas = document.getElementById('game');

// Текущая цель рисования. Меняется только внутри drawOffscreen()
export let ctx = canvas.getContext('2d');

export let W = 800;
export let H = LOGICAL_H;
export let GROUND_Y;
export let HORIZON_Y;
export let DINO_X;

let gameScale = 1; // physicalPixels = logicalPixels * gameScale * devicePixelRatio
const resizeListeners = [];

// fn(oldGroundY) вызывается после каждого пересчёта размеров
export function onResize(fn) {
  resizeListeners.push(fn);
}

function resizeCanvas() {
  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  // canvas.style не трогаем - размер задаёт CSS 100%/100% (избегаем щели в 1px от дробного innerHeight)
  canvas.width = Math.ceil(winW * dpr);
  canvas.height = Math.ceil(winH * dpr);

  gameScale = winH / LOGICAL_H;
  W = Math.round(winW / gameScale);

  const oldGroundY = GROUND_Y;
  HORIZON_Y = Math.floor(H / 2);
  GROUND_Y = HORIZON_Y + 50;
  DINO_X = Math.max(120, Math.floor(W * 0.32));
  for (const fn of resizeListeners) fn(oldGroundY);
}

// Готовит контекст к новому кадру: масштаб DPR * gameScale и чёткие пиксели без сглаживания
export function beginFrame() {
  const scale = (window.devicePixelRatio || 1) * gameScale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

export function clearCanvas() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Рисует в отдельный canvas: на время draw() модульный ctx указывает на него
export function drawOffscreen(w, h, draw) {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const mainCtx = ctx;
  ctx = off.getContext('2d');
  try {
    draw();
  } finally {
    ctx = mainCtx;
  }
  return off;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
// После поворота браузер применяет новые размеры не сразу
window.addEventListener('orientationchange', () => {
  setTimeout(resizeCanvas, 100);
  setTimeout(resizeCanvas, 500);
});
// Адресная строка на мобильных может скрыться через секунду после загрузки
window.addEventListener('load', () => {
  setTimeout(resizeCanvas, 100);
  setTimeout(resizeCanvas, 500);
  setTimeout(resizeCanvas, 1500);
});
