// Общее состояние игры - всё, что читают и меняют несколько модулей.
import { DINO_X, GROUND_Y, onResize } from './view.js';

export const STATE = { READY: 0, INTRO: 1, RUN: 2, OVER: 3, OUTRO: 4 };

export const INTRO_LEN = 360;
export const OUTRO_LEN = 720;
export const gravity = 0.7;
export const JUMP_V = -13;

// Значения, с которых начинается каждый забег
const newRun = () => ({
  speed: 4,
  score: 0,
  frameCount: 0,
  bossDefeated: 0,
  activeBoss: null,

  dayPhase: 0.15, // 0..1 - фаза цикла дня/ночи. На старте день
  prevDayPhase: 0.15,
  night: false,

  bgStage: 0,      // эпоха заднего плана (0..9)
  landmarkOffset: 0, // сдвиг заднего плана
  terrainOffset: 0,
  train: null,     // поезд на заднем плане
  rainbowHitCounter: 0,

  // Таймеры в кадрах
  outroTimer: 0,
  outroPendingTimer: 0, // финальный 19-й уровень без босса
  cheatBossTimer: 0,    // спавн босса после чит-кода (5 секунд)
  flatGroundTimer: 0,   // ровная поверхность без препятствий в начале и конце

  // Обратные отсчёты спавна - только запасной режим, когда аудио недоступно и ритма нет
  nextObstacleIn: 60,
  nextPitIn: 400,
  nextPoopIn: 250,
  nextUnicornIn: 300,
  nextPlatformIn: 250,
  nextCrowdIn: 600
});

export const game = {
  state: STATE.READY,
  paused: false, // приложение свёрнуто
  covered: false, // поверх игры открыто окно другого приложения, например окно покупки
  menuLocked: false, // открывается окно согласия на рекламу, начинать забег нельзя
  highScore: Number(localStorage.getItem('evolraceHi') || 0),
  introTimer: 0,
  monolith: null, // обелиск, пробегающий через сцену
  ...newRun()
};

export const isMenuScreen = () => game.state === STATE.READY || game.state === STATE.OVER;

export function resetRunState() {
  Object.assign(game, newRun());
}

// Ритмические сигналы: onBeat() взводит их под музыку, update() тратит в ближайшем кадре
export const signals = {
  unicornPoop: false,
  dinoPoop: false,
  star: false,
  bones: false,
  cometHH: false,    // хай-хэт (8/такт) - крошечные спокойные
  cometKick: false,  // бочка (4/такт) - маленькие
  cometSnare: false, // снэр (2/такт) - средние
  cometPower: false, // power chord (2 за 4 такта) - большие
  cometCrash: false  // крэш (1 за 4 такта) - огромные агрессивные
};

export function clearSignals() {
  for (const name in signals) signals[name] = false;
}

// Состояние героя в начале забега
const newHero = () => ({
  x: DINO_X, y: GROUND_Y - 44,
  vy: 0, onGround: true, ducking: false,
  onPlatform: null, jumpsUsed: 0,
  riding: null, rideTime: 0, // единорог, на котором едет герой, и сколько кадров
  lives: 2, invincible: 0,
  evolution: 0 // стадия: 0 ящерица, 1 динозавр, 2 млекопитающее ... 9 киборг
});

export const dino = { w: 44, h: 44, legFrame: 0, ...newHero() };

export function resetHero() {
  Object.assign(dino, newHero());
}

onResize((oldGroundY) => {
  // На платформе и единороге x задают они, а не экран
  if (!dino.riding && !dino.onPlatform) dino.x = DINO_X;
  if (dino.onGround || dino.vy === 0) {
    dino.y = GROUND_Y - dino.h;
  } else if (oldGroundY) {
    dino.y += GROUND_Y - oldGroundY;
  }
});

// Объекты на сцене
export const obstacles = [];
export const pits = [];
export const platforms = [];
export const clouds = [];
export const poops = [];
export const unicorns = [];
export const rainbows = [];
export const crowds = [];
export const hearts = [];
export const dust = [];
export const comets = [];
export const newspapers = [];
export const debris = [];
export const smokeClouds = [];

// Стая монстров - огр (самый большой) бежит последним, мелкий гоблин впереди
const CHASER_KINDS = [
  { x: 10,  scale: 1.25, w: 63, h: 65, type: 'ogre',     color: '#6b2040', light: '#a03868', dark: '#3a0820', bobPhase: 0.0 },
  { x: 65,  scale: 0.9,  w: 45, h: 47, type: 'werewolf', color: '#5c3818', light: '#885838', dark: '#281608', bobPhase: 3.6 },
  { x: 105, scale: 1.05, w: 53, h: 55, type: 'demon',    color: '#442268', light: '#6d4094', dark: '#1e0d38', bobPhase: 2.4 },
  { x: 155, scale: 0.7,  w: 35, h: 38, type: 'goblin',   color: '#3d6322', light: '#68964a', dark: '#1c3010', bobPhase: 1.2 }
];
// stains - прилипшие радужные пятна, hits - на сколько они временно отодвинули монстра,
// respawnIn - через сколько кадров вернётся упавший в яму
const newChaser = (kind) => ({ ...kind, y: GROUND_Y - kind.h, vy: 0, legFrame: 0, respawnIn: 0, stains: [], hits: [] });

export const chasers = CHASER_KINDS.map(newChaser);

export function resetChasers() {
  chasers.forEach((c, i) => Object.assign(c, newChaser(CHASER_KINDS[i])));
}

// Запланированные под музыку прыжки: { step, type }, step - абсолютный шаг, type - 'cactus' | 'pit' | 'bird'
export const pendingJumps = [];

// Убирает со сцены всё, кроме героя и преследователей
export function clearScene() {
  const lists = [
    obstacles, pits, platforms, clouds, poops, unicorns, rainbows, crowds, hearts,
    dust, comets, newspapers, debris, smokeClouds, pendingJumps
  ];
  for (const list of lists) list.length = 0;
}

// Зажатые клавиши (управление единорогом)
export const keys = {};
