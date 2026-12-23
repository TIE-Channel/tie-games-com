// Единороги: полёт, езда верхом и радужный след
import { audioCtx } from '../audio/engine.js';
import { removeWhere } from '../core/list.js';
import { RAINBOW } from '../core/palette.js';
import { dino, game, keys, rainbows, signals, unicorns } from '../core/state.js';
import { GROUND_Y } from '../core/view.js';
import { dismount } from './hero.js';
import { spawnUnicorn } from './spawn.js';

const MAX_RIDE_FRAMES = 600; // 10 секунд

export function updateUnicorns() {
  if (!audioCtx) {
    game.nextUnicornIn--;
    if (game.nextUnicornIn <= 0) spawnUnicorn();
  }
  for (const u of unicorns) {
    if (u.ridden) continue;
    u.x += u.vx;
    u.bobPhase += 0.05;
    u.bobY = Math.sin(u.bobPhase) * 6;
    if (game.frameCount % 8 === 0) u.wing = (u.wing + 1) % 2;
    // Радужная какашка только под бит
    if (signals.unicornPoop) {
      u.rainbowIdx++;
      rainbows.push({
        x: u.x + 2,
        y: u.y + 14 + u.bobY + (Math.random() - 0.5) * 4,
        color: RAINBOW[u.rainbowIdx % 7],
        vx: -(game.speed * 1.8 + Math.random() * 1.5),
        vy: -0.1 + Math.random() * 0.2,
        life: 120,
        size: 4
      });
    }
  }
  removeWhere(unicorns, (u) => {
    if (u.x + u.w >= -10) return false;
    if (dino.riding === u) dismount();
    return true;
  });
}

export function updateRiding() {
  if (!dino.riding) return;
  const u = dino.riding;
  dino.rideTime++;
  if (keys.ArrowUp) u.y -= 3.5;
  if (keys.ArrowDown) u.y += 3.5;
  u.y = Math.max(5, Math.min(GROUND_Y - 50, u.y));
  u.bobPhase += 0.08;
  u.bobY = Math.sin(u.bobPhase) * 2;
  if (game.frameCount % 5 === 0) u.wing = (u.wing + 1) % 2;
  // Радужный след при езде - тоже под бит
  if (signals.unicornPoop) {
    u.rainbowIdx++;
    rainbows.push({
      x: u.x + 2, y: u.y + 18 + u.bobY,
      color: RAINBOW[u.rainbowIdx % 7],
      vx: -game.speed * 0.5, vy: 0.3 + Math.random() * 0.4,
      life: 100, size: 3
    });
  }
  // Сажаем героя на спину. Сам единорог по горизонтали не двигается
  dino.x = u.x + 8;
  dino.y = u.y + u.bobY - 38;
  dino.vy = 0;
  dino.onGround = false;
  dino.onPlatform = null;
  dino.jumpsUsed = 0;
  game.score += 0.1; // бонус за стильную поездку
  if (dino.rideTime > MAX_RIDE_FRAMES) dismount();
}

// Герой, падающий сверху на единорога, садится на него
export function tryMountUnicorn() {
  if (dino.riding || dino.vy <= 0) return;
  for (const u of unicorns) {
    if (u.ridden) continue;
    if (dino.x + dino.w - 10 <= u.x || dino.x + 10 >= u.x + u.w) continue;
    const top = u.y + u.bobY;
    const bottom = dino.y + dino.h;
    const prevBottom = bottom - dino.vy;
    if (prevBottom <= top + 4 && bottom >= top) {
      dino.riding = u;
      u.ridden = true;
      dino.rideTime = 0;
      dino.vy = 0;
      dino.onGround = false;
      return;
    }
  }
}
