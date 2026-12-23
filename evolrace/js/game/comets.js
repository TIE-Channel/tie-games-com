// Кометы под ритм: чем реже звук, тем крупнее и агрессивнее комета
import { removeWhere } from '../core/list.js';
import { STATE, comets, game, signals } from '../core/state.js';
import { GROUND_Y, W } from '../core/view.js';

// margin - отступ за правым краем; y - верхняя граница и разброс (доля GROUND_Y);
// vx - множитель скорости мира, база и разброс; vy - база и разброс; trail - длина шлейфа
const COMET_KINDS = [
  { kind: 'hh',    signal: 'cometHH',    margin: 10, y: [8, 0.3],   vx: [3, 4, 2],  vy: [0.1, 0.3], life: 80,  trail: 4 },
  { kind: 'kick',  signal: 'cometKick',  margin: 15, y: [15, 0.4],  vx: [5, 8, 3],  vy: [0.2, 0.5], life: 110, trail: 8 },
  { kind: 'snare', signal: 'cometSnare', margin: 20, y: [20, 0.45], vx: [6, 10, 4], vy: [0.3, 0.6], life: 160, trail: 14 },
  { kind: 'power', signal: 'cometPower', margin: 30, y: [25, 0.5],  vx: [7, 14, 4], vy: [0.4, 0.7], life: 200, trail: 22 },
  { kind: 'crash', signal: 'cometCrash', margin: 40, y: [30, 0.55], vx: [9, 18, 6], vy: [0.6, 0.8], life: 240, trail: 32 }
];

export function updateComets() {
  if (game.state === STATE.RUN) {
    for (const k of COMET_KINDS) {
      if (signals[k.signal]) spawnComet(k);
    }
  }
  for (const c of comets) {
    c.trail.push({ x: c.x, y: c.y });
    if (c.trail.length > c.maxTrail) c.trail.shift();
    c.x += c.vx;
    c.y += c.vy;
    c.life--;
  }
  removeWhere(comets, (c) => c.x < -100 || c.life <= 0 || c.y > GROUND_Y - 20);
}

function spawnComet(k) {
  comets.push({
    kind: k.kind,
    x: W + k.margin,
    y: k.y[0] + Math.random() * (GROUND_Y * k.y[1]),
    vx: -(game.speed * k.vx[0] + k.vx[1] + Math.random() * k.vx[2]),
    vy: k.vy[0] + Math.random() * k.vy[1],
    trail: [],
    maxTrail: k.trail,
    life: k.life
  });
}
