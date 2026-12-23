// Всё, что просто едет навстречу герою: задний план, рельеф, препятствия, платформы, бонусы
import { audioCtx } from '../audio/engine.js';
import { removeWhere } from '../core/list.js';
import {
  clouds, crowds, dino, game, gravity, hearts, obstacles, pendingJumps, pits, platforms, poops, signals
} from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { GROUND_Y, H, W } from '../core/view.js';
import { grass, groundDashes } from '../render/ground.js';
import { LANDMARK_LOOP } from '../render/landmarks.js';
import {
  spawnBird, spawnCloud, spawnCrowd, spawnObstacle, spawnPit, spawnPitAt, spawnPlatform
} from './spawn.js';

const MAX_LIVES = 2;
const HEART_SIZE = 16;

// Чёрный обелиск проходит через сцену в начале забега и после победы над боссом
export function spawnMonolith() {
  game.monolith = { x: W + 50, h: 180, w: 26 };
}

// Обелиск движется со средней скоростью - между задним и передним планом
export function updateMonolith() {
  if (!game.monolith) return;
  game.monolith.x -= game.speed * 0.5;
  if (game.monolith.x + game.monolith.w < -10) game.monolith = null;
}

export function scrollTerrain() {
  game.terrainOffset += game.speed;
  for (const pit of pits) pit.x -= game.speed;
  removeWhere(pits, (pit) => pit.x + pit.w < -5);
}

export function scrollLandmarks() {
  game.landmarkOffset -= game.speed * 0.15;
  if (game.landmarkOffset < -LANDMARK_LOOP) game.landmarkOffset += LANDMARK_LOOP;
}

export function updateClouds() {
  if (Math.random() < 0.01 && clouds.length < 5) spawnCloud();
  for (const c of clouds) c.x -= game.speed * 0.3;
  removeWhere(clouds, (c) => c.x + c.w < 0);
}

export function scrollGroundDetails() {
  for (const d of groundDashes) {
    d.x -= game.speed;
    if (d.x < -10) {
      d.x = W + Math.random() * 50;
      d.y = GROUND_Y + 4 + Math.random() * 12;
      d.w = 2 + Math.random() * 6;
    }
  }
  for (const g of grass) {
    g.x -= game.speed;
    if (g.x < -5) {
      g.x = W + Math.random() * 50;
      g.h = 3 + Math.random() * 4;
    }
  }
}

// Препятствия и ямы появляются под каждый запланированный прыжок.
// Пока flatGroundTimer > 0 (включая плавный переход), новых препятствий нет
function spawnPlannedObstacles() {
  if (audioCtx) {
    while (pendingJumps.length > 0) {
      const jump = pendingJumps.shift();
      if (game.flatGroundTimer > 0) continue;
      if (jump.type === 'cactus') spawnObstacle(jump.step);
      else if (jump.type === 'pit') spawnPitAt(jump.step);
      else if (jump.type === 'bird') spawnBird(jump.step);
    }
  } else if (game.flatGroundTimer === 0) {
    game.nextObstacleIn--;
    if (game.nextObstacleIn <= 0) {
      spawnObstacle(0);
      game.nextObstacleIn = 206;
    }
    if (game.score > 120) {
      game.nextPitIn--;
      if (game.nextPitIn <= 0) {
        spawnPit();
        game.nextPitIn = 400;
      }
    }
  }
}

export function updateObstacles() {
  spawnPlannedObstacles();
  for (const o of obstacles) {
    o.x -= game.speed;
    if (o.kind === 'cactus') {
      const ground = terrainHeight(o.x + o.w / 2);
      if (ground !== null) o.y = ground - o.h;
      else o.y += 4; // провалился в яму - пусть падает
    }
    if (o.kind === 'bird' && game.frameCount % 10 === 0) o.wing = (o.wing + 1) % 2;
  }
  removeWhere(obstacles, (o) => o.x + o.w < 0 || o.y > H + 40);
}

export function updatePlatforms() {
  if (!audioCtx) {
    game.nextPlatformIn--;
    if (game.nextPlatformIn <= 0) spawnPlatform();
  }
  for (const p of platforms) p.x -= game.speed;
  removeWhere(platforms, (p) => {
    if (p.x + p.w >= -50) return false;
    if (dino.onPlatform === p) {
      dino.onPlatform = null;
      dino.onGround = false;
    }
    return true;
  });
}

export function updatePoops() {
  if (dino.onGround && !dino.ducking && !dino.onPlatform) {
    const shouldPoop = audioCtx ? signals.dinoPoop : (--game.nextPoopIn <= 0);
    if (shouldPoop) {
      poops.push({
        x: dino.x + 2, y: dino.y + 26,
        vy: -1 - Math.random(), vx: -1.5, onGround: false
      });
      if (!audioCtx) game.nextPoopIn = 180 + Math.floor(Math.random() * 200);
    }
  }
  for (const p of poops) {
    if (p.onGround) {
      p.x -= game.speed;
      continue;
    }
    p.vy += gravity * 0.5;
    p.y += p.vy;
    p.x += p.vx;
    const ground = terrainHeight(p.x);
    if (ground !== null && p.y >= ground) {
      p.y = ground;
      p.onGround = true;
    } else if (p.y > H + 30) {
      p.y = H + 30; // провалилась в яму
    }
  }
  removeWhere(poops, (p) => p.x < -40);
}

export function updateCrowds() {
  if (!audioCtx) {
    game.nextCrowdIn--;
    if (game.nextCrowdIn <= 0) spawnCrowd();
  }
  for (const cr of crowds) {
    cr.x -= game.speed;
    cr.cheerFrame++;
  }
  removeWhere(crowds, (cr) => cr.x < -120);
}

export function updateHearts() {
  for (const h of hearts) {
    h.x -= game.speed;
    h.bobPhase += 0.1;
    if (h.collected) {
      h.collectFrame++;
      h.y -= 1;
    } else if (dino.x + dino.w > h.x && dino.x < h.x + HEART_SIZE &&
               dino.y + dino.h > h.y && dino.y < h.y + HEART_SIZE) {
      h.collected = true;
      h.collectFrame = 0;
      if (dino.lives < MAX_LIVES) dino.lives++;
    }
  }
  removeWhere(hearts, (h) => h.x < -30 || (h.collected && h.collectFrame > 30));
}
