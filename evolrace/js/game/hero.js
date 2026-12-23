// Герой: прыжки, езда на единороге, физика и урон
import { JUMP_V, STATE, dino, dust, game, gravity, obstacles, platforms } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { DINO_X, GROUND_Y } from '../core/view.js';

export function doJump() {
  if (dino.jumpsUsed >= 2) return;
  dino.vy = dino.jumpsUsed === 0 ? JUMP_V : JUMP_V * 0.78;
  dino.onGround = false;
  dino.onPlatform = null;
  dino.jumpsUsed++;
  if (dino.jumpsUsed === 2) {
    for (let i = 0; i < 8; i++) {
      dust.push({
        x: dino.x + 20 + (Math.random() - 0.5) * 24,
        y: dino.y + 40,
        vx: (Math.random() - 0.5) * 4,
        vy: -Math.random() * 2 - 0.5,
        life: 18
      });
    }
  }
}

export function dismount() {
  if (!dino.riding) return;
  const u = dino.riding;
  u.ridden = false;
  u.vx = -(game.speed * 0.7);
  dino.riding = null;
  dino.rideTime = 0;
  dino.x = DINO_X;
  dino.vy = JUMP_V * 0.8;
  dino.onGround = false;
  dino.onPlatform = null;
  dino.jumpsUsed = 1;
}

// Прыжок по кнопке/тапу; верхом на единороге - спрыгнуть
export function jumpOrDismount() {
  if (dino.riding) dismount();
  else doJump();
}

export function gameOver() {
  dino.lives = 0;
  game.state = STATE.OVER;
  saveHighScore();
}

export function saveHighScore() {
  const score = Math.floor(game.score);
  if (score > game.highScore) {
    game.highScore = score;
    try { localStorage.setItem('evolraceHi', String(score)); } catch (e) {}
  }
}

export function takeDamage() {
  if (dino.invincible > 0) return;
  dino.lives--;
  dino.invincible = 90;
  if (dino.lives <= 0) gameOver();
}

export function updateHeroPhysics() {
  if (dino.riding) return; // положение задаёт единорог, см. updateRiding()
  if (dino.onPlatform) {
    standOnPlatform();
    return;
  }
  dino.vy += gravity;
  dino.y += dino.vy;
  if (dino.vy > 0) landOnPlatform();
  if (!dino.onPlatform) landOnGround();
}

function standOnPlatform() {
  const p = dino.onPlatform;
  dino.y = p.y - dino.h;
  dino.vy = 0;
  if (p.x + p.w < dino.x + 10 || p.x > dino.x + dino.w - 10) {
    dino.onPlatform = null;
    dino.onGround = false;
  }
}

function landOnPlatform() {
  for (const p of platforms) {
    if (dino.x + dino.w - 15 <= p.x || dino.x + 10 >= p.x + p.w) continue;
    const bottom = dino.y + dino.h;
    const prevBottom = bottom - dino.vy;
    if (prevBottom <= p.y && bottom >= p.y) {
      dino.y = p.y - dino.h;
      dino.vy = 0;
      dino.onGround = true;
      dino.jumpsUsed = 0;
      dino.onPlatform = p;
      return;
    }
  }
}

function landOnGround() {
  let ground = terrainHeight(dino.x + dino.w / 2);
  // Во время инвула над ямой держим на виртуальной земле
  if (ground === null && dino.invincible > 0) ground = GROUND_Y;

  dino.onGround = false;
  if (ground === null) {
    // Свалился в яму: НИЗ персонажа (ноги) ушёл ниже уровня земли краёв ямы
    if (dino.y + dino.h > GROUND_Y) {
      gameOver();
    }
  } else if (dino.y + dino.h >= ground && dino.vy >= 0) {
    // Приземляемся только если падаем ВНИЗ и пересекаем уровень земли
    dino.y = ground - dino.h;
    dino.vy = 0;
    dino.onGround = true;
    dino.jumpsUsed = 0;
  }
}

export function animateHeroLegs() {
  if (game.frameCount % Math.max(3, Math.floor(8 - game.speed / 3)) === 0) {
    dino.legFrame = (dino.legFrame + 1) % 2;
  }
}

function overlaps(a, b) {
  const ax = a.x + 4, ay = a.y + 4, aw = a.w - 8, ah = a.h - 8;
  const bx = b.x + 2, by = b.y + 2, bw = b.w - 4, bh = b.h - 4;
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// Удары о препятствия. Верхом на единороге и после недавнего удара герой неуязвим
export function checkObstacleHits() {
  if (!dino.riding && dino.invincible <= 0) {
    const hitbox = dino.ducking && dino.onGround
      ? { x: dino.x, y: dino.y + 20, w: dino.w + 10, h: 24 }
      : { x: dino.x, y: dino.y, w: dino.w, h: dino.h };
    if (obstacles.some((o) => overlaps(hitbox, o))) takeDamage();
  }
  if (dino.invincible > 0) dino.invincible--;
}
