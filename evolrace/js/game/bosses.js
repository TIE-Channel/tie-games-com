import { JUMP_V, dino, game } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { GROUND_Y, W } from '../core/view.js';
import { takeDamage } from './hero.js';
import { spawnNewspapers } from './newspapers.js';
import { spawnMonolith } from './scenery.js';

// 10 разных типов боссов
export const BOSS_TYPES = [
  { id: 'dragon',     w: 108, h: 96,  color: '#b01830', light: '#e03050', dark: '#600818' },
  { id: 'yeti',       w: 96,  h: 102, color: '#d8e8f0', light: '#ffffff', dark: '#6080a0' },
  { id: 'cyclops',    w: 90,  h: 108, color: '#c8a040', light: '#e4c870', dark: '#6a5020' },
  { id: 'spider',     w: 114, h: 78,  color: '#4a2070', light: '#7040a0', dark: '#1e0830' },
  { id: 'minotaur',   w: 102, h: 98,  color: '#6a4020', light: '#946028', dark: '#2e1808' },
  { id: 'lich',       w: 84,  h: 108, color: '#b0b8c8', light: '#e0e8f0', dark: '#404858' },
  { id: 'goblinking', w: 84,  h: 84,  color: '#3a7020', light: '#68a850', dark: '#1a3810' },
  { id: 'flame',      w: 94,  h: 106, color: '#e04020', light: '#ffb040', dark: '#802010' },
  { id: 'ice',        w: 102, h: 110, color: '#7fc8e8', light: '#b8e4f8', dark: '#2a5070' },
  { id: 'shadow',     w: 94,  h: 96,  color: '#281838', light: '#502858', dark: '#080010' }
];

// Имена боссов для UI индикатора
export const BOSS_NAMES = {
  dragon:     'DRAGON',
  yeti:       'YETI',
  cyclops:    'CYCLOPS',
  spider:     'SPIDER',
  minotaur:   'MINOTAUR',
  lich:       'LICH',
  goblinking: 'GOBLIN KING',
  flame:      'FLAME LORD',
  ice:        'ICE QUEEN',
  shadow:     'SHADOW'
};

// После победы над последним боссом герой снова ящерица и бежит до финала
export const FINAL_BOSS_COUNT = 18;

// Стадия героя (0..9) по числу побеждённых боссов: 0..9 вперёд, затем обратно до ящерицы
export function evoStageForBoss(n) {
  if (n <= 9) return n;
  return Math.max(0, FINAL_BOSS_COUNT - n);
}

// Тип следующего босса (индекс в BOSS_TYPES). На пути вверх совпадает со стадией героя,
// на обратном пути на единицу меньше, чтобы последним был дракон
function bossTypeForBoss(n) {
  if (n <= 9) return n;
  return Math.max(0, evoStageForBoss(n) - 1);
}

function bossHpForBoss(n) {
  // Боссы 1-3 - 2 hp, 4-6 - 3 hp, 7-9 - 4 hp, 10-й - 5 hp, на обратном пути симметрично
  const stage = evoStageForBoss(n);
  if (stage <= 2) return 2;
  if (stage <= 5) return 3;
  if (stage <= 8) return 4;
  return 5;
}

export function spawnBoss() {
  const type = BOSS_TYPES[bossTypeForBoss(game.bossDefeated)];
  const hp = bossHpForBoss(game.bossDefeated);
  game.activeBoss = createBoss(type, { x: W + 30, y: GROUND_Y - type.h, hp: hp });
}

export function createBoss(type, { x, y, hp }) {
  return {
    type: type.id,
    x: x,
    y: y,
    w: type.w,
    h: type.h,
    color: type.color,
    light: type.light,
    dark: type.dark,
    hp: hp,
    maxHp: hp,
    dir: -1, // входит на экран, двигаясь влево
    flinch: 0,
    bobPhase: 0,
    legFrame: 0
  };
}

export function updateBoss() {
  const b = game.activeBoss;
  if (b.flinch > 0) b.flinch--;
  b.bobPhase += 0.2;
  if (game.frameCount % 5 === 0) b.legFrame = (b.legFrame + 1) % 2;
  patrol(b);
  if (!dino.riding) fightHero(b);
}

// Босс ходит от края до края: влево вдвое быстрее, чем вправо
function patrol(b) {
  b.x += b.dir * (b.dir < 0 ? 2.5 : 1.25);
  if (b.dir < 0 && b.x <= 10) {
    b.x = 10;
    b.dir = 1;
  }
  if (b.dir > 0 && b.x + b.w >= W - 10) {
    b.x = W - 10 - b.w;
    b.dir = -1;
  }
  const ground = terrainHeight(b.x + b.w / 2);
  if (ground !== null) b.y = ground - b.h;
}

function fightHero(b) {
  // Удар сверху: герой падает, и его ноги только что были у головы босса
  const isJumpAttack = dino.vy > 0 && dino.y + dino.h - dino.vy <= b.y + 14;
  // Для прыжка хитбокс почти во всю ширину босса, для бокового удара - уже
  const box = isJumpAttack
    ? { x: b.x + 2, y: b.y, w: b.w - 4, h: b.h }
    : { x: b.x + 4, y: b.y + 8, w: b.w - 8, h: b.h - 12 };
  const isTouching = dino.x + 4 < box.x + box.w && dino.x + dino.w - 4 > box.x &&
    dino.y + 4 < box.y + box.h && dino.y + dino.h - 4 > box.y;
  if (!isTouching) return;

  if (!isJumpAttack) {
    takeDamage();
    return;
  }
  // Босс получает урон, даже когда герой мигает после удара
  b.hp--;
  b.flinch = 25;
  dino.vy = JUMP_V * 0.9;
  dino.jumpsUsed = 1;
  if (b.hp <= 0) defeatBoss();
}

function defeatBoss() {
  const oldStage = dino.evolution;
  game.activeBoss = null;
  game.bossDefeated++;
  game.score += 200;
  dino.evolution = evoStageForBoss(game.bossDefeated);

  if (game.bossDefeated === FINAL_BOSS_COUNT) {
    game.outroPendingTimer = 1800; // ~30 секунд до финала
    return;
  }
  // Пещерный человек (5) <-> воин (6)
  if (Math.min(oldStage, dino.evolution) === 5 && Math.max(oldStage, dino.evolution) === 6) spawnNewspapers();
  spawnMonolith();
}
