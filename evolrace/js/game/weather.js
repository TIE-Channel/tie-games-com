// Погода по кругу: ясно -> листья -> дождь -> снег
import { removeWhere } from '../core/list.js';
import { game } from '../core/state.js';
import { H, W, ctx } from '../core/view.js';

const WEATHER_CYCLE = ['none', 'leaves', 'rain', 'snow'];
const WEATHER_DURATION = 2250; // ~37.5 секунд
const LEAF_COLORS = ['#c87830', '#a04020', '#806020', '#d09040'];

const weather = { cycleIdx: 0, type: WEATHER_CYCLE[0], timer: WEATHER_DURATION, particles: [] };

export function resetWeather() {
  weather.cycleIdx = 0;
  weather.type = WEATHER_CYCLE[0];
  weather.timer = WEATHER_DURATION;
  weather.particles.length = 0;
}

// vxFactor - скорость частицы относительно скорости мира
const addRain = (x, y) => weather.particles.push({ type: 'rain', x: x, y: y, vxFactor: 1.3, vy: 16 });

const addSnow = (x, y) => weather.particles.push({
  type: 'snow',
  x: x,
  y: y,
  vxFactor: 1.3,
  vy: 2.5 + Math.random() * 1.5,
  sz: 2 + Math.floor(Math.random() * 2),
  seed: Math.random() * 100
});

const addLeaf = (x, y) => weather.particles.push({
  type: 'leaf',
  x: x,
  y: y,
  vxFactor: 1.2 + Math.random() * 0.4,
  vy: -0.5 + Math.random() * 1,
  rot: Math.random() * Math.PI * 2,
  rotSpeed: -0.1 + Math.random() * 0.2,
  color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
  seed: Math.random() * 100
});

export function updateWeather() {
  if (weather.timer > 0) {
    weather.timer--;
  } else {
    weather.cycleIdx = (weather.cycleIdx + 1) % WEATHER_CYCLE.length;
    weather.type = WEATHER_CYCLE[weather.cycleIdx];
    weather.timer = WEATHER_DURATION;
    fillScreenAhead();
  }
  spawnParticles();
  moveParticles();
  removeWhere(weather.particles, (p) => p.x < -50 || p.y > H + 30);
}

// Новая погода "наплывает" справа: сразу заполняем только соседний экран впереди
function fillScreenAhead() {
  if (weather.type === 'rain') {
    for (let i = 0; i < Math.floor(W / 12); i++) addRain(W + Math.random() * W, Math.random() * H);
  } else if (weather.type === 'snow') {
    for (let i = 0; i < Math.floor(W / 10); i++) addSnow(W + Math.random() * W, Math.random() * H);
  } else if (weather.type === 'leaves') {
    for (let i = 0; i < Math.floor(W / 80); i++) addLeaf(W + Math.random() * W, Math.random() * H * 0.8);
  }
}

// Непрерывный поток. Частицы сносит влево, поэтому появляются они и далеко за правым краем
function spawnParticles() {
  if (weather.type === 'rain') {
    for (let i = 0; i < 8; i++) addRain(Math.random() * (W * 2), -20);
  } else if (weather.type === 'snow') {
    for (let i = 0; i < 6; i++) addSnow(Math.random() * (W * 3), -10);
  } else if (weather.type === 'leaves' && game.frameCount % 4 === 0) {
    addLeaf(W * 2 + Math.random() * W, Math.random() * H * 0.8);
  }
}

function moveParticles() {
  for (const p of weather.particles) {
    p.x -= game.speed * p.vxFactor;
    p.y += p.vy;
    if (p.type === 'snow') {
      p.x += Math.sin(game.frameCount * 0.04 + p.seed) * 0.3;
    } else if (p.type === 'leaf') {
      p.x += Math.sin(game.frameCount * 0.06 + p.seed) * 0.8;
      p.y += Math.sin(game.frameCount * 0.04 + p.seed) * 0.3;
      p.rot += p.rotSpeed;
    }
  }
}

export function drawWeather() {
  for (const p of weather.particles) {
    if (p.type === 'rain') {
      // Дождь - полупрозрачный голубоватый штрих, чуть контрастнее
      ctx.strokeStyle = 'rgba(85,135,200,0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + game.speed * p.vxFactor * 0.8, p.y - 12);
      ctx.stroke();
    } else if (p.type === 'snow') {
      // Снег - просто белый, без тёмной кантовки (мягкий)
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(p.x, p.y, p.sz, p.sz);
    } else if (p.type === 'leaf') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-3, -2, 6, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(-3, 0, 6, 1);
      ctx.restore();
    }
  }
}
