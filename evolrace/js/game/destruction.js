// Разрушения за спиной героя: падающие камни, дым и пыль из-под ног
import { removeWhere } from '../core/list.js';
import { STATE, chasers, debris, dino, dust, game, smokeClouds } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { GROUND_Y, H } from '../core/view.js';
import { isAway } from './chasers.js';

export function updateDestruction() {
  const intensity = Math.min(1, 0.3 + game.score / 3000);
  updateDebris(intensity);
  updateSmoke(intensity);
}

function updateDebris(intensity) {
  if (Math.random() < 0.08 * intensity) {
    debris.push({
      x: Math.random() * 180,
      y: -15,
      vx: 0.3 + Math.random() * 1.2,
      vy: 1 + Math.random() * 2,
      size: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2
    });
  }
  for (const d of debris) {
    d.x += d.vx;
    d.y += d.vy;
    d.vy += 0.25;
    d.rot += d.vrot;
    const ground = terrainHeight(d.x);
    const landY = ground !== null ? ground : H + 100;
    if (d.y >= landY - d.size / 2) {
      d.dead = true;
      raiseSmoke(d.x, landY);
    }
  }
  removeWhere(debris, (d) => d.dead);
}

// Облако пыли от упавшего камня
function raiseSmoke(x, groundY) {
  for (let k = 0; k < 3; k++) {
    smokeClouds.push({
      x: x + (Math.random() - 0.5) * 8,
      y: groundY - 4,
      w: 8 + Math.random() * 10,
      h: 8 + Math.random() * 8,
      vy: -0.4 - Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 1.2,
      life: 40 + Math.random() * 20
    });
  }
}

function updateSmoke(intensity) {
  // Периодические клубы дыма поднимаются с земли
  if (Math.random() < 0.05 * intensity) {
    smokeClouds.push({
      x: Math.random() * 200,
      y: GROUND_Y - 5,
      w: 10 + Math.random() * 12,
      h: 10 + Math.random() * 10,
      vy: -0.3 - Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 0.8,
      life: 50 + Math.random() * 30
    });
  }
  for (const s of smokeClouds) {
    s.y += s.vy;
    s.x += s.vx - game.speed; // скроллится с ландшафтом
    s.w += 0.15;
    s.h += 0.1;
    s.life--;
  }
  removeWhere(smokeClouds, (s) => s.life <= 0 || s.x < -40);
}

export function updateDust() {
  if (game.frameCount % 6 === 0 && game.state === STATE.RUN) {
    if (dino.onGround && !dino.riding) dropDustPile(dino.x + 12 + Math.random() * 16, 50);
    for (const c of chasers) {
      if (isAway(c) || c.vy) continue;
      dropDustPile(c.x + 6 + Math.random() * (c.w - 12), 45);
    }
  }
  for (const d of dust) {
    d.x += d.vx;
    if (d.pile) {
      // Кучка прилипает к рельефу, над ямой падает вниз
      const ground = terrainHeight(d.x);
      if (ground !== null) d.y = ground - 1;
      else d.y += 4;
    } else {
      d.y += d.vy;
      d.vy += 0.3;
    }
    d.life--;
  }
  removeWhere(dust, (d) => d.life <= 0 || d.x < -10 || d.y > H + 10);
}

function dropDustPile(x, life) {
  const ground = terrainHeight(x);
  if (ground !== null) dust.push({ x: x, y: ground - 1, vx: -game.speed, vy: 0, life: life, pile: true });
}
