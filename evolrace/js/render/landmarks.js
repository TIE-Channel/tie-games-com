import { ground } from '../core/day-cycle.js';
import { game } from '../core/state.js';
import { H, HORIZON_Y, W, ctx } from '../core/view.js';

// Пролетающие виды Одессы (параллакс)
// 10 эпох заднего плана: от доисторической до города будущего.
// Меняются при каждом заходе луны.
export const STAGE_LANDMARKS = [
  // 0: Доисторический - камни, папоротники, вулкан, скелеты динозавров
  [
    { type: 'volcano', x: 50 },
    { type: 'fern', x: 280 },
    { type: 'boulder', x: 420 },
    { type: 'palm', x: 600 },
    { type: 'dinoSkull', x: 820 },
    { type: 'boulder', x: 1050 },
    { type: 'fern', x: 1280 }
  ],
  // 1: Каменный век - хижины, тотемы, костры
  [
    { type: 'standingStone', x: 60 },
    { type: 'hut', x: 220 },
    { type: 'fire', x: 400 },
    { type: 'totem', x: 540 },
    { type: 'hut', x: 720 },
    { type: 'standingStone', x: 950 },
    { type: 'fire', x: 1120 },
    { type: 'totem', x: 1300 }
  ],
  // 2: Античность - пирамиды, колонны, храмы
  [
    { type: 'pyramid', x: 40 },
    { type: 'column', x: 280 },
    { type: 'temple', x: 440 },
    { type: 'obelisk', x: 700 },
    { type: 'column', x: 880 },
    { type: 'pyramid', x: 1080 },
    { type: 'obelisk', x: 1320 }
  ],
  // 3: Средневековье - замки, башни
  [
    { type: 'castleTower', x: 60 },
    { type: 'castle', x: 240 },
    { type: 'castleGate', x: 540 },
    { type: 'castleTower', x: 800 },
    { type: 'castle', x: 980 },
    { type: 'castleTower', x: 1300 }
  ],
  // 4: Возрождение - соборы, ратуша
  [
    { type: 'cathedral', x: 60 },
    { type: 'townHall', x: 320 },
    { type: 'bellTower', x: 560 },
    { type: 'cathedral', x: 760 },
    { type: 'townHall', x: 1020 },
    { type: 'bellTower', x: 1300 }
  ],
  // 5: Индустриальная эпоха - заводы, дымы, паровозы
  [
    { type: 'factory', x: 40 },
    { type: 'smokestack', x: 290 },
    { type: 'trainStation', x: 460 },
    { type: 'factory', x: 740 },
    { type: 'smokestack', x: 990 },
    { type: 'waterTower', x: 1180 },
    { type: 'factory', x: 1340 }
  ],
  // 6: Современный - небоскрёбы
  [
    { type: 'skyscraper', x: 40 },
    { type: 'officeBlock', x: 220 },
    { type: 'antennaTower', x: 420 },
    { type: 'skyscraper', x: 580 },
    { type: 'officeBlock', x: 800 },
    { type: 'skyscraper', x: 1000 },
    { type: 'antennaTower', x: 1220 },
    { type: 'officeBlock', x: 1360 }
  ],
  // 7: Ближайшее будущее - стеклянные башни
  [
    { type: 'glassTower', x: 40 },
    { type: 'modernArch', x: 280 },
    { type: 'glassTower', x: 480 },
    { type: 'satelliteDome', x: 720 },
    { type: 'glassTower', x: 920 },
    { type: 'modernArch', x: 1140 },
    { type: 'satelliteDome', x: 1340 }
  ],
  // 8: Sci-fi - изогнутые башни, неоновые арки
  [
    { type: 'curvedTower', x: 40 },
    { type: 'neonArch', x: 260 },
    { type: 'hoverPod', x: 460 },
    { type: 'curvedTower', x: 640 },
    { type: 'neonArch', x: 880 },
    { type: 'curvedTower', x: 1080 },
    { type: 'hoverPod', x: 1320 }
  ],
  // 9: Город будущего - мегабашни, светящиеся пилоны
  [
    { type: 'megaSpire', x: 30 },
    { type: 'skyBridge', x: 240 },
    { type: 'energyPylon', x: 460 },
    { type: 'holoTower', x: 640 },
    { type: 'megaSpire', x: 880 },
    { type: 'energyPylon', x: 1100 },
    { type: 'holoTower', x: 1280 }
  ]
];
export const LANDMARK_LOOP = 1500;

export function drawLandmarks() {
  ctx.save();
  const bgY = HORIZON_Y - 2;
  // Градиент заднего фона земли от горизонта вниз: сверху цвет земли, внизу чёрный
  const grd = ctx.createLinearGradient(0, bgY, 0, H);
  grd.addColorStop(0, ground());
  grd.addColorStop(1, '#000000');
  ctx.fillStyle = grd;
  ctx.fillRect(0, bgY, W, H - bgY);
  ctx.globalAlpha = 0.55;
  const landmarks = STAGE_LANDMARKS[game.bgStage % STAGE_LANDMARKS.length];
  for (const lm of landmarks) {
    for (let pass = 0; pass < 2; pass++) {
      const xx = lm.x + game.landmarkOffset + pass * LANDMARK_LOOP;
      if (xx > W + 30 || xx < -200) continue;
      const drawer = STAGE_DRAWERS[lm.type];
      if (drawer) drawer(xx, HORIZON_Y);
    }
  }
  ctx.restore();
}

// === Силуэты для всех 10 эпох ===
// Все принимают (x, gy) где gy - уровень земли. Рисуют ВВЕРХ от gy.

// --- 0: Доисторическая эпоха ---
function drawBoulder(x, gy) {
  const c = game.night ? '#3a3038' : '#7a6a5a';
  const cd = game.night ? '#1a1418' : '#4a3a2a';
  ctx.fillStyle = c;
  ctx.fillRect(x + 4, gy - 28, 36, 28);
  ctx.fillRect(x, gy - 22, 44, 22);
  ctx.fillRect(x + 8, gy - 36, 28, 8);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 12, gy - 24, 6, 4);
  ctx.fillRect(x + 26, gy - 18, 5, 3);
}

function drawFern(x, gy) {
  const c = game.night ? '#1a3818' : '#4a8a3a';
  const cl = game.night ? '#2c5028' : '#6cb050';
  ctx.fillStyle = c;
  // Стебли с листьями вверх
  for (let i = 0; i < 5; i++) {
    const fx = x + i * 8;
    ctx.fillRect(fx + 2, gy - 50 + i * 4, 2, 50);
  }
  ctx.fillStyle = cl;
  for (let i = 0; i < 5; i++) {
    const fx = x + i * 8;
    ctx.fillRect(fx, gy - 48 - i, 8, 5);
    ctx.fillRect(fx, gy - 36 + i * 2, 8, 4);
  }
}

function drawVolcano(x, gy) {
  const c = game.night ? '#2a1818' : '#6a4a3a';
  const cd = game.night ? '#0a0808' : '#3a2818';
  const lava = '#ff4020';
  ctx.fillStyle = c;
  // Конус
  for (let i = 0; i < 60; i++) {
    const w = 100 - i * 1.4;
    ctx.fillRect(x + (100 - w) / 2, gy - i, w, 1);
  }
  // Тёмная сторона
  ctx.fillStyle = cd;
  for (let i = 0; i < 60; i++) {
    const w = 100 - i * 1.4;
    ctx.fillRect(x + (100 - w) / 2 + w * 0.6, gy - i, w * 0.4, 1);
  }
  // Лава из жерла
  ctx.fillStyle = lava;
  ctx.fillRect(x + 40, gy - 65, 16, 5);
  ctx.fillRect(x + 44, gy - 72, 8, 7);
  ctx.fillStyle = '#ffaa20';
  ctx.fillRect(x + 46, gy - 70, 4, 5);
  // Дым над вулканом
  ctx.fillStyle = game.night ? '#3a3040' : '#a0908a';
  ctx.globalAlpha *= 0.7;
  ctx.fillRect(x + 38, gy - 80, 18, 10);
  ctx.fillRect(x + 34, gy - 90, 24, 10);
  ctx.fillRect(x + 38, gy - 100, 20, 12);
  ctx.globalAlpha /= 0.7;
}

function drawPalm(x, gy) {
  const c = game.night ? '#2a1808' : '#6a4828';
  const cl = game.night ? '#1a3818' : '#4a8a3a';
  ctx.fillStyle = c;
  // Изогнутый ствол
  for (let i = 0; i < 50; i++) {
    const off = Math.sin(i * 0.05) * 4;
    ctx.fillRect(x + 12 + off, gy - i, 5, 1);
  }
  // Листья пальмы
  ctx.fillStyle = cl;
  ctx.fillRect(x, gy - 56, 32, 4);
  ctx.fillRect(x - 4, gy - 50, 24, 4);
  ctx.fillRect(x + 12, gy - 60, 22, 4);
  ctx.fillRect(x + 6, gy - 62, 12, 4);
  ctx.fillRect(x + 18, gy - 54, 18, 4);
}

function drawDinoSkull(x, gy) {
  const c = game.night ? '#a0a098' : '#e8e0c8';
  const cd = game.night ? '#605850' : '#9a8c70';
  ctx.fillStyle = c;
  // Череп с длинной мордой
  ctx.fillRect(x, gy - 8, 50, 8);
  ctx.fillRect(x + 30, gy - 22, 30, 14);
  ctx.fillRect(x + 35, gy - 28, 25, 6);
  // Глазницы
  ctx.fillStyle = cd;
  ctx.fillRect(x + 38, gy - 24, 7, 6);
  // Зубы по нижней челюсти
  for (let i = 0; i < 8; i++) ctx.fillRect(x + 4 + i * 6, gy - 3, 2, 4);
  // Рёбра рядом
  ctx.fillStyle = c;
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 14 - i * 4, gy - 16 + i * 2, 2, 16 - i * 2);
}

// --- 1: Каменный век ---
function drawHut(x, gy) {
  const wood = game.night ? '#3a2418' : '#8a5a32';
  const woodDark = game.night ? '#1a0e08' : '#4a2810';
  const straw = game.night ? '#382818' : '#a08a4a';
  // Соломенная крыша - треугольник
  ctx.fillStyle = straw;
  for (let i = 0; i < 30; i++) {
    ctx.fillRect(x + i, gy - 30 - (15 - Math.abs(i - 15)), 1, gy - (gy - 30 - (15 - Math.abs(i - 15))));
  }
  ctx.fillStyle = wood;
  ctx.fillRect(x + 4, gy - 18, 22, 18);
  ctx.fillStyle = woodDark;
  ctx.fillRect(x + 12, gy - 12, 6, 12); // вход
  ctx.fillRect(x + 4, gy - 4, 22, 1);
}

function drawTotem(x, gy) {
  const wood = game.night ? '#2a1808' : '#6a3a1a';
  const cd = game.night ? '#0a0808' : '#3a1808';
  const cl = game.night ? '#601818' : '#a04030';
  ctx.fillStyle = wood;
  ctx.fillRect(x + 6, gy - 70, 14, 70);
  // Вырезанные лица
  ctx.fillStyle = cd;
  ctx.fillRect(x + 8, gy - 60, 4, 4);
  ctx.fillRect(x + 14, gy - 60, 4, 4);
  ctx.fillRect(x + 8, gy - 40, 4, 4);
  ctx.fillRect(x + 14, gy - 40, 4, 4);
  ctx.fillRect(x + 8, gy - 20, 4, 4);
  ctx.fillRect(x + 14, gy - 20, 4, 4);
  // Крылья сверху
  ctx.fillStyle = cl;
  ctx.fillRect(x, gy - 70, 26, 4);
  ctx.fillRect(x - 4, gy - 66, 34, 3);
}

function drawStandingStone(x, gy) {
  const c = game.night ? '#3a3a38' : '#7a7068';
  const cd = game.night ? '#1a1818' : '#4a4038';
  ctx.fillStyle = c;
  ctx.fillRect(x + 2, gy - 50, 18, 50);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 4, gy - 30, 4, 12);
  ctx.fillRect(x + 14, gy - 40, 3, 8);
}

function drawFire(x, gy) {
  const wood = game.night ? '#2a1808' : '#5a2810';
  const flame1 = '#ff4020';
  const flame2 = '#ffaa20';
  const flick = (game.frameCount % 12) / 12;
  ctx.fillStyle = wood;
  // Брёвна
  ctx.fillRect(x, gy - 4, 24, 4);
  ctx.fillRect(x + 4, gy - 7, 16, 3);
  ctx.fillStyle = flame1;
  ctx.fillRect(x + 6, gy - 18 - flick * 2, 12, 14);
  ctx.fillRect(x + 8, gy - 24 - flick * 3, 8, 8);
  ctx.fillStyle = flame2;
  ctx.fillRect(x + 9, gy - 22, 6, 8);
  ctx.fillRect(x + 11, gy - 28 - flick * 2, 2, 6);
}

// --- 2: Античность ---
function drawPyramid(x, gy) {
  const c = game.night ? '#403828' : '#c8a868';
  const cd = game.night ? '#201810' : '#8a7038';
  ctx.fillStyle = c;
  for (let i = 0; i < 70; i++) {
    const w = 90 - i * 1.28;
    ctx.fillRect(x + (90 - w) / 2, gy - i, w, 1);
  }
  ctx.fillStyle = cd;
  for (let i = 0; i < 70; i++) {
    const w = 90 - i * 1.28;
    ctx.fillRect(x + (90 - w) / 2 + w * 0.55, gy - i, w * 0.45, 1);
  }
}

function drawColumn(x, gy) {
  const c = game.night ? '#a8a098' : '#e8dccc';
  const cd = game.night ? '#605850' : '#a89c88';
  // Капитель
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 56, 28, 4);
  ctx.fillRect(x + 2, gy - 60, 24, 4);
  // Ствол с каннелюрами
  ctx.fillRect(x + 4, gy - 56, 20, 56);
  ctx.fillStyle = cd;
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 6 + i * 5, gy - 52, 1, 50);
  // База
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 4, 28, 4);
}

function drawTemple(x, gy) {
  const c = game.night ? '#a8a098' : '#e8dccc';
  const cd = game.night ? '#605850' : '#a89c88';
  // Фронтон-треугольник
  ctx.fillStyle = c;
  for (let i = 0; i < 16; i++) ctx.fillRect(x + 16 - i, gy - 56 - i, 60 + i * 2, 1);
  // Антаблемент
  ctx.fillRect(x + 4, gy - 52, 80, 8);
  // Колонны
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 8 + i * 16, gy - 44, 8, 44);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 4, gy - 46, 80, 2);
}

function drawObelisk(x, gy) {
  const c = game.night ? '#403828' : '#c8a868';
  const cd = game.night ? '#201810' : '#8a7038';
  ctx.fillStyle = c;
  // Обелиск с пирамидной верхушкой
  ctx.fillRect(x + 6, gy - 75, 12, 75);
  for (let i = 0; i < 8; i++) ctx.fillRect(x + 9 + i * 0, gy - 80 - i + i, 12 - i, 1);
  for (let i = 0; i < 8; i++) ctx.fillRect(x + 6 + i, gy - 75 - i, 12 - i * 2, 1);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 9, gy - 50, 6, 4);
  ctx.fillRect(x + 9, gy - 35, 6, 4);
}

// --- 3: Средневековье ---
function drawCastle(x, gy) {
  const c = game.night ? '#3a3038' : '#888078';
  const cd = game.night ? '#1a1418' : '#5a5048';
  ctx.fillStyle = c;
  // Главное здание
  ctx.fillRect(x + 10, gy - 50, 70, 50);
  // Зубцы
  for (let i = 0; i < 8; i++) ctx.fillRect(x + 10 + i * 9, gy - 56, 5, 6);
  // Башня
  ctx.fillRect(x, gy - 68, 16, 68);
  ctx.fillRect(x - 2, gy - 72, 20, 4);
  for (let i = 0; i < 3; i++) ctx.fillRect(x + i * 6, gy - 76, 4, 4);
  // Окна
  ctx.fillStyle = cd;
  ctx.fillRect(x + 4, gy - 50, 4, 6);
  ctx.fillRect(x + 4, gy - 30, 4, 6);
  ctx.fillRect(x + 24, gy - 36, 4, 8);
  ctx.fillRect(x + 44, gy - 36, 4, 8);
  ctx.fillRect(x + 64, gy - 36, 4, 8);
}

function drawCastleTower(x, gy) {
  const c = game.night ? '#3a3038' : '#888078';
  const cd = game.night ? '#1a1418' : '#5a5048';
  const roof = game.night ? '#2a1818' : '#6a4040';
  ctx.fillStyle = c;
  ctx.fillRect(x + 4, gy - 76, 22, 76);
  // Зубцы
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4 + i * 6, gy - 80, 4, 4);
  // Окна
  ctx.fillStyle = cd;
  ctx.fillRect(x + 12, gy - 60, 6, 10);
  ctx.fillRect(x + 12, gy - 40, 6, 10);
  ctx.fillRect(x + 12, gy - 20, 6, 10);
  // Конусная крыша на верхней части (флаг)
  ctx.fillStyle = roof;
  ctx.fillRect(x + 14, gy - 90, 2, 10);
  ctx.fillRect(x + 14, gy - 96, 8, 5);
}

function drawCastleGate(x, gy) {
  const c = game.night ? '#3a3038' : '#888078';
  const cd = game.night ? '#1a1418' : '#3a2818';
  ctx.fillStyle = c;
  // Стена с двумя башнями
  ctx.fillRect(x, gy - 50, 70, 50);
  ctx.fillRect(x - 4, gy - 60, 12, 60);
  ctx.fillRect(x + 62, gy - 60, 12, 60);
  // Зубцы
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 10 + i * 9, gy - 56, 5, 6);
  for (let i = 0; i < 2; i++) ctx.fillRect(x - 4 + i * 7, gy - 64, 4, 4);
  for (let i = 0; i < 2; i++) ctx.fillRect(x + 62 + i * 7, gy - 64, 4, 4);
  // Ворота арка
  ctx.fillStyle = cd;
  ctx.fillRect(x + 28, gy - 30, 14, 30);
  ctx.fillRect(x + 26, gy - 28, 18, 4);
}

// --- 4: Возрождение ---
function drawCathedral(x, gy) {
  const c = game.night ? '#5a5048' : '#a89c88';
  const cd = game.night ? '#2a2018' : '#5a4838';
  const spire = game.night ? '#3a3038' : '#888078';
  ctx.fillStyle = c;
  // Основное здание
  ctx.fillRect(x + 10, gy - 60, 50, 60);
  // Боковые крылья
  ctx.fillRect(x, gy - 40, 14, 40);
  ctx.fillRect(x + 56, gy - 40, 14, 40);
  // Высокий шпиль
  ctx.fillStyle = spire;
  ctx.fillRect(x + 30, gy - 100, 10, 40);
  for (let i = 0; i < 12; i++) ctx.fillRect(x + 30 + i / 2, gy - 112 - i, 10 - i, 1);
  // Окна-розетки
  ctx.fillStyle = cd;
  ctx.fillRect(x + 30, gy - 50, 10, 10);
  ctx.fillRect(x + 18, gy - 30, 6, 10);
  ctx.fillRect(x + 46, gy - 30, 6, 10);
}

function drawTownHall(x, gy) {
  const c = game.night ? '#4a3a2a' : '#a8805a';
  const cd = game.night ? '#2a1808' : '#5a3018';
  const roof = game.night ? '#3a1818' : '#7a4030';
  // Основное здание
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 40, 60, 40);
  // Часовая башня
  ctx.fillRect(x + 22, gy - 78, 16, 38);
  // Крыша - двускатная
  ctx.fillStyle = roof;
  for (let i = 0; i < 8; i++) ctx.fillRect(x + 22 + i, gy - 86 - i, 16 - i * 2, 1);
  // Часы
  ctx.fillStyle = '#fff8d8';
  ctx.fillRect(x + 26, gy - 70, 8, 8);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 29, gy - 67, 1, 4);
  ctx.fillRect(x + 30, gy - 66, 3, 1);
  // Окна
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 4 + i * 11, gy - 30, 4, 8);
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 4 + i * 11, gy - 18, 4, 8);
}

function drawBellTower(x, gy) {
  const c = game.night ? '#4a3828' : '#9a7050';
  const cd = game.night ? '#2a1808' : '#5a3818';
  const roof = game.night ? '#3a1818' : '#7a4030';
  ctx.fillStyle = c;
  ctx.fillRect(x + 4, gy - 80, 24, 80);
  // Купол маленький
  ctx.fillStyle = roof;
  for (let i = 0; i < 8; i++) ctx.fillRect(x + 6 + i / 2, gy - 88 - i, 24 - i, 1);
  ctx.fillRect(x + 14, gy - 96, 4, 8);
  // Колокол
  ctx.fillStyle = cd;
  ctx.fillRect(x + 12, gy - 70, 8, 12);
  ctx.fillRect(x + 10, gy - 64, 12, 4);
  // Окна
  ctx.fillRect(x + 12, gy - 40, 8, 14);
  ctx.fillRect(x + 12, gy - 20, 8, 12);
}

// --- 5: Индустриальная эпоха ---
function drawFactory(x, gy) {
  const c = game.night ? '#3a2818' : '#7a4838';
  const cd = game.night ? '#1a0808' : '#3a1808';
  const win = '#ffd870';
  ctx.fillStyle = c;
  // Корпус
  ctx.fillRect(x, gy - 50, 80, 50);
  // Зубчатая крыша
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x + i * 16, gy - 60, 12, 10);
  }
  // Трубы
  ctx.fillRect(x + 8, gy - 80, 8, 30);
  ctx.fillRect(x + 50, gy - 90, 10, 40);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 6, gy - 82, 12, 3);
  ctx.fillRect(x + 48, gy - 92, 14, 3);
  // Светящиеся окна
  ctx.fillStyle = win;
  for (let i = 0; i < 7; i++) ctx.fillRect(x + 4 + i * 11, gy - 30, 6, 6);
  for (let i = 0; i < 7; i++) ctx.fillRect(x + 4 + i * 11, gy - 16, 6, 6);
  // Дым из труб
  ctx.fillStyle = game.night ? '#3a3540' : '#a89890';
  ctx.globalAlpha *= 0.7;
  ctx.fillRect(x + 6, gy - 95, 12, 6);
  ctx.fillRect(x + 4, gy - 102, 16, 8);
  ctx.fillRect(x + 46, gy - 105, 16, 6);
  ctx.fillRect(x + 44, gy - 112, 20, 8);
  ctx.globalAlpha /= 0.7;
}

function drawSmokestack(x, gy) {
  const c = game.night ? '#3a2818' : '#7a4838';
  const cd = game.night ? '#1a0808' : '#4a2818';
  ctx.fillStyle = c;
  ctx.fillRect(x + 4, gy - 100, 14, 100);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 2, gy - 102, 18, 4);
  // Полосы
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4, gy - 80 + i * 18, 14, 2);
  // Дым
  ctx.fillStyle = game.night ? '#3a3540' : '#a89890';
  ctx.globalAlpha *= 0.7;
  ctx.fillRect(x + 2, gy - 110, 18, 6);
  ctx.fillRect(x, gy - 118, 22, 8);
  ctx.globalAlpha /= 0.7;
}

function drawTrainStation(x, gy) {
  const c = game.night ? '#3a2818' : '#8a5838';
  const cd = game.night ? '#1a0808' : '#4a2818';
  const roof = game.night ? '#2a2030' : '#6a605a';
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 35, 70, 35);
  // Изогнутая крыша платформы
  ctx.fillStyle = roof;
  for (let i = 0; i < 6; i++) ctx.fillRect(x - 4 + i, gy - 40 - i, 78 - i * 2, 1);
  // Часы посередине
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 30, gy - 28, 10, 10);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 34, gy - 25, 1, 4);
  // Аркады
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4 + i * 16, gy - 18, 8, 18);
}

function drawWaterTower(x, gy) {
  const c = game.night ? '#3a2818' : '#7a5028';
  const cd = game.night ? '#1a0808' : '#3a2008';
  ctx.fillStyle = c;
  // 4 ноги
  ctx.fillRect(x + 4, gy - 60, 4, 60);
  ctx.fillRect(x + 26, gy - 60, 4, 60);
  ctx.fillRect(x + 14, gy - 60, 4, 60);
  // Бочка
  ctx.fillRect(x, gy - 80, 34, 22);
  // Купол
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 2 + i, gy - 86 - i, 30 - i * 2, 1);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 4, gy - 76, 26, 2);
  ctx.fillRect(x + 4, gy - 68, 26, 2);
}

// --- 6: Современный ---
function drawSkyscraper(x, gy) {
  const c = game.night ? '#1a2230' : '#5a6a78';
  const cd = game.night ? '#0a1018' : '#3a4a58';
  const win = game.night ? '#ffe070' : '#7ab8ff';
  ctx.fillStyle = c;
  ctx.fillRect(x + 2, gy - 110, 36, 110);
  ctx.fillStyle = cd;
  ctx.fillRect(x + 2, gy - 110, 36, 4);
  // Окна-сетка
  ctx.fillStyle = win;
  for (let row = 0; row < 14; row++) {
    for (let col = 0; col < 4; col++) {
      if ((row + col + game.bgStage) % 3 !== 0) {
        ctx.fillRect(x + 6 + col * 8, gy - 100 + row * 7, 4, 4);
      }
    }
  }
  // Антенна
  ctx.fillStyle = cd;
  ctx.fillRect(x + 18, gy - 124, 4, 14);
  ctx.fillRect(x + 19, gy - 132, 2, 8);
}

function drawOfficeBlock(x, gy) {
  const c = game.night ? '#1a2030' : '#7080a0';
  const win = game.night ? '#ffd870' : '#9ad0ff';
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 70, 60, 70);
  ctx.fillStyle = win;
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 6; col++) {
      if ((row + col * 2 + game.bgStage) % 4 !== 0) {
        ctx.fillRect(x + 4 + col * 9, gy - 60 + row * 8, 6, 5);
      }
    }
  }
}

function drawAntennaTower(x, gy) {
  const c = game.night ? '#2a2820' : '#7a7060';
  const lite = '#ff4040';
  ctx.fillStyle = c;
  // Решётчатая башня
  for (let i = 0; i < 90; i++) {
    const w = 22 - i * 0.18;
    ctx.fillRect(x + (22 - w) / 2 + 4, gy - i, w, 1);
  }
  ctx.fillStyle = game.night ? '#0a0a08' : '#3a3530';
  for (let i = 0; i < 90; i += 4) {
    ctx.fillRect(x + 4, gy - i, 22, 1);
  }
  // Шпиль
  ctx.fillStyle = c;
  ctx.fillRect(x + 14, gy - 110, 2, 20);
  // Мигающий красный свет
  if (game.frameCount % 60 < 30) {
    ctx.fillStyle = lite;
    ctx.fillRect(x + 13, gy - 112, 4, 4);
  }
}

// --- 7: Ближайшее будущее ---
function drawGlassTower(x, gy) {
  const c = game.night ? '#1a2840' : '#80a8c8';
  const cl = game.night ? '#3a5070' : '#b8d4e8';
  const win = game.night ? '#90e8ff' : '#dceefb';
  ctx.fillStyle = c;
  // Скруглённая верхушка
  for (let i = 0; i < 10; i++) ctx.fillRect(x + 2 + i / 2, gy - 110 - i, 30 - i, 1);
  ctx.fillRect(x + 2, gy - 110, 30, 110);
  // Стеклянные блики
  ctx.fillStyle = cl;
  ctx.fillRect(x + 4, gy - 108, 4, 108);
  // Полосы окон
  ctx.fillStyle = win;
  for (let i = 0; i < 18; i++) {
    ctx.fillRect(x + 2, gy - 100 + i * 6, 30, 2);
  }
}

function drawModernArch(x, gy) {
  const c = game.night ? '#0a0a1a' : '#4a6080';
  const cl = game.night ? '#1a2840' : '#80a0c0';
  ctx.fillStyle = c;
  // Арка
  ctx.fillRect(x, gy - 16, 14, 16);
  ctx.fillRect(x + 56, gy - 16, 14, 16);
  for (let i = 0; i < 60; i++) {
    const yy = -16 - i;
    const left = 14 - Math.sqrt(Math.max(0, 60 * 60 - i * i)) * 0.23;
    const right = 56 + Math.sqrt(Math.max(0, 60 * 60 - i * i)) * 0.23;
    if (left < right) {
      ctx.fillRect(x, gy + yy, Math.max(2, left + 1), 1);
      ctx.fillRect(x + Math.min(70, right), gy + yy, Math.max(2, 70 - right + 1), 1);
    }
  }
  // Линия
  ctx.fillStyle = cl;
  ctx.fillRect(x + 6, gy - 16, 4, 16);
  ctx.fillRect(x + 60, gy - 16, 4, 16);
}

function drawSatelliteDome(x, gy) {
  const c = game.night ? '#2a2840' : '#a8a8c0';
  const cl = game.night ? '#4a4868' : '#d0d0e0';
  const dish = game.night ? '#1a1828' : '#7080a0';
  // Здание
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 40, 50, 40);
  // Купол сверху
  for (let i = 0; i < 22; i++) ctx.fillRect(x + 8 + i / 2, gy - 60 - i, 34 - i, 1);
  ctx.fillRect(x + 8, gy - 40, 34, 8);
  // Спутниковая тарелка
  ctx.fillStyle = dish;
  ctx.fillRect(x + 18, gy - 80, 14, 12);
  ctx.fillRect(x + 16, gy - 76, 18, 6);
  ctx.fillStyle = cl;
  ctx.fillRect(x + 20, gy - 78, 10, 4);
}

// --- 8: Sci-fi ---
function drawCurvedTower(x, gy) {
  const c = game.night ? '#1a0838' : '#9070c8';
  const cl = game.night ? '#503090' : '#c0a0ff';
  const neon = '#ff40ff';
  ctx.fillStyle = c;
  // Изогнутый силуэт
  for (let i = 0; i < 100; i++) {
    const off = Math.sin(i * 0.04) * 6;
    ctx.fillRect(x + 8 + off, gy - i, 20, 1);
  }
  ctx.fillStyle = cl;
  for (let i = 0; i < 100; i++) {
    const off = Math.sin(i * 0.04) * 6;
    ctx.fillRect(x + 8 + off, gy - i, 4, 1);
  }
  // Неоновые полосы
  ctx.fillStyle = neon;
  for (let i = 0; i < 5; i++) {
    const yy = gy - 20 - i * 16;
    const off = Math.sin((100 - 20 - i * 16) * 0.04) * 6;
    ctx.fillRect(x + 14 + off, yy, 8, 1);
  }
  // Шар сверху
  ctx.fillStyle = '#ffff80';
  ctx.fillRect(x + 14, gy - 110, 8, 8);
}

function drawNeonArch(x, gy) {
  const c = game.night ? '#0a1828' : '#4060a0';
  const neonA = '#40ffff';
  const neonB = '#ff60ff';
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 12, 8, 12);
  ctx.fillRect(x + 52, gy - 12, 8, 12);
  // Дуга арки - неоновая
  ctx.fillStyle = neonA;
  for (let a = 0; a < 16; a++) {
    const yy = -12 - a * 3;
    const lx = 8 - a * 0.4;
    const rx = 52 + a * 0.4;
    ctx.fillRect(x + Math.max(0, lx), gy + yy, 3, 3);
    ctx.fillRect(x + Math.min(57, rx), gy + yy, 3, 3);
  }
  // Верх арки
  ctx.fillStyle = neonB;
  ctx.fillRect(x + 12, gy - 60, 36, 4);
  ctx.fillRect(x + 14, gy - 64, 32, 4);
}

function drawHoverPod(x, gy) {
  const c = game.night ? '#10283a' : '#5a90b0';
  const cl = game.night ? '#3060a0' : '#a0d0e8';
  const glow = '#80f0ff';
  // Парящая капсула
  const float = Math.sin(game.frameCount * 0.05) * 2;
  const yBase = gy - 60 + float;
  ctx.fillStyle = c;
  ctx.fillRect(x + 4, yBase, 50, 18);
  ctx.fillRect(x, yBase + 4, 58, 10);
  ctx.fillStyle = cl;
  // Кабина
  ctx.fillRect(x + 14, yBase + 2, 30, 10);
  // Свечение снизу - двигатели
  ctx.fillStyle = glow;
  ctx.fillRect(x + 8, yBase + 18, 8, 4);
  ctx.fillRect(x + 42, yBase + 18, 8, 4);
  ctx.globalAlpha *= 0.5;
  ctx.fillRect(x + 6, yBase + 22, 12, 8);
  ctx.fillRect(x + 40, yBase + 22, 12, 8);
  ctx.globalAlpha /= 0.5;
  // Опорная башня снизу
  ctx.fillStyle = c;
  ctx.fillRect(x + 26, gy - 30, 6, 30);
}

// --- 9: Город будущего ---
function drawMegaSpire(x, gy) {
  const c = game.night ? '#101028' : '#506890';
  const cl = game.night ? '#306090' : '#80b0e0';
  const lite = '#80f0ff';
  // Основание
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 30, 60, 30);
  // Тело сужающееся
  for (let i = 0; i < 130; i++) {
    const w = 50 - i * 0.32;
    ctx.fillRect(x + (60 - w) / 2, gy - 30 - i, w, 1);
  }
  // Ребро жёсткости
  ctx.fillStyle = cl;
  for (let i = 0; i < 130; i++) {
    const w = 50 - i * 0.32;
    ctx.fillRect(x + (60 - w) / 2, gy - 30 - i, 3, 1);
  }
  // Огни вертикальные
  ctx.fillStyle = lite;
  for (let i = 0; i < 16; i++) {
    const yy = gy - 40 - i * 8;
    if ((i + Math.floor(game.frameCount / 10)) % 3 !== 0) {
      ctx.fillRect(x + 28, yy, 3, 3);
    }
  }
  // Верхушка
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 28, gy - 165, 3, 6);
}

function drawSkyBridge(x, gy) {
  const c = game.night ? '#101830' : '#607890';
  const cl = game.night ? '#306090' : '#a0c0e0';
  const lite = '#80f0ff';
  // Две башни с мостом
  ctx.fillStyle = c;
  ctx.fillRect(x, gy - 100, 18, 100);
  ctx.fillRect(x + 50, gy - 100, 18, 100);
  // Мост
  ctx.fillRect(x + 18, gy - 70, 32, 8);
  ctx.fillRect(x + 18, gy - 50, 32, 6);
  // Световые полосы окон
  ctx.fillStyle = lite;
  for (let i = 0; i < 8; i++) {
    const yy = gy - 90 + i * 11;
    ctx.fillRect(x + 4, yy, 10, 2);
    ctx.fillRect(x + 54, yy, 10, 2);
  }
  // Огни на мосту
  ctx.fillStyle = '#ffff60';
  ctx.fillRect(x + 22, gy - 66, 24, 1);
}

function drawEnergyPylon(x, gy) {
  const c = game.night ? '#202840' : '#506880';
  const energy = '#40ffff';
  // Решётчатый пилон
  ctx.fillStyle = c;
  ctx.fillRect(x + 6, gy - 110, 4, 110);
  ctx.fillRect(x + 30, gy - 110, 4, 110);
  // Поперечины
  for (let i = 0; i < 11; i++) {
    ctx.fillRect(x + 6, gy - 100 + i * 10, 28, 2);
  }
  // Энергетические шары
  ctx.fillStyle = energy;
  const flash = Math.sin(game.frameCount * 0.2) * 0.5 + 0.5;
  ctx.globalAlpha *= 0.6 + flash * 0.4;
  ctx.fillRect(x + 14, gy - 90, 12, 8);
  ctx.fillRect(x + 14, gy - 60, 12, 8);
  ctx.fillRect(x + 14, gy - 30, 12, 8);
  ctx.globalAlpha /= 0.6 + flash * 0.4;
  // Верх
  ctx.fillStyle = c;
  ctx.fillRect(x + 18, gy - 120, 4, 10);
}

function drawHoloTower(x, gy) {
  const c = game.night ? '#1a0830' : '#7050a0';
  const holo = '#ff60ff';
  const holo2 = '#60ffff';
  ctx.fillStyle = c;
  ctx.fillRect(x + 6, gy - 100, 30, 100);
  // Голограммы
  ctx.fillStyle = holo;
  ctx.globalAlpha *= 0.6;
  for (let i = 0; i < 5; i++) {
    const yy = gy - 90 + i * 18;
    const w = 40 + Math.sin(game.frameCount * 0.05 + i) * 8;
    ctx.fillRect(x + (42 - w) / 2, yy, w, 4);
  }
  ctx.fillStyle = holo2;
  for (let i = 0; i < 4; i++) {
    const yy = gy - 80 + i * 18;
    ctx.fillRect(x + 4, yy + 2, 34, 1);
  }
  ctx.globalAlpha /= 0.6;
  // Верх со светящимся диском
  ctx.fillStyle = holo;
  ctx.fillRect(x, gy - 110, 42, 6);
  ctx.fillRect(x + 4, gy - 116, 34, 6);
}

// Диспетчер силуэтов
const STAGE_DRAWERS = {
  boulder: drawBoulder, fern: drawFern, volcano: drawVolcano, palm: drawPalm, dinoSkull: drawDinoSkull,
  hut: drawHut, totem: drawTotem, standingStone: drawStandingStone, fire: drawFire,
  pyramid: drawPyramid, column: drawColumn, temple: drawTemple, obelisk: drawObelisk,
  castle: drawCastle, castleTower: drawCastleTower, castleGate: drawCastleGate,
  cathedral: drawCathedral, townHall: drawTownHall, bellTower: drawBellTower,
  factory: drawFactory, smokestack: drawSmokestack, trainStation: drawTrainStation, waterTower: drawWaterTower,
  skyscraper: drawSkyscraper, officeBlock: drawOfficeBlock, antennaTower: drawAntennaTower,
  glassTower: drawGlassTower, modernArch: drawModernArch, satelliteDome: drawSatelliteDome,
  curvedTower: drawCurvedTower, neonArch: drawNeonArch, hoverPod: drawHoverPod,
  megaSpire: drawMegaSpire, skyBridge: drawSkyBridge, energyPylon: drawEnergyPylon, holoTower: drawHoloTower
};
