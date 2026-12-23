import { game } from './state.js';

// Интерполяция между цветами
function lerpColor(a, b, t) {
  const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
  const br = parseInt(b.slice(1, 3), 16), bg = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bv = Math.round(ab + (bb - ab) * t);
  return '#' + r.toString(16).padStart(2, '0') + g.toString(16).padStart(2, '0') + bv.toString(16).padStart(2, '0');
}

// Поиск цвета по фазе из упорядоченной таблицы ключей
function cycleColor(keys) {
  const t = game.dayPhase;
  for (let i = 0; i < keys.length; i++) {
    const a = keys[i];
    const b = keys[(i + 1) % keys.length];
    if (t >= a.t && t <= (i === keys.length - 1 ? 1 : b.t)) {
      const span = (i === keys.length - 1 ? 1 : b.t) - a.t;
      const alpha = span > 0 ? (t - a.t) / span : 0;
      return lerpColor(a.c, b.c, alpha);
    }
  }
  return keys[0].c;
}

// Цветовые таблицы для цикла дня/ночи
// 0.0 = раннее утро (до восхода), 0.1 = восход, 0.25 = день, 0.5 = закат, 0.65 = сумерки, 0.8 = глубокая ночь
const SKY_TOP = [
  { t: 0.00, c: '#2a2060' }, // ночь -> предрассветное
  { t: 0.08, c: '#e8886a' }, // восход (оранжево-розовый)
  { t: 0.18, c: '#9bd4f0' }, // утро
  { t: 0.35, c: '#7fc3ec' }, // день (голубой)
  { t: 0.55, c: '#ffa060' }, // закат
  { t: 0.65, c: '#6a3060' }, // сумерки (фиолетовый)
  { t: 0.78, c: '#0e1230' }, // ночь (тёмно-синий)
  { t: 0.90, c: '#18184a' }  // поздняя ночь
];
const SKY_BOTTOM = [
  { t: 0.00, c: '#4a3078' },
  { t: 0.08, c: '#ffc090' },
  { t: 0.18, c: '#e4f2fa' },
  { t: 0.35, c: '#d0ebff' },
  { t: 0.55, c: '#ff7040' },
  { t: 0.65, c: '#a04070' },
  { t: 0.78, c: '#2a2a5a' },
  { t: 0.90, c: '#20205a' }
];
const GROUND_CYCLE = [
  { t: 0.00, c: '#705040' },
  { t: 0.08, c: '#d4a870' },
  { t: 0.18, c: '#e6c98a' },
  { t: 0.35, c: '#e6c98a' },
  { t: 0.55, c: '#cc8848' },
  { t: 0.65, c: '#6c4028' },
  { t: 0.78, c: '#3e2e1a' },
  { t: 0.90, c: '#3e2e1a' }
];
const GROUND_LINE_CYCLE = [
  { t: 0.00, c: '#3a2820' },
  { t: 0.08, c: '#8a6436' },
  { t: 0.18, c: '#8a6436' },
  { t: 0.35, c: '#8a6436' },
  { t: 0.55, c: '#704020' },
  { t: 0.65, c: '#3a2010' },
  { t: 0.78, c: '#1a1208' },
  { t: 0.90, c: '#1a1208' }
];
const TEXT_CYCLE = [
  { t: 0.00, c: '#d0d0e0' },
  { t: 0.08, c: '#3a2a3a' },
  { t: 0.18, c: '#2a2a3a' },
  { t: 0.35, c: '#2a2a3a' },
  { t: 0.55, c: '#2a2a3a' },
  { t: 0.65, c: '#d0d0e0' },
  { t: 0.78, c: '#f0f0f0' },
  { t: 0.90, c: '#f0f0f0' }
];

export function ground() { return cycleColor(GROUND_CYCLE); }

export function groundLine() { return cycleColor(GROUND_LINE_CYCLE); }

export function text() { return cycleColor(TEXT_CYCLE); }

export function skyTopColor() { return cycleColor(SKY_TOP); }

export function skyBottomColor() { return cycleColor(SKY_BOTTOM); }

// Яркость ночных элементов (звёзды/луна) - 0 днём, 1 ночью с плавным переходом
export function nightFactor() {
  const t = game.dayPhase;
  if (t >= 0.62 && t <= 0.94) return 1;
  if (t > 0.55 && t < 0.62) return (t - 0.55) / 0.07;
  if (t > 0.94 || t < 0.05) {
    if (t < 0.05) return Math.max(0, 1 - t / 0.05);
    return Math.max(0, 1 - (t - 0.94) / 0.06);
  }
  return 0;
}
