// Стая монстров за спиной героя и радужные капли, которые в них попадают
import { removeWhere } from '../core/list.js';
import { chasers, game, gravity, rainbows } from '../core/state.js';
import { terrainHeight } from '../core/terrain.js';
import { GROUND_Y, H } from '../core/view.js';

const PUSH_PER_HIT = 1; // на сколько пикселей прилипшая капля отодвигает монстра

// Монстр упал в яму и ещё не вернулся
export const isAway = (c) => c.respawnIn > 0;

export function updateRainbows() {
  for (const r of rainbows) {
    r.x += r.vx;
    r.y += r.vy;
    r.vy += 0.04;
    r.life--;
  }
  removeWhere(rainbows, (r) => {
    const target = chasers.find((c) => !isAway(c) &&
      r.x >= c.x && r.x <= c.x + c.w && r.y >= c.y && r.y <= c.y + c.h);
    if (target) splatter(target, r.color);
    return target !== undefined;
  });
  removeWhere(rainbows, (r) => r.life <= 0 || r.x < -10);
}

function splatter(c, color) {
  game.rainbowHitCounter++;
  if (game.rainbowHitCounter % 5 !== 0) return; // налипает только каждая 5-я капля
  const splats = 4 + Math.floor(Math.random() * 3);
  for (let n = 0; n < splats; n++) {
    c.stains.push({
      rx: 3 + Math.random() * 44,
      ry: 4 + Math.random() * 44,
      color: color,
      life: 240 + Math.floor(Math.random() * 60)
    });
  }
  // Монстр вернётся на место, когда пятно исчезнет
  c.x -= PUSH_PER_HIT;
  c.hits.push({ life: 240, pushed: PUSH_PER_HIT });
}

export function fadeStains() {
  for (const c of chasers) {
    removeWhere(c.stains, (st) => --st.life <= 0);
    removeWhere(c.hits, (hit) => {
      if (--hit.life > 0) return false;
      c.x += hit.pushed;
      return true;
    });
  }
}

// Монстры бегут на месте, следуют за рельефом и перепрыгивают ямы
export function updateChasers() {
  for (const c of chasers) {
    if (isAway(c)) {
      c.respawnIn--;
      if (c.respawnIn === 0) {
        const ground = terrainHeight(c.x + c.w / 2);
        c.y = (ground !== null ? ground : GROUND_Y) - c.h;
        c.vy = 0;
      }
      continue;
    }
    c.bobPhase += 0.25;
    if (game.frameCount % 4 === 0) c.legFrame = (c.legFrame + 1) % 2;
    const ground = terrainHeight(c.x + c.w / 2);

    if (c.vy) {
      // В воздухе
      c.vy += gravity;
      c.y += c.vy;
      if (c.vy > 0 && ground !== null && c.y + c.h >= ground) {
        c.y = ground - c.h;
        c.vy = 0;
      }
      if (c.y > H + 30) {
        c.respawnIn = 90 + Math.floor(Math.random() * 80);
        c.vy = 0;
      }
    } else if (ground === null) {
      // Не успел прыгнуть - падает в яму
      c.vy = gravity;
    } else {
      c.y = ground - c.h;
      if (isPitAhead(c)) c.vy = -11 - Math.random() * 0.5;
    }
  }
}

// Яма уже прямо у ног
function isPitAhead(c) {
  for (let ahead = 1; ahead <= 10; ahead += 3) {
    if (terrainHeight(c.x + c.w + ahead) === null) return true;
  }
  return false;
}
