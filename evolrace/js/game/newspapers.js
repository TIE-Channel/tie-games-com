// Газеты, летящие в лицо при эволюции пещерный человек <-> воин
import { removeWhere } from '../core/list.js';
import { dino, game, newspapers } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { GROUND_Y, W } from '../core/view.js';

const FLIGHT_GRAVITY = 0.4;

export function spawnNewspapers() {
  const targetX = dino.x + dino.w / 2;
  const targetY = dino.y + 12;
  for (let i = 0; i < 10; i++) {
    const isFar = i >= 5; // вторая половина стартует на экран дальше и летит дольше
    const startX = W + 30 + i * 40 + (isFar ? W : 0);
    const startY = 30 + Math.random() * (GROUND_Y - 80);
    const flightTime = 30 + i * 4 + (isFar ? 30 : 0);
    newspapers.push({
      x: startX,
      y: startY,
      vx: (targetX - startX) / flightTime,
      vy: (targetY - startY) / flightTime - 0.5 * FLIGHT_GRAVITY * flightTime,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: 0.2 + Math.random() * 0.2,
      delay: i * 8,
      flightTime: flightTime,
      framesLived: 0,
      hit: false,
      life: 240
    });
  }
}

export function updateNewspapers() {
  for (const np of newspapers) {
    if (np.delay > 0) {
      np.delay--;
      continue;
    }
    np.framesLived++;
    if (np.framesLived <= np.flightTime) flyToFace(np);
    else fallAfterHit(np);
    np.life--;
  }
  removeWhere(newspapers, (np) => np.life <= 0 || np.x < -30);
}

function flyToFace(np) {
  np.x += np.vx;
  np.y += np.vy;
  np.vy += FLIGHT_GRAVITY;
  np.rot += np.rotSpeed;
}

function fallAfterHit(np) {
  if (!np.hit) {
    // Отскок от лица в случайную сторону
    np.hit = true;
    np.vx = -2 - Math.random() * 2;
    np.vy = -3 - Math.random() * 2;
    np.rotSpeed = -0.3 + Math.random() * 0.6;
  }
  np.x += np.vx - game.speed * 0.5;
  np.y += np.vy;
  np.vy += 0.45;
  np.rot += np.rotSpeed;
  const ground = terrainHeight(np.x);
  if (ground !== null && np.y > ground - 6) {
    np.y = ground - 6;
    np.vy = 0;
    np.vx = -game.speed;
    np.rotSpeed = 0;
  }
}
